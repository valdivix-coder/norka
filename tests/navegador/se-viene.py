"""5.4: «Se viene» en Hoy, REST sintético y servidor en mayo de 2027. Las reglas se acreditan en tests/arnes y en 0036_prueba.sql."""
import asyncio,json,os,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIAS_EQUILIBRIO,TOKEN_SE_VIENE
OUT=Path(os.environ["NORKA_QA_OUT"]);URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191");RELOJ=Path(os.environ["NORKA_QA_RELOJ"])
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
c=ssl.create_default_context();c.check_hostname=False;c.verify_mode=ssl.CERT_NONE
FAM=FAMILIAS_EQUILIBRIO[2][0]
def llamadas(q=""):
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/se-viene"+q,context=c) as r:return json.loads(r.read())
async def hasta(n):
    for _ in range(100):
        if len(llamadas())>=n:return llamadas()[-1]
        await asyncio.sleep(.1)
    raise AssertionError("No llegó al servidor")
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await b.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_SE_VIENE,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:r["errores_js"].append(str(e)))
        bloque=page.locator("[data-se-viene]");tarjeta=bloque.locator("[data-sugerencia]");aviso=page.locator("[data-aviso-se-viene]");boton=lambda n:page.get_by_role("button",name=n,exact=True)
        async def revisar(nombre):
            for tema in ["oscuro","claro"]:
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                archivo=f"se-viene-{nombre}-360-{tema}.png";await page.screenshot(path=str(OUT/archivo),full_page=nombre!="plan");r["capturas"].append(archivo)
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                axe=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                r["axe"].append({"caso":nombre,"tema":tema,"violaciones":axe});assert not axe,axe
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal "+nombre
            await page.evaluate("document.documentElement.dataset.tema='oscuro'")
        await page.goto(f"{URL}/familia/{FAM}/hoy")
        # Tres a la vista, la más cercana primero; el cumpleaños propio nunca aparece.
        await expect(tarjeta).to_have_count(3)
        assert await tarjeta.locator("p").all_text_contents()==["¿Qué días son las vacaciones de invierno?","Se viene el cumpleaños de QA Luz (30 de mayo). Tengo el plan listo.","Se viene Aniversario (5 de junio). Tengo el plan listo."]
        assert "QA Mar (" not in await bloque.inner_text()
        await revisar("bloque")
        await boton("Ver todas (4)").click();await expect(tarjeta).to_have_count(4);await boton("Ver menos").click();await expect(tarjeta).to_have_count(3)
        r["controles"].append("Tres a la vista, «Ver todas», sin el cumpleaños propio")
        # Armar el plan: un toque para quitar un paso, otro para devolverlo. «Deshacer» no envía nada.
        await boton("Ver todas (4)").click();emilia=tarjeta.filter(has_text="QA Emilia")
        await emilia.get_by_role("button",name="Armar el plan").click()
        hoja=page.get_by_role("dialog",name="Cumpleaños de QA Emilia");await expect(hoja.locator("li")).to_have_count(8)
        await expect(hoja.locator("li").nth(0)).to_contain_text("21 may");await expect(hoja.locator("li").nth(7)).to_contain_text("9 jun")
        await expect(hoja.get_by_role("button",name="QA Mar (tú)")).to_have_attribute("aria-pressed","true")
        quitar=hoja.get_by_role("button",name="Quitar: Encargar la torta");await quitar.click()
        poner=hoja.get_by_role("button",name="Volver a poner: Encargar la torta");await poner.click();await quitar.click()
        await page.wait_for_timeout(400);await revisar("plan")
        await hoja.get_by_role("button",name="Armar el plan").click();await expect(aviso).to_contain_text("Plan armado: 7 tareas");await expect(emilia).to_have_count(0)
        await aviso.get_by_role("button",name="Deshacer").click();await expect(emilia).to_have_count(1);assert llamadas()==[]
        r["controles"].append("Quitar y devolver un paso; «Deshacer» no envía nada")
        # Para otra persona: el servidor calcula las tareas; el navegador no las manda.
        await emilia.get_by_role("button",name="Armar el plan").click();await quitar.click();await hoja.get_by_role("button",name="QA Luz",exact=True).click()
        await expect(hoja.get_by_text("Será titular cuando acepte.")).to_be_visible();await hoja.get_by_role("button",name="Proponer a QA Luz").click()
        await expect(aviso).to_contain_text("Plan propuesto a QA Luz");x=await hasta(1)
        assert x["accion"]=="aceptar_plan" and x["p_titulo"]=="Cumpleaños de QA Emilia" and len(x["p_tareas"])==7 and x["p_tareas"][0]["plazo_fecha"]=="2027-05-21",x
        await expect(emilia).to_have_count(0);r["controles"].append("Plan para otra persona en una sola llamada, sin el paso quitado")
        # El aviso del teléfono lleva directo a su plan; si ya se respondió, se dice.
        luz_id="00000000-0000-4000-8000-0000000c0032"
        await page.evaluate("h=>{location.hash=h}","se-viene-"+luz_id);directa=page.get_by_role("dialog",name="Cumpleaños de QA Luz");await expect(directa).to_be_visible();assert await page.evaluate("location.hash")==""
        await directa.get_by_role("button",name="Cerrar").click();await expect(directa).to_have_count(0)
        await page.evaluate("h=>{location.hash=h}","se-viene-00000000-0000-4000-8000-0000000c0031");await expect(aviso).to_contain_text("Esto ya se respondió.")
        await page.goto(f"{URL}/familia/{FAM}/hoy#se-viene-{luz_id}");await expect(directa).to_be_visible();await directa.get_by_role("button",name="Cerrar").click();await expect(directa).to_have_count(0)
        # Las mismas tarjetas, en Avisos.
        await page.goto(f"{URL}/familia/{FAM}/avisos");await expect(tarjeta).to_have_count(3);await expect(page.get_by_role("link",name="Volver a Hoy")).to_have_count(0);await revisar("avisos")
        await page.goto(f"{URL}/familia/{FAM}/hoy");await expect(tarjeta).to_have_count(3);r["controles"].append("Aviso directo al plan y tarjetas en Avisos")
        # Quien cumple años no aparece para llevar su propio plan.
        luz=tarjeta.filter(has_text="QA Luz");await luz.get_by_role("button",name="Armar el plan").click()
        hoja2=page.get_by_role("dialog",name="Cumpleaños de QA Luz");await expect(hoja2.locator("li")).to_have_count(2);await expect(hoja2.get_by_role("button",name="QA Luz")).to_have_count(0)
        await hoja2.get_by_role("button",name="Cerrar").click();await expect(hoja2).to_have_count(0)
        # Deslizar a la izquierda = «Ahora no».
        caja=await luz.locator("p").bounding_box();y=caja["y"]+5;cdp=await ctx.new_cdp_session(page)
        await cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":300,"y":y}]})
        for dx in range(20,221,20):await cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":300-dx,"y":y}]})
        await cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        await expect(aviso).to_contain_text("No la verás en 3 días");x=await hasta(2)
        assert (x["accion"],x["p_estado"],x["p_mostrar_desde"],x["p_veces"],x["p_veces_antes"])==("guardar_sugerencia","aplazada","2027-05-23",1,0),x
        r["controles"].append("Deslizar a la izquierda: vuelve en 3 días")
        # Alguien respondió antes: la tarjeta se explica, no se pisa.
        llamadas("?falla=SUGERENCIA_CAMBIO");propia=tarjeta.filter(has_text="Aniversario")
        async def no_sugerir():
            await propia.get_by_role("button",name="Armar el plan").click();await page.get_by_role("dialog",name="Aniversario").get_by_role("button",name="No sugerir esto").click()
        await no_sugerir()
        await expect(aviso).to_contain_text("No la verás este año");await hasta(3);await expect(aviso).to_contain_text("Esto cambió mientras tanto")
        await no_sugerir();x=await hasta(4);assert x["p_estado"]=="descartada",x
        # Las fechas del colegio las da la familia.
        await boton("Elegir fecha").click();hoja3=page.get_by_role("dialog",name="Vacaciones de invierno");guardar=hoja3.get_by_role("button",name="Guardar fecha")
        await expect(guardar).to_be_disabled();await hoja3.get_by_label("Primer día").fill("2027-06-21");await hoja3.get_by_label("Último día").fill("2027-07-02");await guardar.click()
        await expect(aviso).to_contain_text("Fecha guardada");x=await hasta(5);assert (x["p_inicio"],x["p_fin"])==("2027-06-21","2027-07-02"),x
        await expect(bloque).to_have_count(0);r["controles"].append("«No sugerir esto», cambio simultáneo y fechas del colegio; sin sugerencias no queda el bloque")
        await b.close()
    assert not r["errores_js"],r["errores_js"]
    (OUT/"se-viene.json").write_text(json.dumps(r,ensure_ascii=False,indent=1));print("SE VIENE OK")
llamadas("?reiniciar=1");RELOJ.write_text("2027-05-20T15:00:00Z")
try:asyncio.run(main())
finally:RELOJ.unlink(missing_ok=True)
