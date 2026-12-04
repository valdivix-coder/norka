"""QA de /cuenta con servidor_qa. Para la variante sin acceso, arrancar sin LABORATORIO_INVITADOS y usar NORKA_QA_INVITADA=0."""
import asyncio
import os
from pathlib import Path
from playwright.async_api import async_playwright, expect
from servidor_qa import FAMILIA, TOKEN

URL = os.environ["NORKA_URL"]
INVITADA = os.environ.get("NORKA_QA_INVITADA", "1") == "1"
OUT = Path(os.environ["NORKA_QA_OUT"])


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 360, "height": 640}, is_mobile=True, has_touch=True)
        await ctx.add_cookies([{"name": "norka_sesion", "value": TOKEN, "url": URL, "httpOnly": True}])
        page = await ctx.new_page()
        await page.goto(URL + "/cuenta")
        familia = page.locator(f'a[href="/familia/{FAMILIA}/hoy"]')
        await expect(familia).to_be_visible()
        await expect(page.get_by_role("dialog")).to_have_count(0)
        hoja = page.get_by_role("region", name="Ayúdanos a entrenar la IA de remo")
        if INVITADA:
            enlace = hoja.get_by_role("link", name="Ir al laboratorio")
            await expect(hoja.get_by_role("listitem")).to_have_count(3)
            assert (await enlace.bounding_box())["y"] < (await familia.bounding_box())["y"]
            await expect(enlace).to_be_in_viewport()
            await expect(hoja.get_by_text("Es una simulación: no crea tareas reales.")).to_be_visible()
            for tema in ["oscuro", "claro"]:
                await page.evaluate("(tema) => document.documentElement.dataset.tema = tema", tema)
                await expect(enlace).to_have_css("background-color", "rgb(200, 241, 53)")
                assert (await enlace.bounding_box())["height"] >= 44
                assert await page.evaluate("document.documentElement.scrollWidth") <= 360
                await page.screenshot(path=str(OUT / f"remo-invitacion-{tema}.png"), full_page=True)
            await enlace.click()
            await expect(page).to_have_url(URL + "/laboratorio")
        else:
            await expect(hoja).to_have_count(0)
            await expect(page.get_by_role("link", name="Ir al laboratorio")).to_have_count(0)
            await familia.click()
            await expect(page).to_have_url(URL + f"/familia/{FAMILIA}/hoy")
        await browser.close()
    print(f"Invitación en /cuenta, cuenta invitada={INVITADA}: aprobado.")


asyncio.run(main())
