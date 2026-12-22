"""V8-8 · Modo examen de comprensión: hojas, guardar sin IA, repetida, nota, propuesta y borrar. Datos sintéticos."""
import asyncio,json,os,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_ENTENDI,TOKEN_ENTENDI,ANA_ENTENDI,PABLO_ENTENDI,FAMILIAS_DOS,TOKEN_DOS
from red_qa import RedQA
OUT=Path(os.environ["NORKA_QA_OUT"])
REST="https://127.0.0.1:3193"
SOFIA="00000000-0000-4000-8000-000000008103"
def qa(ruta,datos=None):
    req=urllib.request.Request(REST+ruta,data=json.dumps(datos if datos is not None else {}).encode(),headers={"Content-Type":"application/json","apikey":"qa-local"})
    with urllib.request.urlopen(req,context=ssl._create_unverified_context()) as r:return json.load(r)
async def main(red):
    OUT.mkdir(parents=True,exist_ok=True);resultado={"casos":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        for ancho,tema in [(390,"oscuro"),(360,"oscuro"),(390,"claro"),(360,"claro")]:
            qa("/qa/entendi-reset");print("COMBINACION",ancho,tema,flush=True)
            ctx=await browser.new_context(viewport={"width":ancho,"height":850},is_mobile=True,has_touch=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_ENTENDI,"url":red.url,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
            async def auditar(paso):
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                v=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                assert not v,{"ancho":ancho,"tema":tema,"paso":paso,"violaciones":v}
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),{"paso":paso,"error":"desbordamiento horizontal"}
            # Perfil: acceso destacado, primero, con el avance de la familia.
            await page.goto(f"{red.url}/familia/{FAMILIA_ENTENDI}/perfil")
            acceso=page.get_by_role("link",name="Examen de comprensión, 0 de 50 frases",exact=True)
            await expect(acceso).to_be_visible()
            await expect(acceso).to_contain_text("0 de 50 frases")
            await auditar("perfil")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-perfil.png")
            await acceso.click()
            await expect(page).to_have_url(f"{red.url}/familia/{FAMILIA_ENTENDI}/examen")
            # Tres hojas antes de la primera frase.
            hojas=page.get_by_role("region",name="Ver instrucciones")
            await expect(hojas.get_by_text("Hoja 1 de 3")).to_be_visible()
            await expect(page.get_by_text("Van 0 de 50",exact=True)).to_be_visible()
            await expect(page.get_by_text("Llevas 0 de 25",exact=True)).to_be_visible()
            await expect(hojas.get_by_text("25 cada una",exact=False)).to_be_visible()
            await auditar("hoja 1")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-hoja-1.png",full_page=True)
            await hojas.get_by_role("button",name="Siguiente").click();await expect(hojas.get_by_text("Hoja 2 de 3")).to_be_visible()
            await hojas.get_by_role("button",name="Siguiente").click();await expect(hojas.get_by_text("Hoja 3 de 3")).to_be_visible()
            await expect(hojas.get_by_text("Si la frase no lo dice, toca «No lo dice».",exact=False)).to_be_visible()
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-hoja-3.png",full_page=True)
            await hojas.get_by_role("button",name="Empezar").click()
            form=page.get_by_role("region",name="La frase")
            await expect(form).to_be_visible()
            # Sin IA: solo viene elegido el grupo con espacio; los datos parten en «No lo dice» y nada más.
            grupo=form.get_by_role("group",name="Grupo")
            await expect(grupo.get_by_role("button",name="Día a día")).to_have_attribute("aria-pressed","true")
            marcados=await form.locator('button[aria-pressed="true"]').all_inner_texts()
            assert marcados==["Día a día","No lo dice","No lo dice","No lo dice"],marcados
            # El ejemplo del cuadro y la regla de oro (recuadro lima) cambian con el grupo.
            caja=form.get_by_role("textbox",name="La frase");regla=form.get_by_role("complementary",name="Regla de oro")
            await expect(caja).to_have_attribute("placeholder","Por ejemplo: el jueves a las 5 hay control con el pediatra")
            await expect(regla).to_contain_text("Si no dice quién lo hace")
            assert await regla.evaluate("e=>getComputedStyle(e).backgroundColor")=="rgb(200, 241, 53)"
            await grupo.get_by_role("button",name="Por voz").click()
            await expect(caja).to_have_attribute("placeholder","Por ejemplo: oye mañana tengo que comprar pañales y pasar a la farmacia")
            await expect(regla).to_contain_text("No corrijas lo que escribió el teléfono")
            await grupo.get_by_role("button",name="Coordinación").click()
            await expect(caja).to_have_attribute("placeholder","Por ejemplo: ¿puedes ir tú a la reunión de apoderados el martes? yo pago la cuota")
            await expect(regla).to_contain_text("Lo que pides lo hace la otra persona")
            await auditar("regla de oro")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-regla.png",full_page=True)
            await grupo.get_by_role("button",name="Día a día").click()
            # Guardar con datos faltantes avisa y no envía (aria-disabled: el toque llega y explica qué falta).
            await expect(form.get_by_role("button",name="Guardar frase")).to_have_attribute("aria-disabled","true")
            await form.get_by_role("button",name="Guardar frase").click(force=True)
            await expect(page.locator("p[role=alert]")).to_contain_text("Falta elegir")
            assert qa("/qa/examen")==[]
            # Una frase completa: primera persona, beneficia a Sofía, Salud, fecha y hora.
            await form.get_by_role("textbox",name="La frase").fill("Tengo que llevar a la Sofi al dentista mañana a las 4")
            await form.get_by_role("group",name="¿Qué quieres con esta frase?").get_by_role("button",name="Que quede algo por hacer").click()
            accion=form.get_by_role("group",name="Cosa por hacer 1")
            await accion.get_by_role("group",name="Tipo").get_by_role("button",name="Una vez").click()
            await accion.get_by_role("group",name="A quién beneficia").get_by_role("button",name="Sofía").click()
            await accion.get_by_role("group",name="Quién lo hace").get_by_role("button",name="Yo (Ana)").click()
            await accion.get_by_role("group",name="Ámbito").get_by_role("button",name="Salud").click()
            await accion.get_by_label("Fecha",exact=True).fill("2026-12-15")
            await accion.get_by_label("Hora",exact=True).fill("16:00")
            # Segunda cosa por hacer: una nota sin datos.
            await form.get_by_role("button",name="Agregar otra cosa por hacer").click()
            nota=form.get_by_role("group",name="Cosa por hacer 2")
            await nota.get_by_role("group",name="Tipo").get_by_role("button",name="Solo un dato").click()
            await expect(nota.get_by_text("Una nota no lleva a quién beneficia")).to_be_visible()
            await auditar("formulario lleno")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-formulario.png",full_page=True)
            await form.get_by_role("button",name="Guardar frase").click()
            await expect(page.get_by_role("status").filter(has_text="Frase guardada. Van 1 de 50.")).to_be_visible()
            await expect(page.get_by_text("Llevas 1 de 25",exact=True)).to_be_visible()
            await expect(page.get_by_text("Tú 1 de 10 · total 1 de 20",exact=True)).to_be_visible()
            guardadas=qa("/qa/examen")
            assert len(guardadas)==1 and guardadas[0]["grupo"]=="diaria" and guardadas[0]["intencion"]=="crear" and guardadas[0]["integrante_id"]==ANA_ENTENDI,guardadas
            assert guardadas[0]["elementos"]==[
                {"tipo":"tarea","persona_a_cargo_id":SOFIA,"ejecutor_id":ANA_ENTENDI,"ambito_id":"00000000-0000-4000-8000-000000008200","plazo_fecha":"2026-12-15","plazo_hora":"16:00"},
                {"tipo":"nota","persona_a_cargo_id":None,"ejecutor_id":None,"ambito_id":None,"plazo_fecha":None,"plazo_hora":None}],guardadas
            # El formulario queda limpio y la frase aparece en «Mis frases».
            await expect(form.get_by_role("textbox",name="La frase")).to_have_value("")
            mias=page.get_by_role("region",name="Mis frases")
            await expect(mias.get_by_text("Tengo que llevar a la Sofi al dentista mañana a las 4")).to_be_visible()
            await expect(mias.get_by_text("Día a día",exact=True)).to_be_visible()
            # Repetida: se avisa y no se guarda.
            await form.get_by_role("textbox",name="La frase").fill("tengo que llevar a la Sofi al dentista mañana a las 4")
            await form.get_by_role("group",name="¿Qué quieres con esta frase?").get_by_role("button",name="Que quede algo por hacer").click()
            await form.get_by_role("group",name="Cosa por hacer 1").get_by_role("group",name="Tipo").get_by_role("button",name="Una vez").click()
            await form.get_by_role("button",name="Guardar frase").click()
            await expect(page.locator("p[role=alert]")).to_have_text("Esa frase ya está en el examen. Escribe otra.")
            assert len(qa("/qa/examen"))==1
            # Propuesta en coordinación: quién lo hace no ofrece a quien escribe.
            await form.get_by_role("group",name="Grupo").get_by_role("button",name="Coordinación").click()
            await form.get_by_role("textbox",name="La frase").fill("Pablo, ¿puedes comprar la comida del Toby?")
            await form.get_by_role("group",name="¿Qué quieres con esta frase?").get_by_role("button",name="Pedirle algo a la otra persona").click()
            a1=form.get_by_role("group",name="Cosa por hacer 1")
            await a1.get_by_role("group",name="Tipo").get_by_role("button",name="Se le pide al otro").click()
            await expect(a1.get_by_role("group",name="Quién lo hace").get_by_role("button",name="Yo (Ana)")).to_have_count(0)
            await a1.get_by_role("group",name="Quién lo hace").get_by_role("button",name="Pablo").click()
            await a1.get_by_role("group",name="A quién beneficia").get_by_role("button",name="Toby").click()
            await form.get_by_role("button",name="Guardar frase").click()
            await expect(page.get_by_role("status").filter(has_text="Van 2 de 50")).to_be_visible()
            g=qa("/qa/examen")
            assert g[1]["grupo"]=="coordinacion" and g[1]["elementos"][0]["tipo"]=="propuesta" and g[1]["elementos"][0]["ejecutor_id"]==PABLO_ENTENDI and g[1]["elementos"][0]["ambito_id"] is None,g
            await auditar("dos guardadas")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-guardadas.png",full_page=True)
            # Borrar la primera.
            await mias.get_by_role("button",name="Borrar la frase «Tengo que llevar a la Sofi al dentista mañana a las 4»").click()
            await expect(page.get_by_role("status").filter(has_text="Frase borrada.")).to_be_visible()
            assert [f["grupo"] for f in qa("/qa/examen")]==["coordinacion"]
            await expect(page.get_by_text("Van 1 de 50",exact=True)).to_be_visible()
            # Al recargar, el estado viene del servidor y no se muestran las hojas otra vez.
            await page.reload()
            await expect(page.get_by_text("Van 1 de 50",exact=True)).to_be_visible()
            await expect(page.get_by_role("region",name="La frase")).to_be_visible()
            # Perfil muestra el avance real; «/examen» lleva directo a la única familia.
            await page.goto(f"{red.url}/familia/{FAMILIA_ENTENDI}/perfil")
            await expect(page.get_by_role("link",name="Examen de comprensión, 1 de 50 frases",exact=True)).to_be_visible()
            await page.goto(f"{red.url}/examen")
            await expect(page).to_have_url(f"{red.url}/familia/{FAMILIA_ENTENDI}/examen")
            await expect(page.get_by_text("Van 1 de 50",exact=True)).to_be_visible()
            # 25 propias: termina su parte, el formulario se guarda y se puede seguir solo si se pide.
            qa("/qa/examen-relleno",{"propias":25,"otras":12})
            await page.reload()
            parte=page.get_by_role("region",name="¡Listo! Ya escribiste tu parte.",exact=True)
            await expect(parte).to_contain_text("Faltan 13 frases de la otra persona")
            await expect(page.get_by_text("Llevas 25 de 25",exact=True)).to_be_visible()
            await expect(page.get_by_text("12 de 25",exact=True)).to_be_visible()
            await expect(page.get_by_role("region",name="La frase",exact=True)).to_have_count(0)
            await auditar("parte lista")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-parte.png",full_page=True)
            await parte.get_by_role("button",name="Escribir otra de todos modos",exact=True).click()
            await expect(page.get_by_role("region",name="La frase",exact=True)).to_be_visible()
            # La otra persona escribió 30: a quien mira le quedan 20. Con más de 40 se avisa que falta espacio.
            qa("/qa/examen-relleno",{"propias":5,"otras":30})
            await page.reload()
            await expect(page.get_by_text("Llevas 5 de 20",exact=True)).to_be_visible()
            qa("/qa/examen-relleno",{"propias":41,"otras":0})
            await page.reload()
            await expect(page.get_by_text("Cada persona debe escribir al menos 10 frases.",exact=False)).to_be_visible()
            await expect(page.get_by_role("button",name="Escribir otra de todos modos",exact=True)).to_have_count(0)
            qa("/qa/examen-relleno")
            await page.reload()
            if await page.get_by_role("region",name="Ver instrucciones").count():
                await page.get_by_role("button",name="Siguiente",exact=True).click()
                await page.get_by_role("button",name="Siguiente",exact=True).click()
                await page.get_by_role("button",name="Empezar",exact=True).click()
            form=page.get_by_role("region",name="La frase",exact=True)
            await form.get_by_role("textbox",name="La frase").fill("Guardar el dato final de coordinación")
            await form.get_by_role("group",name="¿Qué quieres con esta frase?").get_by_role("button",name="Dejar solo un dato",exact=True).click()
            await form.get_by_role("group",name="Tipo",exact=True).get_by_role("button",name="Solo un dato",exact=True).click()
            await form.get_by_role("button",name="Guardar frase",exact=True).click()
            sello=page.get_by_role("region",name="Sellar el examen",exact=True)
            await sello.get_by_role("button",name="Sellar el examen",exact=True).click()
            await expect(sello.get_by_role("alert")).to_have_text("Marca las tres confirmaciones.")
            for c in await sello.get_by_role("checkbox").all():await c.check()
            await sello.get_by_role("button",name="Sellar el examen",exact=True).click()
            sello=page.get_by_role("region",name="Examen sellado",exact=True)
            await expect(sello).to_be_visible()
            codigo=await sello.locator("code").inner_text()
            assert len(codigo)==64 and all(c in "0123456789abcdef" for c in codigo)
            await ctx.grant_permissions(["clipboard-read","clipboard-write"])
            await sello.get_by_role("button",name="Copiar código y resultado",exact=True).click()
            await expect(sello.get_by_role("status")).to_have_text("Copiado.")
            copiado=json.loads(await page.evaluate("navigator.clipboard.readText()"))
            assert copiado["remo_examen"]==1 and copiado["huella"]==codigo
            assert not any(k in json.dumps(copiado) for k in ["Dato ficticio","coordinación","integrante_id","texto","instantanea"])
            await expect(page.get_by_role("button",name="Borrar la frase",exact=False)).to_have_count(0)
            await auditar("sellado")
            await page.screenshot(path=OUT/f"examen-{ancho}-{tema}-sello.png",full_page=True)
            await page.reload()
            sello=page.get_by_role("region",name="Examen sellado",exact=True)
            await expect(sello).to_be_visible()
            await sello.get_by_role("button",name="Retirar el examen",exact=True).click()
            await page.get_by_role("dialog",name="Retirar el examen").get_by_role("button",name="Borrar el examen",exact=True).click()
            await expect(page.get_by_role("status").filter(has_text="Examen retirado. Se borraron las frases.")).to_be_visible()
            await expect(page.get_by_text("Van 0 de 50",exact=True)).to_be_visible()
            await auditar("retirado")
            resultado["casos"].append({"ancho":ancho,"tema":tema,"axe":0})
            await ctx.close()
        # Con varias familias y ninguna con frases, «/examen» pide elegir; cada opción lleva a su examen.
        for tema in ["oscuro","claro"]:
            ctx=await browser.new_context(viewport={"width":360,"height":850},is_mobile=True,has_touch=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_DOS,"url":red.url,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
            await page.goto(f"{red.url}/examen")
            await expect(page.get_by_role("heading",name="¿En qué familia harás el examen?")).to_be_visible()
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await page.add_script_tag(path=os.environ["NORKA_AXE"])
            v=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)")
            assert not v,{"elegir":tema,"violaciones":v}
            assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            await page.screenshot(path=OUT/f"examen-elegir-{tema}.png")
            for familia,nombre in FAMILIAS_DOS:
                assert await page.locator(f'a[href="/familia/{familia}/examen"]').count()==1,nombre
            await ctx.close()
        await browser.close()
    assert not resultado["errores_js"],resultado["errores_js"]
    (OUT/"examen.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=1))
    print("EXAMEN_APROBADO",json.dumps(resultado,ensure_ascii=False))
with RedQA(os.environ.get("NORKA_URL","http://127.0.0.1:3191")) as red:asyncio.run(main(red))
