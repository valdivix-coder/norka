"""Confirma, envía y vuelve a probar, usando servidor_qa y el preload cierre-remo.cjs."""
import asyncio
import re
import os
from pathlib import Path
from playwright.async_api import async_playwright, expect
from servidor_qa import FAMILIA, TOKEN

URL = os.environ["NORKA_URL"]
OUT = Path(os.environ["NORKA_QA_OUT"])


async def prueba():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx = await browser.new_context(viewport={"width": 360, "height": 640}, is_mobile=True, has_touch=True)
        await ctx.add_cookies([{"name": "norka_sesion", "value": TOKEN, "url": URL, "httpOnly": True}])
        page = await ctx.new_page()
        await page.add_init_script("""window.SpeechRecognition = class {
          start() { if (window.denegar) this.onerror(); else { this.onstart?.(); setTimeout(()=>this.onresult?.({results:[[{transcript:'orden provisional'}]]}),50); } }
          abort() { window.microCerrado = true; }
          stop() { this.onresult({results: [[{transcript: 'orden de prueba'}]]}); this.onend(); }
        }""")
        await page.goto(URL + "/laboratorio")
        for _ in range(2):
            await page.get_by_role("button", name="Siguiente").click()
        await expect(page.get_by_text("Paso 3 de 4")).to_be_visible()
        await page.evaluate("window.denegar = true")
        await page.get_by_role("button", name="Activar micrófono").click()
        await expect(page.get_by_text("El dictado no está disponible.", exact=False)).to_be_visible()
        await page.evaluate("window.denegar = false")
        await page.get_by_role("button", name="Activar micrófono").click()
        await expect(page.get_by_text("Micrófono probado.", exact=False)).to_be_visible()
        assert await page.evaluate("window.microCerrado === true")
        await page.get_by_role("button", name="Siguiente").click()
        await page.get_by_role("button", name="Empezar").click()
        await page.locator(f'a[href="/laboratorio/{FAMILIA}"]').click()
        escribir = page.get_by_role("textbox", name="¿Qué tienes en mente?")
        await escribir.fill("Primera")
        boton = page.get_by_role("button", name="Capturar por voz", exact=True)
        await boton.scroll_into_view_if_needed()
        # Modelo «mensaje de audio» (7-dic-2026): un toque graba, otro toque envía, ✕ descarta.
        await page.evaluate("window.denegar = true")
        await boton.click()
        await expect(page.get_by_text("No se pudo terminar el dictado.", exact=False)).to_be_visible()
        await expect(escribir).to_have_value("Primera")
        await page.evaluate("window.denegar = false")
        await boton.click()
        enviar = page.get_by_role("button", name="Enviar dictado", exact=True)
        await expect(enviar).to_have_attribute("data-grabando", "true")
        await expect(page.get_by_text("toca enviar cuando termines", exact=False)).to_be_visible()
        await expect(escribir).to_have_value("Primera orden provisional")
        await enviar.click(force=True)  # late mientras graba (guía §9.2); para Playwright no está «estable»
        await expect(escribir).to_have_value("Primera orden de prueba")
        await expect(boton).not_to_have_attribute("data-grabando", "true")
        await boton.click()
        await expect(enviar).to_have_attribute("data-grabando", "true")
        await page.get_by_role("button", name="Descartar grabación", exact=True).click()
        await expect(boton).to_be_visible()
        await expect(escribir).to_have_value("Primera orden de prueba")
        await ctx.set_offline(True)
        await escribir.fill("Borrador sin red")
        await expect(escribir).to_have_value("Borrador sin red")
        # Prueba física F4 (7-dic-2026): «Interpretar» sin red no debe romper la página.
        await expect(page.get_by_text("Sin conexión · puedes dictar y escribir", exact=False)).to_be_visible()
        await page.get_by_role("button", name="Interpretar", exact=True).click()
        await expect(page.get_by_text("Tu orden quedó escrita aquí", exact=False)).to_be_visible()
        await expect(escribir).to_have_value("Borrador sin red")
        await page.screenshot(path=str(OUT / "interpretar-sin-red.png"))
        await ctx.set_offline(False)
        await expect(escribir).to_have_value("Borrador sin red")
        await escribir.fill("Pagar el furgón")
        await page.get_by_role("button", name="Interpretar", exact=True).click()
        fila = page.get_by_role("article")
        await expect(fila.get_by_text("Por revisar", exact=True)).to_be_visible()
        await fila.get_by_role("button", name="Editar", exact=True).click()
        await fila.get_by_label("Cuándo", exact=True).fill("2026-12-07")
        await fila.get_by_label("Monto", exact=True).fill("50000")
        await fila.get_by_role("button", name="Listo", exact=True).click()
        await expect(fila.get_by_text("7 de diciembre de 2026", exact=True)).to_be_visible()
        await expect(fila.get_by_text("$50.000", exact=True)).to_be_visible()
        await fila.get_by_role("button", name="Confirmar (simulado)", exact=True).click()
        await expect(fila.get_by_text("Por revisar", exact=True)).to_have_count(0)
        await expect(fila.get_by_text("Confirmada en simulación", exact=True)).to_be_visible()
        await expect(fila.get_by_text("Corregida", exact=True)).to_be_visible()
        await expect(page.get_by_role("button", name="Capturar por voz", exact=True)).to_have_count(0)
        await page.get_by_role("button", name="En parte", exact=True).click()
        # Con correcciones, la evaluación exige responder «¿Faltó alguna acción?» y la gravedad (opciones de un toque).
        await expect(page.get_by_role("button", name="Enviar evaluación", exact=True)).to_be_disabled()
        await page.get_by_role("button", name="No faltó nada", exact=True).click()
        await expect(page.get_by_role("button", name="Enviar evaluación", exact=True)).to_be_disabled()
        await page.get_by_role("group", name=re.compile("error grave")).get_by_role("button", name="No", exact=True).click()
        await page.get_by_role("button", name="Enviar evaluación", exact=True).click()
        resumen = page.get_by_role("region", name="Evaluación guardada")
        await expect(resumen.get_by_role("heading", name="Evaluación guardada")).to_be_focused()
        await expect(resumen.get_by_role("button", name="Probar otra orden")).to_be_in_viewport()
        await expect(page.get_by_role("button", name="Enviar evaluación")).to_have_count(0)
        assert await page.evaluate("document.documentElement.scrollWidth") <= 360
        await page.screenshot(path=str(OUT / "remo-cierre.png"))
        await resumen.get_by_role("button", name="Probar otra orden").click()
        await expect(escribir).to_be_empty()
        await page.reload()
        panel = page.locator("details").filter(has_text="Tiempo hasta recibo (servidor)")
        await expect(panel).to_have_count(1)
        await panel.locator("summary").click()
        await expect(panel.get_by_text("Tiempo hasta recibo (servidor)", exact=True)).to_be_visible()
        await expect(panel.get_by_text("Envíos al primer intento registrado", exact=True)).to_be_visible()
        await expect(panel.locator("dt").filter(has_text="Envíos al primer intento registrado").locator("xpath=following-sibling::dd[1]")).to_have_text("1/1")
        await expect(panel.locator("dt").filter(has_text="Revisión confirmada con una activación").locator("xpath=following-sibling::dd[1]")).to_have_text("0/1")
        await page.add_style_tag(content="html { font-size: 200% !important; }")
        assert await page.evaluate("document.documentElement.scrollWidth") <= 360
        await browser.close()
    print("Cierre: revisión, formato local, confirmación, envío sintético y reinicio aprobados.")


asyncio.run(prueba())
