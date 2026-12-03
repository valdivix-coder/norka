"""Guía 4.0: entrada y laboratorio real con backend sintético, sin OAuth ni IA."""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright, expect
from servidor_qa import FAMILIA, TOKEN

URL = os.environ["NORKA_URL"]
OUT = Path(os.environ["NORKA_QA_OUT"])

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 360, "height": 800}, is_mobile=True,
                                        reduced_motion="reduce", has_touch=True)
        page = await ctx.new_page()
        errores = []
        page.on("pageerror", lambda e: errores.append(str(e)))
        invitacion = "/invitacion/" + "z" * 43
        await page.goto(URL + "/entrar?siguiente=" + invitacion)
        await expect(page.get_by_role("img", name="remo", exact=True)).to_be_visible()
        await expect(page.get_by_text("Con varios, avanza.", exact=True)).to_be_visible()
        svg = page.locator('[data-pieza="firma-vertical"] [data-dibujo="isotipo"] svg')
        await expect(svg.locator("path").first).to_have_attribute("fill", "#C8F135")
        boton = page.get_by_role("button", name="Continuar con Google")
        await expect(boton).to_be_visible()
        assert (await boton.bounding_box())["height"] >= 52
        assert await page.locator('form[action="/api/entrar/google"] input[name="siguiente"]').get_attribute("value") == invitacion
        await expect(page.get_by_role("button", name="Continuar con Apple")).to_have_count(0)
        await expect(page.get_by_role("button", name="Continuar con Facebook")).to_have_count(0)
        await page.screenshot(path=str(OUT / "remo-entrada.png"))
        await page.goto(URL + "/laboratorio")
        await expect(page).to_have_url(URL + "/entrar")
        await ctx.add_cookies([{"name":"norka_sesion", "value":TOKEN, "url":URL, "httpOnly":True}])
        anchos = {}
        for ruta, nombre in [("/laboratorio", "laboratorio"), (f"/laboratorio/{FAMILIA}", "captura")]:
            await page.goto(URL + ruta)
            await expect(page.get_by_role("img", name="remo", exact=True)).to_be_visible()
            anchos[nombre] = await page.evaluate("document.documentElement.scrollWidth")
            assert anchos[nombre] <= 360
            await page.screenshot(path=str(OUT / f"remo-{nombre}.png"))
        assert not errores, errores
        await browser.close()
    print(json.dumps({"marca": "remo", "controles": 10, "anchos": anchos, "errores_js": errores}, ensure_ascii=False))

asyncio.run(main())
