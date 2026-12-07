"""Confirma, envía y vuelve a probar, usando servidor_qa y el preload cierre-remo.cjs."""
import asyncio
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
        rect = await boton.bounding_box()
        await page.mouse.move(rect["x"] + rect["width"]/2, rect["y"] + rect["height"]/2)
        await page.evaluate("window.denegar = true")
        await page.mouse.down()
        await expect(page.get_by_text("No se pudo terminar el dictado.", exact=False)).to_be_visible()
        await page.mouse.up()
        await expect(escribir).to_have_value("Primera")
        await page.evaluate("window.denegar = false")
        await page.mouse.down()
        await expect(boton).to_have_attribute("data-grabando", "true")
        await expect(escribir).to_have_value("Primera orden provisional")
        await page.mouse.up()
        await expect(escribir).to_have_value("Primera orden de prueba")
        await page.mouse.down()
        await expect(boton).to_have_attribute("data-grabando", "true")
        await page.mouse.move(rect["x"] + rect["width"]/2, rect["y"] - 110)
        await page.mouse.up()
        await expect(escribir).to_have_value("Primera orden de prueba")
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
        await page.get_by_role("button", name="Enviar evaluación", exact=True).click()
        resumen = page.get_by_role("region", name="Evaluación guardada")
        await expect(resumen.get_by_role("heading", name="Evaluación guardada")).to_be_focused()
        await expect(resumen.get_by_role("button", name="Probar otra orden")).to_be_in_viewport()
        await expect(page.get_by_role("button", name="Enviar evaluación")).to_have_count(0)
        assert await page.evaluate("document.documentElement.scrollWidth") <= 360
        await page.screenshot(path=str(OUT / "remo-cierre.png"))
        await resumen.get_by_role("button", name="Probar otra orden").click()
        await expect(escribir).to_be_empty()
        await browser.close()
    print("Cierre: revisión, formato local, confirmación, envío sintético y reinicio aprobados.")


asyncio.run(prueba())
