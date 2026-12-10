"""3.3: lista de recordatorios en Hoy con REST ficticio; el SQL real de 0013 se acredita en la CI aislada."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA,TOKEN,FAMILIA_RECORDATORIOS,TOKEN_RECORDATORIOS
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    resultado={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        # Familia sin recordatorios: Hoy queda igual que antes, sin sección nueva.
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA}/hoy")
        await expect(page.get_by_role("heading",name="Te toca hoy",exact=True)).to_be_visible()
        await expect(page.get_by_role("heading",name="Tus recordatorios",exact=True)).to_have_count(0)
        resultado["controles"].append("Sin recordatorios: Hoy no cambia")
        await ctx.close()
        # Familia con dos recordatorios: se listan en orden, con aviso y plazo en hora de Chile.
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_RECORDATORIOS,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA_RECORDATORIOS}/hoy")
        seccion=page.get_by_role("region",name="Tus recordatorios",exact=True)
        await expect(seccion).to_be_visible()
        items=seccion.get_by_role("listitem")
        await expect(items).to_have_count(2)
        await expect(items.nth(0)).to_contain_text("Pagar la cuenta de la luz")
        await expect(items.nth(0)).to_contain_text("Pago")
        await expect(items.nth(0)).to_contain_text("17 de diciembre")
        await expect(items.nth(0)).to_contain_text("09:00")
        await expect(items.nth(0)).to_contain_text("Plazo:")
        await expect(items.nth(0)).to_contain_text("20 de diciembre")
        await expect(items.nth(1)).to_contain_text("Lavar la loza")
        await expect(items.nth(1)).to_contain_text("17:30")
        await expect(items.nth(1)).to_contain_text("18 de diciembre, 18:30")
        resultado["controles"].append("Dos recordatorios: título, aviso 09:00 y 17:30 (Chile), plazo con y sin hora")
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await page.evaluate("window.scrollTo(0,0)")
            nombre=f"recordatorios-hoy-360-{tema}.png"
            await page.screenshot(path=str(OUT/nombre),full_page=True);resultado["capturas"].append(nombre)
            await page.add_script_tag(path=os.environ["NORKA_AXE"])
            axe=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
            resultado["axe"].append({"tema":tema,"violaciones":axe})
            assert not axe,axe
            assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
        await ctx.close();await browser.close()
    assert not resultado["errores_js"],resultado["errores_js"]
    (OUT/"recordatorios.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=1))
    print("QA recordatorios:",len(resultado["controles"]),"controles, 0 infracciones axe, 0 errores JS")
asyncio.run(main())
