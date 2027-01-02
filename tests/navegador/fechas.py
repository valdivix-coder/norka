"""5.5: «Fechas clave», REST sintético y servidor en mayo de 2027. Las reglas se acreditan en tests/arnes y en 0039_prueba.sql."""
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
        aviso=page.locator("[data-aviso-fechas]");hoja=page.get_by_role("dialog");grupo=lambda g:page.locator(f"[data-grupo={g}]");en=lambda n:hoja.get_by_role("button",name=n,exact=True)
        async def revisar(nombre):
            for tema in ["oscuro","claro"]:
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                archivo=f"fechas-{nombre}-360-{tema}.png";await page.screenshot(path=str(OUT/archivo),full_page=not nombre.startswith("hoja"));r["capturas"].append(archivo)
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                axe=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                r["axe"].append({"caso":nombre,"tema":tema,"violaciones":axe});assert not axe,axe
                ancho=await page.evaluate("[innerWidth,document.documentElement.scrollWidth,[...document.querySelectorAll('main *')].filter(x=>x.getBoundingClientRect().right>361).map(x=>x.tagName+'.'+x.className).slice(0,8)]");assert ancho[0]==ancho[1]==360,(nombre,ancho)
            await page.evaluate("document.documentElement.dataset.tema='oscuro'")
        # Se llega desde Familia, en una fila de lista.
        # La animación de entrada no ensancha la página, ni en un teléfono lento.
        await page.goto(f"{URL}/familia/{FAM}");cdp=await ctx.new_cdp_session(page);await cdp.send("Emulation.setCPUThrottlingRate",{"rate":6})
        await page.evaluate("()=>{window.anchos=new Set();const v=()=>{anchos.add(document.documentElement.scrollWidth);requestAnimationFrame(v)};v()}")
        await page.get_by_role("link",name="Fechas clave").click();await page.get_by_role("heading",level=1,name="Fechas clave").wait_for();await page.wait_for_timeout(700)
        assert await page.evaluate("[...anchos]")==[360],await page.evaluate("[...anchos]")
        await cdp.send("Emulation.setCPUThrottlingRate",{"rate":1});r["controles"].append("Entrada sin ensanchar la página")
        await expect(grupo("cumpleanos").locator("li")).to_have_count(3);await expect(grupo("colegio")).to_contain_text("Falta la fecha");await revisar("lista")
        caja=await grupo("propia").get_by_role("switch").bounding_box();assert (round(caja["width"]),round(caja["height"]))==(44,26),caja
        # Interruptor: un toque; si falla, vuelve y se explica.
        sw=page.get_by_role("switch",name="Avisar de Aniversario");await sw.click();x=await hasta(1);assert (x["accion"],x["p_activa"])==("activar_fecha_clave",False),x
        await expect(sw).to_be_enabled();await expect(sw).not_to_be_checked();llamadas("?falla=X");await sw.click();await expect(aviso).to_contain_text("No se pudo guardar");await expect(sw).not_to_be_checked()
        await sw.click();await hasta(3);await expect(sw).to_be_enabled();await expect(sw).to_be_checked();r["controles"].append("Interruptor con un toque y vuelta atrás si falla")
        # Fecha propia que copia las tareas de otra.
        await page.get_by_role("button",name="Agregar fecha").click();await hoja.get_by_label("Nombre").fill("Viaje al sur");await hoja.get_by_label("Día",exact=True).fill("2027-07-20")
        await hoja.get_by_text("Se repite cada año").click();await hoja.get_by_label("Tareas").select_option(label="Como en QA guion 2");await page.wait_for_timeout(300);await revisar("hoja-nueva")
        await en("Guardar").click();x=await hasta(4);assert (x["p_regla"],x["p_inicio"],x["p_revision"])==({"tipo":"ingresada"},"2027-07-20",None),x
        await expect(hoja.get_by_role("heading",name="Viaje al sur")).to_be_visible();await expect(hoja.locator("li")).to_have_count(2);await page.wait_for_timeout(300);await revisar("hoja-fecha")
        r["controles"].append("Fecha propia con las tareas de otra")
        # Tareas: cambiar, agregar y quitar.
        await en("Editar: Elegir y comprar el regalo").click();await hoja.get_by_label("Tarea",exact=True).fill("Reservar el hotel");await en("30 días antes").click();await page.wait_for_timeout(300);await revisar("hoja-tarea")
        await en("Guardar").click();x=await hasta(5);assert [(p["titulo"],p["dias_antes"]) for p in x["p_pasos"]]==[("Reservar el hotel",30),("Saludar",0)] and all(p["id"] for p in x["p_pasos"]),x
        await en("Agregar tarea").click();await hoja.get_by_label("Tarea",exact=True).fill("Hacer las maletas");await en("Otro").click();dias=hoja.get_by_label("Días antes");await dias.fill("400");await hoja.get_by_label("Ámbito").select_option(index=1)
        await expect(en("Guardar")).to_be_disabled();await dias.fill("2");await en("Guardar").click();x=await hasta(6);assert [p["dias_antes"] for p in x["p_pasos"]]==[30,2,0],x
        await en("Editar: Saludar").click();await en("Quitar tarea").click();x=await hasta(7);assert len(x["p_pasos"])==2;await expect(hoja.locator("li")).to_have_count(2);r["controles"].append("Cambiar, agregar y quitar tareas")
        # Alguien la cambió antes: se dice y se ve lo actual.
        await en("Cambiar").click();llamadas("?falla=FECHA_CAMBIO");await hoja.get_by_label("Nombre").fill("Otro");await en("Guardar").click();await expect(hoja.get_by_role("alert")).to_contain_text("Esto cambió mientras tanto");await en("Cerrar").click()
        # Quitar se puede deshacer; sin deshacer, se envía.
        viaje=grupo("propia").get_by_role("button",name="Viaje al sur");await viaje.click();await en("Quitar esta fecha").click();await expect(viaje).to_have_count(0);await aviso.get_by_role("button",name="Deshacer").click();await expect(viaje).to_have_count(1);assert len(llamadas())==8
        await viaje.click();await en("Quitar esta fecha").click();x=await hasta(9);assert x["accion"]=="quitar_fecha_propia",x;await expect(viaje).to_have_count(0);r["controles"].append("Cambio simultáneo y quitar con «Deshacer»")
        # Colegio: inicio y fin.
        await grupo("colegio").get_by_role("button",name="Vacaciones de invierno").click();await en("Elegir fecha").click();await hoja.get_by_label("Primer día").fill("2027-06-21");await hoja.get_by_label("Último día").fill("2027-07-02");await en("Guardar").click()
        x=await hasta(10);assert (x["p_inicio"],x["p_fin"])==("2027-06-21","2027-07-02"),x;await expect(hoja).to_contain_text("21 de junio");await en("Cerrar").click();r["controles"].append("Fechas del colegio")
        # Buscar abre la fecha; en una familia nueva, «Listo» basta.
        await page.goto(f"{URL}/familia/{FAM}/buscar");await page.get_by_role("searchbox").fill("aniver");await page.get_by_text("Aniversario",exact=True).click();await expect(hoja.get_by_role("heading",name="Aniversario")).to_be_visible()
        await page.goto(f"{URL}/familia/{FAM}/fechas?nueva=1");await page.get_by_role("link",name="Listo").click();await expect(page.get_by_role("link",name="Fechas clave")).to_be_visible();r["controles"].append("Desde Buscar y al crear la familia")
        await b.close()
    assert not r["errores_js"],r["errores_js"]
    (OUT/"fechas.json").write_text(json.dumps(r,ensure_ascii=False,indent=1));print("FECHAS OK")
llamadas("?reiniciar=1");RELOJ.write_text("2027-05-20T15:00:00Z")
try:asyncio.run(main())
finally:RELOJ.unlink(missing_ok=True)
