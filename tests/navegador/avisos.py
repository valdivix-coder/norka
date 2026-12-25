"""4.2: campana y pantalla Avisos con REST sintético. Las reglas de la base se prueban en 0026_prueba.sql."""
import asyncio,json,os,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_RESOLVER,TOKEN_RESOLVER,INTEGRANTE_RESOLVER
OUT=Path(os.environ["NORKA_QA_OUT"]);URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191");BASE=f"{URL}/familia/{FAMILIA_RESOLVER}"
c=ssl.create_default_context();c.check_hostname=False;c.verify_mode=ssl.CERT_NONE
def propuesta(titulo):
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/resolver",context=c) as r:d=json.loads(r.read())
    t=next(x for x in d["tareas"]+d["responsabilidades"] if x["titulo"]=="QA aviso "+titulo);return t,next(p for p in d["propuestas"] if t["id"] in (p["tarea_id"],p.get("responsabilidad_id")))
async def hasta(titulo,estado):
    for _ in range(80):
        if propuesta(titulo)[1]["estado"]==estado:return propuesta(titulo)
        await asyncio.sleep(.1)
    raise AssertionError((titulo,estado,propuesta(titulo)[1]["estado"]))
async def main():
    OUT.mkdir(parents=True,exist_ok=True);errores=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await b.new_context(viewport={"width":360,"height":800},ignore_https_errors=True)
        otra=(await (await ctx.request.post("https://127.0.0.1:3193/qa/avisos",data={})).json())["otra"]
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_RESOLVER,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:errores.append(str(e)))
        tarjeta=lambda t:page.locator("[data-aviso]").filter(has_text="QA aviso "+t)
        boton=lambda a,t:page.get_by_role("button",name=f"{a}: QA aviso {t}",exact=True)
        mensaje=page.locator("[data-aviso-respuesta]")
        # 1. La campana dice cuántos hay sin leer, con máximo «9+», y abre la pantalla.
        await page.goto(BASE+"/hoy")
        campana=page.get_by_role("link",name="Avisos, 11 sin leer",exact=True)
        await expect(campana).to_be_visible();await expect(campana).to_have_text("9+")
        await campana.click();await expect(page.get_by_role("heading",name="Avisos",level=1)).to_be_visible()
        await expect(tarjeta("aceptar")).to_contain_text(f"{otra} te propone hacerte cargo de QA aviso aceptar")
        # 2. Verlos los marca; los que quedan fuera de la pantalla siguen sin leer hasta «Marcar todo como leído».
        await expect(page.locator('header a[href$="/avisos"]')).not_to_have_text("9+",timeout=5000)
        assert int(await page.locator('header a[href$="/avisos"]').inner_text())>=3
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema);await page.add_script_tag(path=os.environ["NORKA_AXE"])
            v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])");assert not v,v
            await page.screenshot(path=str(OUT/f"avisos-42-{tema}-360.png"))
        assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        await page.get_by_role("button",name="Marcar todo como leído",exact=True).click()
        await expect(page.get_by_role("link",name="Avisos",exact=True)).to_have_text("");await expect(page.get_by_role("button",name="Marcar todo como leído")).to_have_count(0)
        # 3. «Deshacer»: la respuesta no sale. Sin deshacer, sale al cerrarse el aviso y no antes.
        await boton("Aceptar","aceptar").click();await expect(tarjeta("aceptar")).to_contain_text("Aceptaste");await expect(boton("Aceptar","aceptar")).to_have_count(0)
        await mensaje.get_by_role("button",name="Deshacer").click();await expect(boton("Aceptar","aceptar")).to_be_visible()
        await page.wait_for_timeout(5500);assert propuesta("aceptar")[1]["estado"]=="enviada"
        await boton("Aceptar","aceptar").click();await page.wait_for_timeout(3500);assert propuesta("aceptar")[1]["estado"]=="enviada"
        t,_=await hasta("aceptar","aceptada");assert t["ejecutor_id"]==INTEGRANTE_RESOLVER
        # 4. Ajustar una tarea exige otra fecha; no hay dónde escribir.
        await boton("Ajustar","ajustar").click();hoja=page.get_by_role("dialog");guardar=hoja.get_by_role("button",name="Aceptar con este cambio",exact=True)
        await expect(hoja.locator("textarea,input:not([type=date])")).to_have_count(0)
        await expect(guardar).to_be_disabled();await hoja.get_by_role("textbox",name="Otra fecha").or_(hoja.get_by_label("Otra fecha").and_(hoja.locator("input"))).fill("2027-01-05");await expect(guardar).to_be_enabled()
        await page.add_script_tag(path=os.environ["NORKA_AXE"]);v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)");assert not v,v
        await page.screenshot(path=str(OUT/"avisos-42-ajustar-360.png"))
        await guardar.click();await expect(tarjeta("ajustar")).to_contain_text("Nueva fecha: 5 de enero")
        # 4.8: una responsabilidad se ajusta con una de dos frases fijas, sin fecha ni texto libre.
        await boton("Ajustar","frase").click();await expect(hoja.locator("textarea,input")).to_have_count(0);await expect(guardar).to_be_disabled()
        frases=hoja.get_by_role("group",name="Frase para acompañar").get_by_role("button");await expect(frases).to_have_text(["Me sirve tener los datos","Me sirve ver cómo se hace"])
        await frases.nth(1).click();await expect(frases.nth(1)).to_have_attribute("aria-pressed","true");await frases.nth(1).click();await expect(guardar).to_be_disabled();await frases.nth(0).click()
        for tema in ["claro","oscuro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)");assert not v,v
            await page.screenshot(path=str(OUT/f"avisos-48-frase-{tema}-360.png"))
        assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        await guardar.click();await expect(tarjeta("frase")).to_contain_text("“Me sirve tener los datos”")
        # 5. Declinar no pide motivo; otra respuesta envía antes la que esperaba.
        await boton("Declinar","declinar").click();await expect(page.get_by_role("dialog")).to_have_count(0)
        t,q=await hasta("ajustar","ajustada");assert (t["plazo_fecha"],q["respuesta_nota"])==("2027-01-05",None),(t,q)
        t,q=await hasta("frase","ajustada");assert t["titular_id"]==INTEGRANTE_RESOLVER and q["respuesta_nota"]=="Me sirve tener los datos"
        # Al ir a otra pantalla de la app, lo que esperaba se envía enseguida.
        await page.get_by_role("navigation").get_by_role("link",name="Hoy",exact=True).click();await page.wait_for_url("**/hoy")
        t,q=await hasta("declinar","declinada");assert t["ejecutor_id"]!=INTEGRANTE_RESOLVER and q["respuesta_nota"] is None
        # 6. Gestos: corto vuelve sin hacer nada; izquierda abre Ajustar y Declinar; derecha acepta.
        await page.goto(BASE+"/avisos")
        async def deslizar(t,dx):
            await tarjeta(t).scroll_into_view_if_needed();k=await tarjeta(t).locator("p").first.bounding_box();x=60 if dx>0 else 300;y=k["y"]+8
            await page.mouse.move(x,y);await page.mouse.down()
            for n in range(1,13):await page.mouse.move(x+dx*n/12,y);await page.wait_for_timeout(20)
            await page.mouse.up()
        await deslizar("deslizar",50);await page.wait_for_timeout(500);await expect(boton("Aceptar","deslizar")).to_be_visible()
        await deslizar("deslizar",-220);hoja=page.get_by_role("dialog");await expect(hoja.get_by_role("button",name="Declinar",exact=True)).to_be_visible()
        assert propuesta("deslizar")[1]["estado"]=="enviada";await page.keyboard.press("Escape");await expect(hoja).to_have_count(0)
        await deslizar("deslizar",220);await expect(tarjeta("deslizar")).to_contain_text("Aceptaste")
        # Con la app en segundo plano también se envía, sin esperar los 5 segundos.
        await page.evaluate("()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.visibilityState}")
        await asyncio.wait_for(hasta("deslizar","aceptada"),2)
        # 7. Si ya lo tiene otra persona, se dice y no se cambia nada. Sin conexión, los botones vuelven.
        await boton("Aceptar","tomada").click()
        await expect(mensaje).to_contain_text("Ya lo tiene otra persona.",timeout=8000);assert propuesta("tomada")[1]["estado"]=="enviada"
        await ctx.set_offline(True);await boton("Declinar","tomada").click()
        await expect(mensaje).to_contain_text("Sin conexión",timeout=8000);await expect(boton("Declinar","tomada")).to_be_visible();await ctx.set_offline(False)
        # 8. Respuestas a lo que propuse, con los textos fijos; archivar y recuperar.
        await expect(tarjeta("respuesta tres")).to_contain_text("Por ahora, QA aviso respuesta tres sigue como estaba.")
        await expect(tarjeta("respuesta tres")).not_to_contain_text(otra)
        await expect(tarjeta("respuesta dos")).to_contain_text("“QA después de las seis”")
        uno=tarjeta("respuesta uno");await uno.get_by_role("button",name="Archivar").click();await expect(uno).to_have_count(0)
        await mensaje.get_by_role("button",name="Deshacer").click();await expect(uno).to_have_count(1)
        await deslizar("respuesta uno",-220);await expect(uno).to_have_count(0);await page.wait_for_timeout(500)
        await page.reload();await expect(tarjeta("respuesta dos")).to_be_visible();await expect(uno).to_have_count(0)
        # 9. Recordatorios que ya llegaron: con contador, con «Vencida · Cambiar plazo», y se van al resolver la tarea.
        qa="https://127.0.0.1:3193/qa/";await ctx.request.post(qa+"recordatorios-avisos",data={});await page.goto(BASE+"/avisos")
        rec=lambda t:page.locator("[data-aviso]").filter(has=page.get_by_text(t,exact=True));vencido,dehoy=rec("QA recordatorio vencido"),rec("QA recordatorio de hoy")
        await expect(vencido).to_contain_text("Vencida · ");await expect(dehoy).to_contain_text("Vence hoy");await expect(dehoy.get_by_text("Cambiar plazo")).to_have_count(0)
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema);await page.add_script_tag(path=os.environ["NORKA_AXE"]);v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)");assert not v,v
            await page.screenshot(path=str(OUT/f"avisos-recordatorios-{tema}-360.png"))
        assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        await dehoy.get_by_role("link",name="Ver tarea: QA recordatorio de hoy",exact=True).click();hoja=page.get_by_role("dialog");await expect(hoja).to_contain_text("QA recordatorio de hoy");assert "#" not in page.url
        await expect(hoja.get_by_role("button",name="Cambiar plazo",exact=True)).to_have_count(0);await page.keyboard.press("Escape");await expect(hoja).to_have_count(0)
        # En Hoy, el detalle de una vencida también muestra «Cambiar plazo».
        await page.get_by_role("button",name="Ver detalle: QA recordatorio vencido",exact=True).click();await hoja.get_by_role("button",name="Cambiar plazo",exact=True).click();await expect(hoja.get_by_role("button",name="En 3 días",exact=True)).to_be_visible();await page.keyboard.press("Escape")
        # Desde Avisos llega directo a las opciones de plazo; al elegir, el recordatorio ya no está.
        await page.goto(BASE+"/avisos");await vencido.get_by_role("link",name="Cambiar plazo: QA recordatorio vencido",exact=True).click();await hoja.get_by_role("button",name="En 3 días",exact=True).click();await expect(hoja).to_have_count(0);await page.wait_for_timeout(800)
        await page.get_by_role("link",name="Avisos").first.click();await expect(dehoy).to_be_visible();await expect(vencido).to_have_count(0)
        # Archivar y deshacer.
        await dehoy.get_by_role("button",name="Archivar").click();await expect(dehoy).to_have_count(0);await mensaje.get_by_role("button",name="Deshacer").click();await expect(dehoy).to_have_count(1)
        await dehoy.get_by_role("button",name="Archivar").click();await page.wait_for_timeout(600);await page.reload();await expect(tarjeta("respuesta dos")).to_be_visible();await expect(dehoy).to_have_count(0)
        await ctx.request.post(qa+"fin-recordatorios-avisos",data={})
        assert not errores,errores
        await b.close();print("AVISOS_APROBADO")
asyncio.run(main())
