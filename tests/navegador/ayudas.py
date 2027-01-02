"""5.6 y 5.7: «¿Cuándo toca la próxima?» y las ayudas del día a día, REST sintético y servidor en mayo de 2027. Las reglas se acreditan en tests/arnes y en 0040 y 0041."""
import asyncio,json,os,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import AY,FAMILIAS_EQUILIBRIO,TOKEN_SE_VIENE
OUT=Path(os.environ["NORKA_QA_OUT"]);URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191");RELOJ=Path(os.environ["NORKA_QA_RELOJ"])
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
c=ssl.create_default_context();c.check_hostname=False;c.verify_mode=ssl.CERT_NONE
FAM=FAMILIAS_EQUILIBRIO[2][0]
def qa(q=""):
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/ayudas"+q,context=c) as r:return json.loads(r.read())
async def hasta(f):
    for _ in range(100):
        x=f(qa())
        if x:return x
        await asyncio.sleep(.1)
    raise AssertionError("No llegó al servidor")
de=lambda tabla,i:lambda s:next(x for x in s[tabla] if x["id"]==i)
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await b.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_SE_VIENE,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:r["errores_js"].append(str(e)))
        bloque=page.locator("[data-se-viene]");tarjetas=bloque.locator("[data-ayuda]");tarjeta=lambda n:bloque.locator(f'[data-ayuda="{n}"]');aviso=page.locator("[data-aviso-se-viene]")
        async def revisar(nombre,completa=False):
            await page.wait_for_timeout(350)
            for tema in ["oscuro","claro"]:
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                archivo=f"ayudas-{nombre}-360-{tema}.png";await page.screenshot(path=str(OUT/archivo),full_page=completa);r["capturas"].append(archivo)
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                axe=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                r["axe"].append({"caso":nombre,"tema":tema,"violaciones":axe});assert not axe,axe
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal "+nombre
            await page.evaluate("document.documentElement.dataset.tema='oscuro'")
        async def abrir(regla,boton,titulo):
            await tarjeta(regla).get_by_role("button",name=boton,exact=True).click()
            h=page.get_by_role("dialog",name=titulo);await expect(h).to_be_visible();return h
        await page.goto(f"{URL}/familia/{FAM}/hoy")
        # Tres a la vista y una por regla; cada texto es el del prompt maestro.
        await expect(tarjetas).to_have_count(3);await revisar("bloque",True)
        await bloque.get_by_role("button",name="Ver todas (7)").click();await expect(tarjetas).to_have_count(7)
        assert await tarjetas.locator("p").all_text_contents()==["QA ordenar fotos se ha movido 3 veces. ¿Qué hacemos?","QA mochilas no tiene quién la lleve.","Has pagado QA luz dos meses seguidos. ¿Lo dejo mensual?",
            "QA agua ya no cuesta lo mismo. ¿Actualizo el monto a $ 12.500?","QA comprar fruta se ha repetido 3 veces. ¿La dejo fija?","Estas son las responsabilidades habituales para QA Luna.","Si me dices el cumpleaños de QA Emilia, me adelanto."]
        await revisar("todas",True);r["controles"].append("Siete ayudas, tres a la vista, con su texto exacto")
        # Un toque: «Deshacer» no envía nada; sin él, queda mensual el mismo día.
        mensual=tarjeta("R5").get_by_role("button",name="Dejar mensual");await mensual.click();await expect(aviso).to_contain_text("Quedó mensual");await expect(tarjeta("R5")).to_have_count(0)
        await aviso.get_by_role("button",name="Deshacer").click();await expect(tarjeta("R5")).to_have_count(1);assert not de("responsabilidades",AY(12))(qa())["recurrencia"]
        await mensual.click();x=await hasta(lambda s:de("responsabilidades",AY(12))(s)["recurrencia"]);assert (x["tipo"],x["dia_mes"],x["inicio"])==("mensual",5,"2027-05-06"),x
        await tarjeta("R9").get_by_role("button",name="Actualizar").click();await expect(aviso).to_contain_text("Monto actualizado");await hasta(lambda s:de("fichas_de_pago",AY(22))(s)["monto_habitual"]==12500)
        r["controles"].append("Mensual y monto con un toque; «Deshacer» no envía nada")
        # Dejar fija: martes, el día de la última vez, desde mañana.
        h=await abrir("R6","Dejar fija","QA comprar fruta");await revisar("fija");await h.get_by_role("button",name="Cada martes").click()
        x=await hasta(lambda s:next((x for x in s["responsabilidades"] if x["titulo"]=="QA comprar fruta"),None));assert (x["recurrencia"]["dias"],x["recurrencia"]["inicio"],x["titular_id"])==(["martes"],"2027-05-21",qa()["responsabilidades"][0]["titular_id"]),x
        # Elegir titular: a otra persona le llega como propuesta.
        h=await abrir("R7","Elegir titular","QA mochilas");await expect(h.get_by_text("A las demás personas les llega como propuesta.")).to_be_visible();await revisar("titular")
        await h.get_by_role("button",name="QA Luz",exact=True).click();await expect(aviso).to_contain_text("Propuesta enviada a QA Luz");await hasta(lambda s:any(x["objeto_id"]==AY(11) for x in s["propuestas"]))
        assert de("responsabilidades",AY(11))(qa())["titular_id"] is None
        # Se ha movido: otra fecha, y no se vuelve a preguntar.
        h=await abrir("R8","Elegir","QA ordenar fotos");await expect(h.get_by_role("button",name="Descartar la tarea")).to_be_visible();await revisar("movida")
        await h.get_by_role("group",name="Cambiar plazo").get_by_role("button",name="Mañana").click();await expect(aviso).to_contain_text("Plazo cambiado")
        x=await hasta(lambda s:next((x for x in s["llamadas"] if x["accion"]=="guardar_ayuda"),None));assert (x["p_regla"],x["p_estado"],x["p_anio"],de("tareas",AY(4))(qa())["plazo_fecha"])==("R8","aceptada",2027,"2027-05-21"),x
        r["controles"].append("Dejar fija, proponer titular y cambiar plazo: la misma acción que su pantalla")
        # El cumpleaños, sin el año; el 31 de febrero no se puede.
        h=await abrir("R13","Agregar fecha","Cumpleaños de QA Emilia");guardar=h.get_by_role("button",name="Guardar fecha");await h.get_by_label("Día").fill("31");await h.get_by_label("Mes").select_option(label="febrero");await expect(guardar).to_be_disabled()
        await h.get_by_label("Día").fill("9");await expect(guardar).to_be_enabled();await revisar("cumple");await guardar.click()
        x=await hasta(lambda s:next((x for x in s["llamadas"] if x["accion"]=="completar_cumpleanos"),None));assert (x["p_objeto_tipo"],x["p_dia"],x["p_mes"])==("persona_a_cargo",9,2),x
        await expect(tarjeta("R12").get_by_role("link",name="Elegir")).to_have_attribute("href",f"/familia/{FAM}/plantillas#persona-{AY(31)}")
        await tarjeta("R12").get_by_role("button",name="Ahora no").click();x=await hasta(lambda s:next((x for x in s["llamadas"] if x.get("p_regla")=="R12"),None));assert (x["p_estado"],x["p_mostrar_desde"],x["p_anio"])==("aplazada","2027-05-23",None),x
        await expect(bloque).to_have_count(0);r["controles"].append("Cumpleaños en la misma hoja, responsabilidades de quien se suma y «Ahora no»; sin ayudas no queda el bloque")

        # 5.6: el valor guardado va primero y marcado; «Deshacer» vale para el cierre y la próxima.
        await page.reload();await expect(bloque).to_have_count(0);nota=page.get_by_text("Es solo un recordatorio. Sigue la indicación de tu profesional.");hoja=page.get_by_role("dialog",name="¿Cuándo toca la próxima?");hoy=page.locator("[data-aviso]")
        hecho=lambda n:page.get_by_role("button",name="Hecho: "+n).click();cambios=lambda s:[(x["tarea"],x["accion"]) for x in s["cambios"]]
        previos=cambios(qa())
        await hecho("QA control de Emilia");await expect(hoja).to_be_visible();await expect(nota).to_be_visible()
        opciones=hoja.get_by_role("group").get_by_role("button");assert await opciones.all_text_contents()==["6 meses","1 mes","3 meses","1 año","Elegir fecha","No hace falta"]
        await expect(opciones.first).to_have_attribute("aria-pressed","true");await expect(opciones.nth(1)).to_have_attribute("aria-pressed","false");await revisar("proxima")
        await page.wait_for_timeout(5200);assert cambios(qa())==previos,"Con la hoja abierta no se envía nada"
        await opciones.first.click();await expect(page.get_by_text("QA control de Emilia: la próxima, 20 de noviembre")).to_be_visible();await page.get_by_role("button",name="Deshacer").click()
        await expect(page.get_by_role("button",name="Hecho: QA control de Emilia")).to_have_attribute("aria-pressed","false");assert cambios(qa())==previos
        await hecho("QA control de Emilia");await opciones.nth(4).click();await hoja.get_by_label("Fecha",exact=True).fill("2027-08-02");await hoja.get_by_role("button",name="Guardar fecha").click()
        x=await hasta(lambda s:next((x for x in s["llamadas"] if x["accion"]=="crear_proxima"),None));assert (x["p_tarea"],x["p_fecha"])==(AY(1),"2027-08-02"),x
        assert cambios(qa())==previos+[(AY(1),"hecha")] and len([t for t in qa()["tareas"] if t["titulo"]=="QA control de Emilia"])==2
        r["controles"].append("Próxima: marcado, texto fijo, «Deshacer» de las dos cosas y otra fecha")
        # Sin valor guardado nada va marcado; cerrar solo cierra la tarea. Las demás no preguntan.
        await hecho("QA vacuna");await expect(hoja).to_be_visible();assert await hoja.locator('[aria-pressed="true"]').count()==0
        await hoja.get_by_role("button",name="No hace falta").click();await expect(hoja).to_have_count(0);await hasta(lambda s:(AY(2),"hecha") in cambios(s))
        await hecho("QA regar");await page.wait_for_timeout(300);await expect(hoja).to_have_count(0);await hasta(lambda s:(AY(3),"hecha") in cambios(s))
        assert len([x for x in qa()["llamadas"] if x["accion"]=="crear_proxima"])==1;r["controles"].append("«No hace falta» solo cierra; una tarea común no pregunta")
        await b.close()
    assert not r["errores_js"],r["errores_js"]
    (OUT/"ayudas.json").write_text(json.dumps(r,ensure_ascii=False,indent=1));print("AYUDAS OK")
qa("?encender=1");RELOJ.write_text("2027-05-20T15:00:00Z")
try:asyncio.run(main())
finally:
    RELOJ.unlink(missing_ok=True);qa("?apagar=1")
