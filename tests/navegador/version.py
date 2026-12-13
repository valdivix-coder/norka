"""Versión de remo en Perfil: al día, versión nueva con recarga real y sin conexión. Datos sintéticos del REST QA."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA,TOKEN
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
NUEVA="9a214ef0000000000000000000000000000000aa"
async def main():
    OUT.mkdir(parents=True,exist_ok=True);resultado={"casos":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        for ancho,tema in [(390,"oscuro"),(360,"oscuro"),(390,"claro"),(360,"claro")]:
            ctx=await browser.new_context(viewport={"width":ancho,"height":850},is_mobile=True,has_touch=True,ignore_https_errors=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN,"url":URL,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
            perfil=f"{URL}/familia/{FAMILIA}/perfil"
            async def abrir():
                await page.goto(perfil);await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                return page.locator("[data-version]:visible")
            async def auditar(paso):
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                v=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                assert not v,{"ancho":ancho,"tema":tema,"paso":paso,"violaciones":v}
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
            # 1. Al día: la compilación publicada es la misma que la del teléfono.
            caja=await abrir()
            await expect(caja.get_by_role("heading",name="Versión de remo",exact=True)).to_be_visible()
            await expect(caja.get_by_text("Estás al día.",exact=True)).to_be_visible()
            await expect(caja.get_by_text("En tu teléfono: local",exact=True)).to_be_visible()
            await expect(caja.get_by_text("Última publicada: local",exact=True)).to_be_visible()
            await expect(caja.get_by_role("button",name="Actualizar ahora")).to_have_count(0)
            await auditar("al_dia")
            await caja.scroll_into_view_if_needed()
            await page.screenshot(path=str(OUT/f"version-{ancho}-{tema}-al-dia.png"))
            # 2. Versión nueva: avisa y «Actualizar ahora» recarga la página entera (no un refresco suave).
            async def publicar_nueva(ruta):
                await ruta.fulfill(status=200,content_type="application/json",body=json.dumps({"compilacion":NUEVA,"region":"gru1"}))
            await page.route("**/version",publicar_nueva)
            caja=await abrir()
            await expect(caja.get_by_text("Hay una versión nueva. Toca «Actualizar ahora».",exact=True)).to_be_visible()
            await expect(caja.get_by_text("Última publicada: 9a214ef",exact=True)).to_be_visible()
            await auditar("nueva")
            await caja.scroll_into_view_if_needed()
            await page.screenshot(path=str(OUT/f"version-{ancho}-{tema}-nueva.png"))
            await page.evaluate("window.__sinRecargar=1")
            async with page.expect_navigation(wait_until="load"):
                await caja.get_by_role("button",name="Actualizar ahora").click()
            assert await page.evaluate("window.__sinRecargar===undefined"),"Actualizar ahora debe recargar la página entera"
            await page.unroute("**/version")
            # 3. Sin conexión con el servidor de versiones: lo dice y permite reintentar; al volver, queda al día.
            async def caer(ruta):
                await ruta.abort()
            await page.route("**/version",caer)
            caja=await abrir()
            await expect(caja.get_by_text("No se pudo comprobar. Revisa tu conexión.",exact=True)).to_be_visible()
            await expect(caja.get_by_text("Última publicada",exact=False)).to_have_count(0)
            await auditar("sin_comprobar")
            await page.unroute("**/version")
            await caja.get_by_role("button",name="Volver a comprobar").click()
            await expect(caja.get_by_text("Estás al día.",exact=True)).to_be_visible()
            resultado["casos"].append({"ancho":ancho,"tema":tema,"estados":["al_dia","nueva_con_recarga","sin_comprobar_y_reintento"],"axe":0})
            await ctx.close()
        assert not resultado["errores_js"],resultado["errores_js"]
        (OUT/"version.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=2))
        await browser.close();print("VERSION_APROBADA",json.dumps(resultado,ensure_ascii=False))
asyncio.run(main())
