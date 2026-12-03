"""Instalación: comprueba metadatos y recursos reales emitidos por Next.js."""
import asyncio
import json
import os
import struct
from urllib.parse import urljoin

from playwright.async_api import async_playwright, expect

URL = os.environ["NORKA_URL"] + "/"


async def tamanos(request, href, lado):
    respuesta = await request.get(urljoin(URL, href))
    assert respuesta.ok and respuesta.headers["content-type"].startswith("image/png")
    png = await respuesta.body()
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack(">II", png[16:24]) == (lado, lado)


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(**p.devices["Pixel 7"])
        page = await context.new_page()
        await page.goto(URL)
        await expect(page).to_have_title("Remo")
        await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).to_have_attribute("content", "Remo")
        apple = await page.locator('link[rel="apple-touch-icon"]').get_attribute("href")
        await tamanos(context.request, apple, 180)
        url_manifest = await page.locator('link[rel="manifest"]').get_attribute("href")
        response = await context.request.get(urljoin(URL, url_manifest))
        assert response.ok and "json" in response.headers["content-type"]
        datos = await response.json()
        assert datos["name"] == datos["short_name"] == "Remo"
        assert datos["scope"] == datos["id"] == datos["start_url"] == "/"
        assert datos["display"] == "standalone"
        formatos = set()
        for icono in datos["icons"]:
            lado = int(icono["sizes"].split("x")[0])
            await tamanos(context.request, icono["src"], lado)
            formatos.add((lado, icono["purpose"]))
        assert formatos == {(192, "any"), (512, "any"), (512, "maskable")}
        cdp = await context.new_cdp_session(page)
        manifest = await cdp.send("Page.getAppManifest")
        assert not [x for x in manifest["errors"] if x.get("critical", False)], manifest["errors"]
        instalacion = await cdp.send("Page.getInstallabilityErrors")
        assert not instalacion["installabilityErrors"], instalacion
        print(json.dumps({"nombre": datos["name"], "apple": 180, "formatos_android": sorted(formatos),
                          "errores_instalacion_chromium": instalacion["installabilityErrors"]}))
        await browser.close()


asyncio.run(main())
