"""3.9: Buscar (§6.17) con REST ficticio. El filtro y el cerrojo de familia se acreditan también en tests/arnes/buscar.test.ts."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA,TOKEN,FAMILIA_AVANCE,TOKEN_AVANCE,EMILIA_AVANCE
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    resultado={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_AVANCE,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA_AVANCE}/buscar")
        campo=page.get_by_role("searchbox")
        await expect(campo).to_be_focused()
        await campo.fill("e")
        await expect(page.locator("[data-grupo]")).to_have_count(0)
        resultado["controles"].append("Se abre con el campo listo; con 1 letra no busca")
        await campo.fill("PÉDIATRA")
        tareas=page.get_by_role("region",name="Tareas (1)")
        await expect(tareas).to_be_visible()
        fila=tareas.get_by_role("button",name="Control con la pediatra",exact=True)
        await expect(fila).to_have_attribute("aria-expanded","false")
        await expect(tareas.get_by_text("Hecha",exact=True)).to_be_hidden()
        await fila.click()
        await expect(fila).to_have_attribute("aria-expanded","true")
        await expect(tareas.get_by_text("Hecha",exact=True)).to_be_visible()
        await expect(tareas.get_by_text("Emilia",exact=True)).to_be_visible()
        resultado["controles"].append("Sin tildes ni mayúsculas; tocar una tarea abre su detalle")
        await campo.fill("comprar")
        grupo=page.get_by_role("region",name="Tareas (7)")
        await expect(grupo.get_by_role("listitem")).to_have_count(5)
        await grupo.get_by_role("button",name="Ver 2 más",exact=True).click()
        await expect(grupo.get_by_role("listitem")).to_have_count(7)
        resultado["controles"].append("Máximo 5 por grupo y «Ver más»")
        await campo.fill("emilia")
        for nombre in ["Tareas","Responsabilidades (1)","Personas a cargo (1)","Fechas clave (1)"]:
            await expect(page.get_by_role("region",name=nombre)).to_be_visible()
        await expect(page.get_by_role("region",name="Fechas clave (1)").get_by_role("link",name="Cumpleaños de Emilia",exact=True)).to_be_visible()
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            nombre=f"buscar-360-{tema}.png"
            await page.screenshot(path=str(OUT/nombre),full_page=True);resultado["capturas"].append(nombre)
            await page.add_script_tag(path=os.environ["NORKA_AXE"])
            axe=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
            resultado["axe"].append({"tema":tema,"violaciones":axe})
            assert not axe,axe
            assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
        await page.get_by_role("region",name="Personas a cargo (1)").get_by_role("link",name="Emilia",exact=True).click()
        await expect(page).to_have_url(f"{URL}/familia/{FAMILIA_AVANCE}/persona?id={EMILIA_AVANCE}")
        resultado["controles"].append("Agrupa tareas, responsabilidades, personas y fechas clave; la persona abre su ficha")
        await page.goto(f"{URL}/familia/{FAMILIA_AVANCE}/buscar")
        recientes=page.get_by_role("region",name="Búsquedas recientes")
        await expect(recientes.get_by_role("listitem")).to_have_count(2)
        await expect(recientes.get_by_role("listitem").first).to_have_text("emilia")
        await recientes.get_by_role("button",name="PÉDIATRA",exact=True).click()
        await expect(page.get_by_role("searchbox")).to_have_value("PÉDIATRA")
        await page.get_by_role("searchbox").fill("")
        await page.get_by_role("button",name="Borrar búsquedas recientes",exact=True).click()
        await expect(page.get_by_role("region",name="Búsquedas recientes")).to_have_count(0)
        resultado["controles"].append("Sin texto muestra las últimas búsquedas (solo en el teléfono) y se pueden borrar")
        await ctx.close()
        # Cerrojo: otra familia no encuentra nada de la familia anterior.
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA}/buscar")
        for q in ["pediatra","emilia","comprar"]:
            await page.get_by_role("searchbox").fill(q)
            await expect(page.get_by_text("No encontramos coincidencias.",exact=True)).to_be_visible()
        await page.goto(f"{URL}/familia/{FAMILIA_AVANCE}/buscar")
        await expect(page.get_by_role("searchbox")).to_have_count(0)
        resultado["controles"].append("Aislamiento: otra familia no ve resultados ni puede abrir el Buscar ajeno")
        await ctx.close();await browser.close()
    assert not resultado["errores_js"],resultado["errores_js"]
    (OUT/"buscar.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=1))
    print("QA buscar:",len(resultado["controles"]),"controles, 0 infracciones axe, 0 errores JS")
asyncio.run(main())
