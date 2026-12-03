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
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 360, "height": 640}, is_mobile=True, has_touch=True)
        await ctx.add_cookies([{"name": "norka_sesion", "value": TOKEN, "url": URL, "httpOnly": True}])
        page = await ctx.new_page()
        await page.goto(URL + "/laboratorio/" + FAMILIA)
        escribir = page.get_by_role("textbox", name="Escribe una orden inventada")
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
