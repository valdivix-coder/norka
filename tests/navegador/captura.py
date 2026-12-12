"""Recorrido adicional 2.2/2.3: guardado en todas las pestañas y recuperación offline."""
import asyncio, json, os
from pathlib import Path
from playwright.async_api import async_playwright, expect
from servidor_qa import FAMILIA,TOKEN
from red_qa import RedQA
OUT=Path(os.environ["NORKA_QA_OUT"])
async def main(red):
    URL=red.url
    BASE=f"{URL}/familia/{FAMILIA}"
    OUT.mkdir(parents=True,exist_ok=True)
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN,"url":URL,"httpOnly":True}])
        page=await ctx.new_page()
        errores=[]
        page.on("pageerror",lambda e:errores.append(str(e)))
        # M: recibos locales, activación persistente y apagado en otra URL.
        await page.add_init_script("""window.SpeechRecognition = class {
            start() { this.onstart?.(); }
            stop() { this.onresult({results: [[{transcript: 'Guardar idea ficticia'}]]}); this.onend(); }
            abort() {}
        };
        document.addEventListener("click",event=>{
          window.toqueCaptura=event;
        },true);
        document.addEventListener("focusin",event=>{
          if(event.target.matches('dialog textarea'))window.focoEnToque=!!window.toqueCaptura && window.toqueCaptura.eventPhase!==Event.NONE;
        });""")
        await page.goto(URL+"/?medir=1")
        await expect(page).to_have_url(BASE+"/hoy?medir=1")
        for ancho,tema in [(390,"oscuro"),(360,"claro")]:
            await page.set_viewport_size({"width":ancho,"height":800})
            await page.goto(BASE+"/hoy?medir=1")
            await page.evaluate("(t)=>document.documentElement.dataset.tema=t",tema)
            boton=page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True)
            await boton.click()
            await expect(page.get_by_role("textbox",name="Escribe lo que quieres recordar.")).to_be_focused()
            assert await page.evaluate("window.focoEnToque === true")
            await page.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill("Idea ficticia medida")
            await page.get_by_role("button",name="Enviar",exact=True).click()
            medida=page.get_by_text("Medición: total",exact=False)
            await expect(medida).to_be_visible()
            await page.screenshot(path=str(OUT/f"medicion-{ancho}-{tema}.png"),full_page=True)
            assert await page.evaluate('localStorage.getItem("remo-medir")')=="1"
        await page.goto(BASE+"/hoy")
        boton=page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True)
        # Voz medida desde el toque en + hasta el recibo (grabadora del laboratorio en la hoja, 9-dic-2026).
        await boton.click()
        await page.get_by_role("dialog").get_by_role("button",name="Capturar por voz",exact=True).click()
        await page.get_by_role("dialog").get_by_role("button",name="Enviar dictado",exact=True).click(force=True)
        await expect(page.get_by_text("Medición: + → guardado",exact=False)).to_be_visible()
        # La captura por voz se sincroniza en segundo plano; se espera a que termine antes de observar otra acción.
        # S-5: networkidle ya se alcanzó al cargar y vuelve al instante; el aviso marca el fin real de la sincronización.
        await expect(page.get_by_role("status").filter(has_text="Tu captura quedó guardada. Por revisar.")).to_be_visible()
        await page.wait_for_load_state("networkidle")
        await ctx.clear_cookies(name="remo-ultima-familia")
        async with page.expect_response(lambda r: r.request.method == "POST" and "next-action" in r.request.headers) as recordada:
            await page.goto(BASE+"/hoy?medir=0")
        assert "remo-ultima-familia=" in ((await (await recordada.value).all_headers()).get("set-cookie", ""))
        ultima=next(c for c in await ctx.cookies() if c["name"]=="remo-ultima-familia")
        assert ultima["value"]==FAMILIA and ultima["httpOnly"] and ultima["sameSite"]=="Lax"
        assert await page.evaluate('localStorage.getItem("remo-medir")')=="0"
        await page.set_viewport_size({"width":360,"height":800})
        # La entrada principal debe llevar a la familia real, no a la muestra.
        await page.goto(URL+"/")
        await expect(page).to_have_url(BASE+"/hoy")
        await expect(page).to_have_url(BASE+"/hoy")
        # La muestra también ofrece acceso explícito a la cuenta real.
        await page.goto(URL+"/muestra/pantallas/hoy")
        await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
        await expect(page.get_by_role("dialog").get_by_text("Estás en la muestra visual.",exact=False)).to_be_visible()
        await page.get_by_role("dialog").get_by_role("link",name="Entrar con mi cuenta",exact=True).click()
        await expect(page).to_have_url(URL+"/cuenta")
        await page.get_by_role("link",name="Mi familia",exact=True).click()
        await expect(page).to_have_url(BASE+"/hoy")
        nav=page.get_by_role("navigation",name="Navegación principal")
        async def captura(texto):
            await nav.get_by_role("button",name="Capturar",exact=True).click()
            campo=page.get_by_role("textbox",name="Escribe lo que quieres recordar.")
            await expect(campo).to_be_visible()
            await campo.fill(texto)
            await page.get_by_role("button",name="Enviar",exact=True).click()
            await expect(page.get_by_role("dialog")).to_have_count(0)
        for nombre,ruta in [("Hoy","hoy"),("Familia",""),("Equilibrio","equilibrio"),("Actividad","actividad"),("Buscar","buscar")]:
            await page.goto(BASE+("/"+ruta if ruta else ""))
            await captura("QA "+nombre)
            await expect(page.get_by_text("Tu captura quedó guardada. Por revisar.",exact=True)).to_be_visible(timeout=20000)
        # Voz en la hoja de captura: un toque graba, el basurero descarta y otro toque envía y guarda.
        await page.goto(BASE+"/hoy")
        await nav.get_by_role("button",name="Capturar",exact=True).click()
        hoja=page.get_by_role("dialog")
        await page.evaluate("""()=>{window.SpeechRecognition.prototype.stop=function(){this.onresult({results:[[{transcript:'QA voz familia'}]]});this.onend();};}""")
        await hoja.get_by_role("button",name="Capturar por voz",exact=True).click()
        await expect(hoja.get_by_role("button",name="Descartar grabación",exact=True)).to_be_visible()
        await expect(hoja.get_by_role("button",name="Enviar dictado",exact=True)).to_be_visible()
        await page.wait_for_timeout(500)
        await page.screenshot(path=str(OUT/"captura-familia-grabando.png"))
        await hoja.get_by_role("button",name="Descartar grabación",exact=True).click()
        await expect(hoja.get_by_role("button",name="Capturar por voz",exact=True)).to_be_visible()
        await expect(hoja.get_by_role("textbox",name="Escribe lo que quieres recordar.")).to_have_value("")
        await hoja.get_by_role("button",name="Capturar por voz",exact=True).click()
        await hoja.get_by_role("button",name="Enviar dictado",exact=True).click(force=True)
        await expect(page.get_by_role("dialog")).to_have_count(0)
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA voz familia",exact=True)).to_be_visible(timeout=25000)
        await expect(nav.get_by_role("button",name="Capturar por voz")).to_have_count(0)
        red.cortada.set()
        await ctx.set_offline(True)
        await captura("QA sin conexión")
        await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
        red.cortada.clear()
        await ctx.set_offline(False)
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA sin conexión",exact=True)).to_be_visible(timeout=25000)
        resultado=page.get_by_role("region",name="Resultado de captura")
        await expect(resultado).to_be_visible()
        await resultado.get_by_role("button",name="Editar",exact=True).click()
        await page.get_by_role("textbox",name="Título de la tarea").fill("QA editada")
        await page.get_by_role("button",name="Guardar",exact=True).click()
        await expect(resultado.get_by_text("QA editada",exact=True)).to_be_visible()
        await resultado.get_by_role("button",name="Deshacer",exact=True).click()
        await expect(resultado).to_have_count(0)
        await expect(page.get_by_text("QA editada",exact=True)).to_have_count(0)
        await captura("QA sin conexión")
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA sin conexión",exact=True)).to_be_visible(timeout=25000)
        await page.reload()
        for nombre in ["Hoy","Familia","Equilibrio","Actividad","Buscar","sin conexión"]:
            await expect(page.get_by_text("QA "+nombre,exact=True)).to_have_count(1)
        # Edición de una captura anterior tras recargar (no depende de tarjeta transitoria).
        lista=page.get_by_role("region",name="Por revisar")
        await lista.get_by_role("button",name="Editar QA Hoy",exact=True).click()
        await page.get_by_role("textbox",name="Título de la tarea").fill("QA Hoy corregida")
        await page.get_by_role("button",name="Guardar",exact=True).click()
        await expect(lista.get_by_text("QA Hoy corregida",exact=True)).to_be_visible()
        await page.reload()
        await expect(lista.get_by_text("QA Hoy corregida",exact=True)).to_be_visible()
        await lista.get_by_role("button",name="Eliminar QA Hoy corregida",exact=True).click()
        await expect(page.get_by_role("dialog")).to_be_visible()
        await page.get_by_role("dialog").get_by_role("button",name="Eliminar",exact=True).click()
        await expect(lista.get_by_text("QA Hoy corregida",exact=True)).to_have_count(0)
        await expect(page.get_by_text("Captura deshecha",exact=True)).to_be_visible()
        await expect(page.get_by_text("Captura deshecha",exact=True)).to_have_count(0,timeout=8000)
        await page.reload()
        await expect(lista.get_by_text("QA Hoy corregida",exact=True)).to_have_count(0)
        await expect(lista.get_by_text("QA Familia",exact=True)).to_be_visible()
        # Deshacer disponible incluso tras perder la tarjeta de resultado al recargar.
        await captura("QA deshacer visible")
        await expect(lista.get_by_text("QA deshacer visible",exact=True)).to_be_visible()
        await page.reload()
        await lista.get_by_role("button",name="Deshacer QA deshacer visible",exact=True).click()
        await page.get_by_role("dialog").get_by_role("button",name="Eliminar",exact=True).click()
        await expect(lista.get_by_text("QA deshacer visible",exact=True)).to_have_count(0)
        # La cola anterior ya funcionaba con la página abierta; ahora comprobar recarga real sin red.
        await expect(page.get_by_text("Captura sin conexión preparada.",exact=True)).to_be_visible(timeout=20000)
        await page.wait_for_function("!!navigator.serviceWorker.controller")
        # Reproducir la pérdida de sessionStorage observada en el navegador iOS.
        await page.evaluate("sessionStorage.clear()")
        red.cortada.set()
        await ctx.set_offline(True)
        respuesta=await page.reload()
        assert respuesta and respuesta.from_service_worker and respuesta.status == 200
        print("Recarga desde el service worker", page.url, await page.title(), flush=True)
        await expect(page.get_by_role("heading",name="Sin conexión",exact=True)).to_be_visible(timeout=15000)
        await page.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill("QA recarga offline")
        await page.get_by_role("button",name="Guardar en este teléfono").click()
        await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
        for _ in range(2):
            respuesta=await page.reload()
            assert respuesta and respuesta.from_service_worker and respuesta.status == 200
            await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
        # Aun con red encendida en el dispositivo, el origen puede estar caído.
        # El proxy sigue bloqueando la red del worker; no debe salir del shell.
        await ctx.set_offline(False)
        await expect(page.get_by_role("heading", name="Sin conexión")).to_be_visible()
        await expect(page.get_by_text("Volvió la conexión.",exact=False)).to_be_visible()
        await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
        # No salir del shell automáticamente si la conectividad del origen aún no vuelve.
        # Con dos cuentas contradictorias, no se conoce con seguridad el destino.
        await page.evaluate("""() => {
            const clave = 'norka-contexto-captura-v1';
            sessionStorage.setItem(clave, localStorage.getItem(clave));
            const otro = JSON.parse(localStorage.getItem(clave));
            otro.cuentaId = '00000000-0000-4000-8000-000000000099';
            localStorage.setItem(clave, JSON.stringify(otro));
        }""")
        await page.reload()
        await expect(page.get_by_text("Tus borradores quedan en este teléfono",exact=False)).to_be_visible()
        await expect(page.get_by_text("0 capturas por enviar",exact=True)).to_be_visible()
        # Sin contexto de cuenta: sigue permitiendo capturar, pero no asigna ni envía.
        await page.evaluate("localStorage.removeItem('norka-contexto-captura-v1'); sessionStorage.clear()")
        respuesta=await page.reload()
        assert respuesta and respuesta.from_service_worker and respuesta.status == 200
        assert red.rechazos > 0
        await expect(page.get_by_text("Tus borradores quedan en este teléfono",exact=False)).to_be_visible()
        await page.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill("QA borrador sin destino")
        await page.get_by_role("button",name="Guardar en este teléfono").click()
        await expect(page.get_by_text("Borrador guardado en este teléfono.",exact=False)).to_be_visible()
        await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
        await page.reload()
        await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
        red.cortada.clear()
        await ctx.set_offline(False)
        await page.get_by_role("button",name="Volver a mi familia").click()
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA recarga offline",exact=True)).to_have_count(1,timeout=25000)
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA borrador sin destino",exact=True)).to_have_count(0)
        await page.get_by_role("button",name="Revisar borradores",exact=True).click()
        await page.get_by_role("button",name="Guardar en esta familia",exact=True).click()
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA borrador sin destino",exact=True)).to_have_count(1,timeout=25000)
        await page.reload()
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA recarga offline",exact=True)).to_have_count(1,timeout=20000)
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA borrador sin destino",exact=True)).to_have_count(1)
        await page.reload()
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA recarga offline",exact=True)).to_have_count(1)
        await expect(page.get_by_role("region",name="Por revisar").get_by_text("QA borrador sin destino",exact=True)).to_have_count(1)
        await page.screenshot(path=str(OUT/"capturas-fase-2.png"),full_page=True)
        # D: acceso desde Perfil y cronómetro dentro de la misma app instalada.
        # Simula la geometría de visualViewport de iOS; no acredita teclado físico.
        prueba=await ctx.new_page()
        await prueba.add_init_script("""const viewport=new EventTarget();
          viewport.height=innerHeight;viewport.offsetTop=0;
          Object.defineProperty(window,'visualViewport',{value:viewport});
          window.viewportPrueba=viewport;""")
        await prueba.goto(BASE+"/perfil")
        await prueba.get_by_role("link",name="Laboratorio de remo",exact=True).click()
        await expect(prueba).to_have_url(URL+"/laboratorio")
        await prueba.goto(BASE+"/perfil")
        await prueba.get_by_role("button",name="Activar cronómetro",exact=True).click()
        await prueba.reload()
        await expect(prueba.get_by_role("button",name="Desactivar cronómetro")).to_have_attribute("aria-pressed","true")
        for ancho,tema in [(390,"oscuro"),(390,"claro"),(360,"oscuro"),(360,"claro")]:
            await prueba.set_viewport_size({"width":ancho,"height":800})
            await prueba.goto(BASE+"/perfil")
            await prueba.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await prueba.screenshot(path=str(OUT/f"pruebas-perfil-{ancho}-{tema}.png"))
            await prueba.goto(BASE+"/hoy")
            await prueba.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await prueba.get_by_role("button",name="Capturar",exact=True).click()
            campo=prueba.get_by_role("textbox",name="Escribe lo que quieres recordar.")
            await expect(campo).to_be_focused()
            await prueba.evaluate("""()=>{
              viewportPrueba.height=350;viewportPrueba.offsetTop=60;
              viewportPrueba.dispatchEvent(new Event('resize'));
              viewportPrueba.dispatchEvent(new Event('scroll'));
            }""")
            await prueba.wait_for_function("""()=>{
              const hoja=document.querySelector('dialog');
              const campo=hoja.querySelector('textarea').getBoundingClientRect();
              const enviar=hoja.querySelector('button[type=submit]').getBoundingClientRect();
              return campo.top>=60 && campo.bottom<=410 && enviar.bottom<=410;
            }""")
            await prueba.screenshot(path=str(OUT/f"captura-viewport-{ancho}-{tema}.png"))
            await campo.fill("Idea sintética con teclado visible")
            await prueba.get_by_role("button",name="Enviar",exact=True).click()
            await expect(prueba.get_by_text("Medición: total",exact=False)).to_be_visible()
        await prueba.goto(BASE+"/perfil?medir=1")
        await prueba.get_by_role("button",name="Desactivar cronómetro",exact=True).click()
        assert "medir=" not in prueba.url
        await prueba.reload()
        await expect(prueba.get_by_role("button",name="Activar cronómetro")).to_have_attribute("aria-pressed","false")
        await prueba.goto(BASE+"/hoy")
        await prueba.get_by_role("button",name="Capturar",exact=True).click()
        await prueba.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill("Idea sin medir")
        await prueba.get_by_role("button",name="Enviar",exact=True).click()
        await expect(prueba.get_by_text("Tu captura quedó guardada. Por revisar.",exact=True)).to_be_visible()
        await expect(prueba.get_by_text("Medición: total",exact=False)).to_have_count(0)
        await prueba.close()
        assert not errores,errores
        await browser.close()
    print("Captura: cinco destinos + desconexión + persistencia sin duplicados aprobadas")
    (OUT/"capturas-fase-2.json").write_text(json.dumps({"destinos":5,"offline":True,"persistencia":True,"errores":errores}))
with RedQA(os.environ["NORKA_URL"]) as red:
    asyncio.run(main(red))
