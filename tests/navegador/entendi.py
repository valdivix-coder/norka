"""V8-4, adendas A1 y A4: resultado local, corrección y recurrencias; datos sintéticos aislados."""
import asyncio,json,os,ssl,urllib.parse,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_ENTENDI,TOKEN_ENTENDI
from red_qa import RedQA
OUT=Path(os.environ["NORKA_QA_OUT"])
REST="https://127.0.0.1:3193"
# Adenda A2 (S-10): medidas que el CSS debe cumplir en las cuatro combinaciones.
TINTA_CLARO="rgb(11, 10, 26)";BORDE_CONTROL_CLARO="rgb(143, 139, 155)"
MEDIDAS_A2="""()=>{const r=document.querySelector('section[aria-label="Lo que entendí"]');if(!r)return{fichas:[],opciones:[],pastillas:[]};
const px=v=>parseFloat(v)||0;
const fichas=[...r.querySelectorAll('[role="group"][aria-label="Datos de la tarea"] > *')].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);
return{texto:e.textContent,alto:b.height,bordeArriba:px(c.borderTopWidth),bordeAbajo:px(c.borderBottomWidth),pintado:b.height-px(c.borderTopWidth)-px(c.borderBottomWidth),recorte:c.backgroundClip,sombra:c.boxShadow}});
const opciones=[...r.querySelectorAll('[role="group"]:not([aria-label="Datos de la tarea"]) button')].map(e=>({texto:e.textContent,alto:e.getBoundingClientRect().height,elegida:e.getAttribute("aria-pressed")==="true",sombra:getComputedStyle(e).boxShadow}));
const pastillas=[...r.querySelectorAll('article > span:first-child')].map(e=>({texto:e.textContent,color:getComputedStyle(e).color}));
return{fichas,opciones,pastillas}}"""
def qa(ruta,datos=None):
    req=urllib.request.Request(REST+ruta,data=json.dumps(datos).encode() if datos is not None else None,headers={"Content-Type":"application/json","apikey":"qa-local"})
    with urllib.request.urlopen(req,context=ssl._create_unverified_context()) as r:return json.load(r)
async def main(red):
    OUT.mkdir(parents=True,exist_ok=True);resultado={"casos":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        for ancho,tema in [(390,"oscuro"),(360,"oscuro"),(390,"claro"),(360,"claro")]:
            qa("/qa/entendi-reset",{})
            ctx=await browser.new_context(viewport={"width":ancho,"height":850},is_mobile=True,has_touch=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_ENTENDI,"url":red.url,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
            await page.goto(f"{red.url}/familia/{FAMILIA_ENTENDI}/hoy")
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            region=page.get_by_role("region",name="Lo que entendí",exact=True)
            async def capturar(frase):
                await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
                dialogo=page.get_by_role("dialog")
                await dialogo.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill(frase)
                await dialogo.get_by_role("button",name="Enviar",exact=True).click()
                await expect(dialogo).to_have_count(0)
                await expect(region).to_be_visible(timeout=20000)
            async def auditar(paso):
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                v=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                assert not v,{"ancho":ancho,"tema":tema,"paso":paso,"violaciones":v}
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
                await medir_a2(paso)
            async def auditar_sin_tarjeta(paso):
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                v=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                assert not v,{"ancho":ancho,"tema":tema,"paso":paso,"violaciones":v}
            async def medir_a2(paso):
                m=await page.evaluate(MEDIDAS_A2)
                claro=tema=="claro";ctx_m={"ancho":ancho,"tema":tema,"paso":paso,"medidas":m}
                assert m["fichas"] and m["pastillas"],ctx_m
                for f in m["fichas"]:
                    assert f["alto"]>=44 and f["bordeArriba"]==4 and f["bordeAbajo"]==4 and f["pintado"]>=36 and f["recorte"]=="padding-box",ctx_m
                    assert (BORDE_CONTROL_CLARO in f["sombra"])==claro,ctx_m
                for o in m["opciones"]:
                    assert o["alto"]>=44,ctx_m
                    assert (BORDE_CONTROL_CLARO in o["sombra"])==(claro and not o["elegida"]),ctx_m
                for c in m["pastillas"]:
                    assert (c["color"]==TINTA_CLARO)==claro,ctx_m
            # V8-5: hoy permanece dentro de la semana incluso un domingo.
            await expect(page.get_by_role("region",name="Avance por persona a cargo",exact=True)).to_have_count(0)
            await page.evaluate("window.__sinRecarga=1")
            await capturar("Dentista de la Sofi hoy a las 4")
            await expect(page.get_by_role("region",name="Avance por persona a cargo",exact=True)).to_be_visible()
            assert await page.evaluate("window.__sinRecarga===1"),"hubo recarga completa"
            await region.get_by_role("button",name="Deshacer",exact=True).click()
            await expect(region).to_have_count(0)
            await capturar("Dentista de la Sofi mañana a las 4")
            await expect(region.get_by_role("article",name="Dentista de la Sofi",exact=True)).to_be_visible()
            datos=region.get_by_role("group",name="Datos de la tarea")
            await expect(datos.get_by_role("button",name="Beneficia a Sofía",exact=True)).to_be_visible()
            await expect(datos.get_by_role("button",name="Salud",exact=True)).to_be_visible()
            await expect(datos.get_by_role("button",name="16:00",exact=False)).to_be_visible()
            assert await region.get_by_role("group",name="¿A quién beneficia?",exact=True).count()==0
            await auditar("1-dentista")
            await page.screenshot(path=str(OUT/f"entendi-{ancho}-{tema}-dentista.png"),full_page=True)
            await datos.get_by_role("button",name="Salud",exact=True).click()
            await region.get_by_role("group",name="¿De qué se trata?",exact=True).get_by_role("button",name="Colegio",exact=True).click()
            await expect(page.get_by_role("status").filter(has_text="Anotado. La próxima vez lo ordeno así.")).to_be_visible()
            await region.get_by_role("button",name="Deshacer",exact=True).click()
            await expect(region).to_have_count(0)
            await expect(page.get_by_role("status").filter(has_text="Captura deshecha")).to_be_visible()
            await capturar("Comprar pan")
            await region.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="El hogar",exact=True).click()
            await expect(region.get_by_role("group",name="¿A quién beneficia?",exact=True)).to_have_count(0)
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a la casa",exact=True)).to_be_visible()
            await auditar("5-hogar")
            await capturar("Todos los domingos hacer las mochilas")
            await region.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="Sofía",exact=True).click()
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a Sofía",exact=True)).to_be_visible()
            await expect(region.get_by_text("Todos los domingos",exact=True)).to_be_visible()
            assert "recurrencia" in qa("/qa/ultimo-ajuste")["p_datos"]
            await region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Crianza diaria",exact=True).click()
            await region.get_by_role("group",name="¿De qué se trata?",exact=True).get_by_role("button",name="Hogar",exact=True).click()
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Hogar",exact=True)).to_be_visible()
            d=qa("/qa/ultimo-ajuste");assert d["p_tipo"]=="responsabilidad" and "recurrencia" not in d["p_datos"],d
            await expect(region.get_by_text("Todos los domingos",exact=True)).to_be_visible()
            await region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a Sofía",exact=True).click()
            await region.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="Benjamín",exact=True).click()
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a Benjamín",exact=True)).to_be_visible()
            d=qa("/qa/ultimo-ajuste");assert d["p_tipo"]=="responsabilidad" and "recurrencia" not in d["p_datos"],d
            await expect(region.get_by_text("Todos los domingos",exact=True)).to_be_visible()
            await region.get_by_role("button",name="Editar",exact=True).click()
            dialogo=page.get_by_role("dialog",name="Editar",exact=True)
            await dialogo.get_by_role("textbox",name="Título de la tarea",exact=True).fill("Mochilas del colegio")
            await auditar("6c-editar")
            await dialogo.get_by_role("button",name="Guardar",exact=True).click()
            await expect(dialogo).to_have_count(0)
            await expect(region.get_by_role("article",name="Mochilas del colegio",exact=True)).to_be_visible()
            await expect(region.get_by_text("Todos los domingos",exact=True)).to_be_visible()
            await capturar("Todos los domingos hacer las mochilas de la Sofi")
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a Sofía",exact=True)).to_be_visible()
            await expect(region.get_by_text("Todos los domingos",exact=True)).to_be_visible()
            assert await region.get_by_role("group",name="¿A quién beneficia?",exact=True).count()==0
            assert await region.get_by_role("button",name="Todos los domingos",exact=True).count()==0
            await auditar("6d-responsabilidad-completa")
            await page.screenshot(path=str(OUT/f"entendi-{ancho}-{tema}-recurrencia.png"),full_page=True)
            # 8.1: primera persona → «Lo haces tú»; la persona a cargo se muestra como a quién beneficia.
            await capturar("Tengo que llevar a la Sofi a la plaza mañana")
            datos=region.get_by_role("group",name="Datos de la tarea")
            await expect(datos.get_by_role("button",name="Beneficia a Sofía",exact=True)).to_be_visible()
            await expect(datos.get_by_role("button",name="Lo haces tú",exact=False)).to_be_visible()
            await auditar("6e-primera-persona")
            await page.screenshot(path=str(OUT/f"entendi-{ancho}-{tema}-primera-persona.png"),full_page=True)
            await capturar("Que el Pablo vea lo de la revisión técnica")
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Se lo pides a Pablo",exact=False)).to_be_visible()
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Trámites",exact=True)).to_be_visible()
            await region.get_by_role("group",name="¿Para cuándo?",exact=True).get_by_role("button",name="Mañana",exact=True).click()
            await expect(region.get_by_role("group",name="¿Para cuándo?",exact=True)).to_have_count(0)
            await auditar("7-propuesta")
            await page.screenshot(path=str(OUT/f"entendi-{ancho}-{tema}-propuesta.png"),full_page=True)
            # Adenda A4 (S-10 D1): una pregunta no crea tareas interpretadas; la captura original queda «Por revisar».
            pregunta="¿Quién lleva a la Sofi al dentista mañana?"
            await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
            dialogo=page.get_by_role("dialog")
            await dialogo.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill(pregunta)
            cuerpo=[]
            async def leer_comprension(ruta):
                r=ruta.request
                if r.method=="POST" and "next-action" in r.headers and "titulosVistos" in (r.post_data or ""):
                    respuesta=await ruta.fetch();cuerpo.append(await respuesta.text());await ruta.fulfill(response=respuesta)
                else:await ruta.fallback()
            await page.route("**/familia/**",leer_comprension)
            await dialogo.get_by_role("button",name="Enviar",exact=True).click()
            for _ in range(200):
                if cuerpo:break
                await asyncio.sleep(0.1)
            await page.unroute("**/familia/**",leer_comprension)
            assert cuerpo and '"estado":"revisar","motivo":"consulta"' in cuerpo[0],cuerpo
            # La acción ya respondió: la captura original sigue pendiente y por revisar; nada la descartó ni la reemplazó.
            filas=qa(f"/rest/v1/tareas?familia_id=eq.{FAMILIA_ENTENDI}&titulo=eq.{urllib.parse.quote(pregunta)}")
            assert [(f["estado"],f["por_revisar"]) for f in filas]==[("pendiente",True)],filas
            await expect(dialogo).to_have_count(0)
            await expect(page.get_by_role("region",name="Resultado de captura",exact=True).get_by_text(pregunta,exact=True)).to_be_visible()
            assert await region.count()==0
            await auditar_sin_tarjeta("8-pregunta")
            # V8-5: Hoy debe actualizarse tras la captura sin recargar el documento.
            await expect(page.get_by_role("region",name="Por revisar",exact=True).get_by_text(pregunta,exact=True)).to_be_visible()
            assert await page.evaluate("window.__sinRecarga===1"),"hubo recarga completa"
            # Se conserva además la comprobación previa de persistencia tras recargar (A4.9).
            await page.reload()
            await expect(page.get_by_role("region",name="Por revisar",exact=True).get_by_text(pregunta,exact=True)).to_be_visible()
            await auditar_sin_tarjeta("8-pregunta-recarga")
            # La recarga anterior reinicia el tema de esta emulación; fijarlo para los casos nuevos.
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            # V8-5: elección local, antes de enviar, sin RPC de ajuste.
            await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
            dialogo=page.get_by_role("dialog")
            campo=dialogo.get_by_role("textbox",name="Escribe lo que quieres recordar.")
            await campo.fill("Comprar pan")
            await page.wait_for_timeout(600)
            previa=dialogo.get_by_role("region",name="Lo que entendí",exact=True)
            await expect(previa).to_be_visible()
            await expect(previa.get_by_role("group",name="¿A quién beneficia?",exact=True)).to_be_visible()
            await previa.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="El hogar",exact=True).click()
            await auditar("v85-previa")
            await page.screenshot(path=str(OUT/f"v85-previa-{ancho}-{tema}.png"),full_page=True)
            await dialogo.get_by_role("button",name="Enviar",exact=True).click()
            await expect(dialogo).to_have_count(0)
            await expect(region).to_be_visible()
            await expect(region.get_by_role("group",name="¿A quién beneficia?",exact=True)).to_have_count(0)
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a la casa",exact=True)).to_be_visible()
            await auditar("v85-resultado-ajustado")
            await region.get_by_role("button",name="Cerrar",exact=True).click()
            # Si el texto cambia después de elegir, el servidor conserva la captura para revisar.
            await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
            dialogo=page.get_by_role("dialog")
            campo=dialogo.get_by_role("textbox",name="Escribe lo que quieres recordar.")
            await campo.fill("Comprar pan")
            await page.wait_for_timeout(600)
            previa=dialogo.get_by_role("region",name="Lo que entendí",exact=True)
            await expect(previa).to_be_visible()
            await previa.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="El hogar",exact=True).click()
            await campo.fill("Comprar pan hoy")
            await expect(previa).to_be_visible()
            await dialogo.get_by_role("button",name="Enviar",exact=True).click()
            await expect(dialogo).to_have_count(0)
            await expect(page.get_by_role("status").filter(has_text="Algo cambió antes de guardar. Revisa la captura en Por revisar.")).to_be_visible()
            await expect(region).to_have_count(0)
            # Resolver desde la lista, conservando el documento y comprobando persistencia.
            await capturar("Comprar pañales")
            await region.get_by_role("button",name="Cerrar",exact=True).click()
            revision=page.get_by_role("region",name="Por revisar",exact=True)
            fila=revision.get_by_text("Comprar pañales",exact=True).locator("..")
            await expect(fila.get_by_role("group",name="¿A quién beneficia?",exact=True)).to_be_visible()
            await page.screenshot(path=str(OUT/f"v85-fila-{ancho}-{tema}.png"),full_page=True)
            await auditar_sin_tarjeta("v85-fila")
            await page.evaluate("window.__sinRecarga=1")
            await fila.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="El hogar",exact=True).click()
            await expect(fila).to_have_count(0)
            await expect(page.get_by_role("heading",name="Hoy",exact=True)).to_be_focused()
            assert await page.evaluate("window.__sinRecarga===1"),"hubo recarga completa"
            await page.reload()
            await expect(page.get_by_role("region",name="Por revisar",exact=True).get_by_text("Comprar pañales",exact=True)).to_have_count(0)
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await auditar_sin_tarjeta("v85-fila-resuelta")
            # V8-6: edición explícita de la lista completa, sugerencia consentida y olvido de pistas.
            base=f"{red.url}/familia/{FAMILIA_ENTENDI}"
            await page.goto(base)
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            sofia=page.locator("#persona-00000000-0000-4000-8000-000000008103")
            await sofia.get_by_role("button",name="Editar persona",exact=True).click()
            hoja=page.get_by_role("dialog",name="Editar persona",exact=True)
            await expect(hoja.get_by_label("Apodos (opcional)",exact=True)).to_have_value("Sofi")
            await hoja.get_by_label("Apodos (opcional)",exact=True).fill("Sofi, Sofita")
            await hoja.get_by_role("button",name="Guardar",exact=True).click()
            await expect(hoja).to_have_count(0)
            await sofia.get_by_role("button",name="Editar persona",exact=True).click()
            hoja=page.get_by_role("dialog",name="Editar persona",exact=True)
            await expect(hoja.get_by_label("Apodos (opcional)",exact=True)).to_have_value("Sofi, Sofita")
            # Si falla solo la lista opcional, la persona queda guardada y la hoja permite reintentar.
            await hoja.get_by_label("Apodos (opcional)",exact=True).fill("AA, BB, CC, DD, EE, FF")
            await hoja.get_by_role("button",name="Guardar",exact=True).click()
            await expect(hoja.get_by_role("alert")).to_have_text("Usa entre 2 y 30 letras o números.")
            await expect(hoja).to_be_visible()
            await hoja.get_by_label("Apodos (opcional)",exact=True).fill("Sofi, Sofita")
            await hoja.get_by_role("button",name="Guardar",exact=True).click()
            await expect(hoja).to_have_count(0)
            await sofia.get_by_role("button",name="Editar persona",exact=True).click()
            hoja=page.get_by_role("dialog",name="Editar persona",exact=True)
            await expect(hoja.get_by_label("Apodos (opcional)",exact=True)).to_have_value("Sofi, Sofita")
            await auditar_sin_tarjeta("v86-apodos-persona")
            await page.screenshot(path=str(OUT/f"v86-persona-{ancho}-{tema}.png"),full_page=True)
            await hoja.get_by_role("button",name="Cerrar",exact=True).click()
            await page.goto(base+"/hoy")
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await capturar("El Benja tiene control el miércoles")
            await region.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="Benjamín",exact=True).click()
            await expect(region.get_by_text("¿«Benja» es Benjamín?",exact=True)).to_be_visible()
            await region.get_by_role("button",name="Sí, guardar apodo",exact=True).click()
            await expect(page.get_by_role("status").filter(has_text="Listo, la próxima vez entiendo «Benja»." )).to_be_visible()
            await capturar("Control del Benja el jueves")
            await expect(region.get_by_role("group",name="Datos de la tarea").get_by_role("button",name="Beneficia a Benjamín",exact=True)).to_be_visible()
            await expect(region.get_by_role("group",name="¿A quién beneficia?",exact=True)).to_have_count(0)
            await auditar("v86-apodo-reconocido")
            apodos_antes=qa(f"/rest/v1/apodos?familia_id=eq.{FAMILIA_ENTENDI}")
            assert len(apodos_antes)==3,apodos_antes
            assert qa(f"/rest/v1/pistas_ambito?familia_id=eq.{FAMILIA_ENTENDI}")
            await page.goto(base+"/perfil")
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await page.get_by_role("button",name="Olvidar lo aprendido",exact=True).click()
            olvido=page.get_by_role("dialog",name="Lo que remo aprendió",exact=True)
            await expect(olvido.get_by_text("¿Olvidar lo aprendido? remo deja de usar lo que aprendió de tus correcciones. Los apodos se quedan; los cambias en cada persona.",exact=True)).to_be_visible()
            await page.screenshot(path=str(OUT/f"v86-olvido-{ancho}-{tema}.png"),full_page=True)
            await olvido.get_by_role("button",name="Olvidar",exact=True).click()
            await expect(page.get_by_role("status").filter(has_text="Listo, lo olvidé.")).to_be_visible()
            assert qa(f"/rest/v1/pistas_ambito?familia_id=eq.{FAMILIA_ENTENDI}")==[]
            assert qa(f"/rest/v1/apodos?familia_id=eq.{FAMILIA_ENTENDI}")==apodos_antes
            mis_apodos=page.get_by_label("Apodos (opcional)",exact=True).locator("xpath=ancestor::form")
            await mis_apodos.get_by_label("Apodos (opcional)",exact=True).fill("Ani QA")
            await mis_apodos.get_by_role("button",name="Guardar",exact=True).click()
            await expect(mis_apodos.get_by_role("status")).to_be_visible()
            await page.reload()
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await expect(page.get_by_label("Apodos (opcional)",exact=True)).to_have_value("Ani QA")
            await auditar_sin_tarjeta("v86-perfil")
            # V8-7: UUID de prueba crecientes para fijar el orden de envío de la cola.
            await page.goto(base+"/hoy")
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await expect(page.get_by_text("Captura sin conexión preparada.",exact=True)).to_be_visible(timeout=20000)
            anteriores={c["id"] for c in qa("/qa/estado-capturas")}
            await page.evaluate("""()=>{window.__uuidOriginal=crypto.randomUUID.bind(crypto);let n=0;
                crypto.randomUUID=()=>`00000000-0000-4000-8000-${String(8900+(++n)).padStart(12,'0')}`;
                window.__sinRecarga=1;}""")
            red.cortada.set()
            await ctx.set_offline(True)
            for frase in ["Comprar pan","Comprar leche"]:
                await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
                hoja=page.get_by_role("dialog")
                await hoja.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill(frase)
                if frase=="Comprar pan":
                    previa=hoja.get_by_role("region",name="Lo que entendí",exact=True)
                    await previa.get_by_role("group",name="¿A quién beneficia?",exact=True).get_by_role("button",name="El hogar",exact=True).click()
                await hoja.get_by_role("button",name="Enviar",exact=True).click()
                await expect(hoja).to_have_count(0)
                if frase=="Comprar pan":
                    await expect(page.get_by_role("status").filter(has_text="Sin conexión: guardé la captura, pero no lo que elegiste. Revísala al reconectar.")).to_be_visible()
            await expect(page.get_by_text("2 capturas por enviar",exact=True)).to_be_visible()
            assert {c["id"] for c in qa("/qa/estado-capturas")}==anteriores
            en_cola=await page.evaluate("""()=>new Promise((resolve,reject)=>{const r=indexedDB.open('norka-capturas',1);
                r.onsuccess=()=>{const db=r.result,q=db.transaction('pendientes').objectStore('pendientes').getAll();
                    q.onsuccess=()=>{resolve(q.result.map(v=>Object.keys(v).sort()));db.close();};q.onerror=()=>reject(q.error);};r.onerror=()=>reject(r.error);})""")
            assert en_cola==[sorted(["id","texto","origen","familiaId","cuentaId","llave"])]*2,en_cola
            red.cortada.clear()
            await ctx.set_offline(False)
            await expect(region.get_by_role("article",name="Comprar leche",exact=True)).to_be_visible(timeout=25000)
            await expect(region.get_by_role("article",name="Comprar pan",exact=True)).to_have_count(0)
            nuevas=[c for c in qa("/qa/estado-capturas") if c["id"] not in anteriores]
            assert [c["id"] for c in nuevas]==["00000000-0000-4000-8000-000000008901","00000000-0000-4000-8000-000000008902"],nuevas
            assert [c["estado"] for c in nuevas]==["interpretada","interpretada"],nuevas
            assert await page.evaluate("window.__sinRecarga===1"),"hubo recarga completa"
            await page.evaluate("crypto.randomUUID=window.__uuidOriginal")
            await region.get_by_role("button",name="Cerrar",exact=True).click()
            pendientes=page.get_by_role("region",name="Por revisar",exact=True)
            for titulo in ["Comprar pan","Comprar leche"]:
                await expect(pendientes.get_by_text(titulo,exact=True)).to_be_visible()
            await auditar_sin_tarjeta("v87-dos-sincronizadas")
            await page.screenshot(path=str(OUT/f"v87-sincronizadas-{ancho}-{tema}.png"),full_page=True)
            resultado["casos"].append({"ancho":ancho,"tema":tema,"pasos":"1-8 y 6a-6d","axe":0,"v87_interpretadas":2,"v87_ajustes_persistidos":0})
            await ctx.close()
        assert not resultado["errores_js"],resultado["errores_js"]
        (OUT/"entendi.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=2))
        await browser.close();print("ENTENDI_APROBADO",json.dumps(resultado,ensure_ascii=False))
with RedQA(os.environ.get("NORKA_URL","http://127.0.0.1:3191")) as red:asyncio.run(main(red))
