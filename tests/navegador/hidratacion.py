"""S-5: hidratar no mueve desplazamiento ni foco; un solo toque navega. Datos sintéticos del REST QA."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA,TOKEN
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
ENLACE="Agregar desde plantillas"
HIDRATADO="(sel)=>{const e=sel==='a'?[...document.links].find(a=>a.textContent===%r):document.querySelector('main h1');return !!e&&Object.keys(e).some(k=>k.startsWith('__reactFiber$'))}"%ENLACE
async def main():
    OUT.mkdir(parents=True,exist_ok=True);resultado={"casos":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        for ancho in (390,360):
            ctx=await browser.new_context(viewport={"width":ancho,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN,"url":URL,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
            base=f"{URL}/familia/{FAMILIA}"
            # Se retiene solo el JavaScript (no los estilos): se ve el HTML del servidor y todavía no está hidratado.
            liberar=asyncio.Event()
            async def retener(ruta):
                await liberar.wait();await ruta.continue_()
            await page.route("**/_next/static/chunks/*.js",retener)
            await page.goto(base,wait_until="commit")
            enlace=page.get_by_role("link",name=ENLACE,exact=True)
            await expect(enlace).to_be_visible()
            await enlace.scroll_into_view_if_needed();await enlace.focus()
            desplazamiento=await page.evaluate("scrollY")
            assert desplazamiento>0,"El enlace debe quedar fuera de la primera pantalla"
            assert not await page.evaluate(HIDRATADO,"a"),"La prueba exige empezar antes de hidratar"
            liberar.set()
            await page.wait_for_function(HIDRATADO,arg="a")
            await page.wait_for_function(HIDRATADO,arg="h1")
            # Espera a que el navegador quede ocioso: React terminó de hidratar y de correr sus efectos.
            await page.evaluate("()=>new Promise(r=>requestIdleCallback(()=>r()))")
            assert await page.evaluate("scrollY")==desplazamiento,{"ancho":ancho,"antes":desplazamiento,"despues":await page.evaluate("scrollY")}
            assert await page.evaluate("document.activeElement?.textContent")==ENLACE,{"ancho":ancho,"foco":await page.evaluate("document.activeElement?.outerHTML.slice(0,120)")}
            await page.unroute("**/_next/static/chunks/*.js")
            await enlace.click()
            await expect(page).to_have_url(base+"/plantillas")
            await expect(page.get_by_role("heading",name="Plantillas",exact=True)).to_be_focused()
            resultado["casos"].append({"ancho":ancho,"desplazamiento":desplazamiento,"un_toque":True,"foco_tras_navegar":"Plantillas"})
            await ctx.close()
        assert not resultado["errores_js"],resultado["errores_js"]
        (OUT/"hidratacion.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=2))
        await browser.close();print("HIDRATACION_APROBADA",json.dumps(resultado,ensure_ascii=False))
asyncio.run(main())
