"""Guía 4.0: entrada y laboratorio real con backend sintético, sin Google, Supabase ni IA reales."""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright, expect
from servidor_qa import FAMILIA

URL = os.environ["NORKA_URL"]
OUT = Path(os.environ["NORKA_QA_OUT"])

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 360, "height": 640}, is_mobile=True,
                                        reduced_motion="reduce", has_touch=True, ignore_https_errors=True)
        page = await ctx.new_page()
        errores = []
        page.on("pageerror", lambda e: errores.append(str(e)))
        await page.goto(URL + "/")
        await expect(page.get_by_role("heading", name="Te damos la bienvenida")).to_be_visible()
        await expect(page.get_by_text("avanzamos mejor.", exact=True)).to_be_visible()
        acceso = page.get_by_role("button", name="Continuar con Google", exact=True)
        await expect(acceso).to_be_in_viewport(ratio=1)
        assert (await acceso.bounding_box())["height"] >= 52
        assert await page.evaluate("document.documentElement.scrollWidth") <= 360
        await expect(page.get_by_role("link", name="Ir al laboratorio")).to_have_count(0)
        await page.screenshot(path=str(OUT / "remo-bienvenida.png"))
        axe = os.environ.get("NORKA_AXE")
        async def sin_contraste_fallido():
            if axe:
                await page.add_script_tag(path=axe)
                assert await page.evaluate("async () => (await axe.run({runOnly:['color-contrast']})).violations.map(v=>v.id)") == []
        await sin_contraste_fallido()
        await page.evaluate("document.documentElement.dataset.tema='claro'")
        await sin_contraste_fallido()
        await page.screenshot(path=str(OUT / "remo-bienvenida-claro.png"))
        await page.goto(URL + "/entrar")
        await expect(page.get_by_role("heading", name="Te damos la bienvenida")).to_be_visible()
        await expect(page.locator('[data-mar]')).to_be_visible()
        await expect(page.get_by_role("button", name="Continuar con Google")).to_be_in_viewport(ratio=1)
        await sin_contraste_fallido()
        invitacion = "/invitacion/" + "z" * 43
        await page.goto(URL + "/entrar?siguiente=" + invitacion)
        await expect(page.get_by_role("img", name="remo", exact=True)).to_be_visible()
        await expect(page.get_by_text("avanzamos mejor.", exact=True)).to_be_visible()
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
        # Un retorno incompleto sigue en el mismo sitio con marca nueva.
        await page.goto(URL + "/api/entrar/retorno")
        await expect(page).to_have_url(URL + "/entrar?error=incompleto")
        await expect(page.get_by_role("main").get_by_role("alert")).to_be_visible()
        await expect(page.get_by_role("img", name="remo", exact=True)).to_be_visible()

        # Arranca por el botón real: el navegador usa el callback y la cookie PKCE
        # de la app. Solo se sustituye al proveedor externo por un retorno sintético.
        autorizaciones = []
        page.on("request", lambda r: autorizaciones.append(r.method)
                if r.url.startswith("https://127.0.0.1:3193/auth/v1/authorize?") else None)
        await page.goto(URL + "/")
        await boton.click()
        await expect(page).to_have_url(URL + "/cuenta")
        assert autorizaciones == ["GET"]
        await expect(page.get_by_role("img", name="remo", exact=True)).to_be_visible()
        await expect(boton).to_have_count(0)
        await page.goto(URL + "/")
        await expect(page).to_have_url(URL + "/cuenta")
        await page.goto(URL + "/entrar")
        await expect(page).to_have_url(URL + "/cuenta")
        await page.locator(f'a[href="/familia/{FAMILIA}/hoy"]').click()
        await expect(page).to_have_url(URL + f"/familia/{FAMILIA}/hoy")
        hoy = page.get_by_role("heading", name="Hoy", exact=True)
        await expect(hoy).to_be_visible()
        await expect(hoy).to_have_css("outline-style", "none")
        await expect(page.locator('[data-ilustracion="calma"]')).to_be_visible()
        await expect(page.get_by_role("button", name="Capturar algo")).to_be_visible()
        await page.screenshot(path=str(OUT / "remo-hoy.png"))
        anchos = {}
        for ruta, nombre in [("/laboratorio", "laboratorio"), (f"/laboratorio/{FAMILIA}", "captura")]:
            await page.goto(URL + ruta)
            await expect(page.get_by_role("img", name="remo", exact=True)).to_be_visible()
            await expect(page.get_by_text("No escribas nombres reales de personas que no estén en la familia.", exact=True)).to_have_count(0)
            anchos[nombre] = await page.evaluate("document.documentElement.scrollWidth")
            assert anchos[nombre] <= 360
            await page.screenshot(path=str(OUT / f"remo-{nombre}.png"))
        assert not errores, errores
        await browser.close()
    print(json.dumps({"marca": "remo", "retornos_sinteticos": len(autorizaciones), "anchos": anchos, "errores_js": errores}, ensure_ascii=False))

asyncio.run(main())
