"""5.9: más de una casa, REST sintético y servidor en mayo de 2027. casaDe se acredita en tests/arnes/casas.test.ts; la base, en 0042_prueba.sql."""
import asyncio,json,os,re,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIAS_EQUILIBRIO,TOKEN_SE_VIENE
OUT=Path(os.environ["NORKA_QA_OUT"]);URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191");RELOJ=Path(os.environ["NORKA_QA_RELOJ"])
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
c=ssl.create_default_context();c.check_hostname=False;c.verify_mode=ssl.CERT_NONE
FAM=FAMILIAS_EQUILIBRIO[2][0]
def llamadas(q=""):
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/casas"+q,context=c) as r:return json.loads(r.read())
async def hasta(n):
    for _ in range(100):
        if len(llamadas())>=n:return llamadas()[-1]
        await asyncio.sleep(.1)
    raise AssertionError(("No llegó al servidor",n,llamadas()))
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await b.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_SE_VIENE,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:r["errores_js"].append(str(e)))
        hoja=page.get_by_role("dialog");paso=lambda n:page.locator(f"[data-paso={n}]");en=lambda n:hoja.get_by_role("button",name=n,exact=True)
        async def revisar(nombre):
            await page.wait_for_timeout(350)
            for tema in ["oscuro","claro"]:
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                archivo=f"casas-{nombre}-360-{tema}.png";await page.screenshot(path=str(OUT/archivo),full_page=not nombre.startswith("hoja"));r["capturas"].append(archivo)
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                axe=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target+' '+n.failureSummary)}))")
                r["axe"].append({"caso":nombre,"tema":tema,"violaciones":axe});assert not axe,(nombre,tema,axe)
                ancho=await page.evaluate("[innerWidth,document.documentElement.scrollWidth]");assert ancho==[360,360],(nombre,ancho)
            await page.evaluate("document.documentElement.dataset.tema='oscuro'")
        async def una_casa(momento):
            # Regla de oro: con una sola, la única mención es la entrada en Familia.
            await page.goto(f"{URL}/familia/{FAM}");await page.get_by_role("heading",level=1).wait_for()
            ficha=await page.get_by_role("link",name=re.compile("Emilia")).first.get_attribute("href")
            for ruta in [f"/familia/{FAM}"]+[f"/familia/{FAM}/{x}" for x in ["hoy","equilibrio","actividad","avisos","buscar","perfil","ajustes","fechas","resolver"]]+[ficha]:
                await page.goto(URL+ruta);await page.get_by_role("heading",level=1).first.wait_for()
                texto=await page.evaluate("document.querySelector('main').innerText+' '+[...document.querySelectorAll('main [aria-label]')].map(x=>x.ariaLabel).join(' ')")
                assert not re.search(r"\bcasas?\b",texto.replace("Vivimos en más de una casa","",1) if ruta==f"/familia/{FAM}" else texto,re.I),(momento,ruta,texto)
                assert await page.locator("[data-casas-hoy],[data-casa-ficha],[data-tira]").count()==0,(momento,ruta)
            return ficha
        ficha=await una_casa("sin casas");r["controles"].append("Sin casas anotadas, 11 pantallas sin la palabra ni sus piezas")
        # Paso 1: un toque por casa. Con una todavía no aparece nada más.
        await page.goto(f"{URL}/familia/{FAM}");await page.get_by_role("link",name="Vivimos en más de una casa").click();await page.get_by_role("heading",level=1,name="Vivimos en más de una casa").wait_for()
        await expect(paso("casas").locator("li")).to_have_count(0);await revisar("vacia")
        sugeridas=page.get_by_role("button",name=re.compile("^Agregar: "));await sugeridas.first.click();x=await hasta(1);primera=x["p_nombre"];assert x["accion"]=="guardar_casa" and primera.startswith("Casa de ") and x["p_revision"] is None,x
        await expect(paso("casas").locator("li")).to_have_count(1);await expect(paso("vive")).to_have_count(0);await expect(paso("estadias")).to_have_count(0)
        await una_casa("una casa");r["controles"].append("Con una sola casa, igual")
        # Otro nombre, repetido y cambio de nombre.
        await page.goto(f"{URL}/familia/{FAM}/casas");await page.get_by_role("button",name="Otro nombre").click();await hoja.get_by_label("Nombre").fill(primera.upper());await expect(hoja.get_by_role("alert")).to_contain_text("Ya hay una casa");await expect(en("Guardar")).to_be_disabled()
        await hoja.get_by_label("Nombre").fill("Casa del lago");await revisar("hoja-nueva");await en("Guardar").click();x=await hasta(2);assert x["p_nombre"]=="Casa del lago",x
        await page.get_by_role("button",name="Cambiar: Casa del lago").click();await hoja.get_by_label("Nombre").fill("Casa de Pablo");await en("Guardar").click();x=await hasta(3);assert (x["p_nombre"],x["p_revision"])==("Casa de Pablo",0),x
        r["controles"].append("Casas con un toque, otro nombre y cambio de nombre")
        # Paso 2 y 3 aparecen con dos.
        await paso("vive").get_by_role("button",name=primera).first.click();x=await hasta(4);assert x["accion"]=="elegir_casa" and x["p_casa"],x
        tarjeta=page.locator("[data-estadia]");await expect(tarjeta).to_have_count(1);opcion=lambda n:tarjeta.get_by_role("button",name=n,exact=True)
        await opcion(f"Siempre en {primera}").click();x=await hasta(5);assert len(x["p_noches"])==7 and len(set(x["p_noches"]))==1 and x["p_inicio"]=="2027-05-17",x
        await expect(opcion(f"Siempre en {primera}")).to_have_attribute("aria-pressed","true")
        await opcion("Semana por medio").click();await en("Casa de Pablo").click();await revisar("hoja-semanas");await en("Guardar").click();x=await hasta(6);assert len(x["p_noches"])==14 and len(set(x["p_noches"][:7]))==len(set(x["p_noches"][7:]))==1 and x["p_noches"][0]!=x["p_noches"][7],x
        await expect(opcion("Semana por medio")).to_have_attribute("aria-pressed","true");await expect(page.get_by_text("Esto es una ayuda para organizarse. No reemplaza lo que ustedes hayan acordado o lo que diga una resolución.")).to_be_visible();await revisar("lista")
        await opcion("Días fijos").click();await en("Cada semana").click();dia=lambda n:hoja.get_by_role("button",name=re.compile("^"+n+":"))
        for n in ["viernes","sábado","domingo"]:await dia(n).click()
        await revisar("hoja-dias");await en("Guardar").click();x=await hasta(7);assert [x["p_noches"][i]==x["p_noches"][0] for i in range(7)]==[True]*4+[False]*3,x
        r["controles"].append("Estadía: siempre, semana por medio y días fijos")
        # Hoy y la ficha: hoy es jueves; mañana cambia.
        await page.goto(f"{URL}/familia/{FAM}/hoy");fila=page.locator("[data-casas-hoy] li");await expect(fila).to_have_count(1);await expect(fila).to_contain_text("En Casa de Pablo")
        caja=await fila.locator("span").last.bounding_box();assert round(caja["height"])==28,caja;await revisar("hoy")
        RELOJ.write_text("2027-05-21T15:00:00Z");await page.goto(f"{URL}/familia/{FAM}/hoy");await expect(fila).to_contain_text(f"Hoy cambia a {primera}");RELOJ.write_text("2027-05-20T15:00:00Z")
        await page.goto(f"{URL}/familia/{FAM}/hoy");await fila.get_by_role("link").click();tira=page.locator("[data-tira]");await expect(tira.locator("> *")).to_have_count(14);await revisar("ficha")
        cajas=await tira.locator("> *").evaluate_all("l=>l.map(x=>{const r=x.getBoundingClientRect();return [r.width,r.height,r.left,r.right]})");assert all((round(w),round(h))==(18,28) for w,h,*_ in cajas) and cajas[-1][3]<=344,cajas
        assert [round(cajas[i+1][2]-cajas[i][3]) for i in range(13)]==[3]*6+[8]+[3]*6,cajas
        # Mantener presionado un día abre la hoja; con dos casas, la otra ya viene marcada.
        sabado=tira.get_by_role("button",name=re.compile("^sábado, 22"));cdp=await ctx.new_cdp_session(page);await sabado.scroll_into_view_if_needed();caja=await sabado.bounding_box();punto=[{"x":caja["x"]+9,"y":caja["y"]+14}]
        await cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":punto});await expect(hoja.get_by_role("heading",name="Cambiar este día")).to_be_visible();await cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        await page.wait_for_timeout(300);await expect(hoja).to_be_visible();assert await hoja.get_by_label("Día",exact=True).input_value()=="2027-05-22";await expect(en("Casa de Pablo")).to_have_attribute("aria-pressed","true")
        await en("Viaje").click();await revisar("hoja-noche");await en("Guardar").click();x=await hasta(8);assert (x["accion"],x["p_desde"],x["p_hasta"],x["p_motivo"])==("cambiar_noches","2027-05-22","2027-05-22","viaje"),x
        await expect(tira.get_by_role("button",name=re.compile("^sábado, 22.*Casa de Pablo"))).to_be_visible()
        # Volver a lo de siempre, y un cambio de varios días desde el botón visible.
        await tira.get_by_role("button",name=re.compile("^sábado, 22")).click();await en("Volver a lo de siempre").click();x=await hasta(9);assert x["accion"]=="quitar_noches",x
        await page.get_by_role("button",name="Cambiar un día").click();await hoja.get_by_label("Día",exact=True).fill("2027-07-10");await en("Hasta el…").click();await expect(en("Guardar")).to_be_disabled();await hoja.get_by_label("Último día").fill("2027-07-24")
        if await en(primera).get_attribute("aria-pressed")!="true":await en(primera).click()
        llamadas("?falla=CASA_CAMBIO");await en("Guardar").click();await expect(hoja.get_by_role("alert")).to_contain_text("Esto cambió mientras tanto");await en("Guardar").click();x=await hasta(11);assert (x["p_desde"],x["p_hasta"],x["p_motivo"])==("2027-07-10","2027-07-24",None),x
        r["controles"].append("Cambiar un día con gesto o botón, varios días, deshacerlo y cambio simultáneo")
        # Aviso a la otra persona, directo a la ficha.
        llamadas("?aviso=1");await page.goto(f"{URL}/familia/{FAM}/avisos");await expect(page.get_by_text(re.compile("cambió la estadía de .*Emilia"))).to_be_visible();await page.get_by_role("link",name=re.compile("^Ver la estadía de")).click();await expect(page.locator("[data-casa-ficha]")).to_be_visible();r["controles"].append("El aviso abre la ficha")
        # Participación de apoyo: ve, no cambia.
        llamadas("?apoyo=1");await page.reload();await expect(tira).to_be_visible();await expect(tira.get_by_role("button")).to_have_count(0);await expect(page.get_by_role("button",name="Cambiar un día")).to_have_count(0)
        await page.goto(f"{URL}/familia/{FAM}/casas");await expect(page.get_by_text("Esto lo cambian las personas corresponsables.")).to_be_visible();await expect(page.locator("main [data-paso] button")).to_have_count(0);r["controles"].append("Apoyo solo mira")
        await b.close()
    assert not r["errores_js"],r["errores_js"]
    (OUT/"casas.json").write_text(json.dumps(r,ensure_ascii=False,indent=1));print("CASAS OK")
llamadas("?reiniciar=1");RELOJ.write_text("2027-05-20T15:00:00Z")
try:asyncio.run(main())
finally:RELOJ.unlink(missing_ok=True)
