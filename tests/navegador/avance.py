"""3.4: anillo de avance semanal en Hoy con REST ficticio. El cálculo se acredita en tests/arnes/avance.test.ts."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA,TOKEN,FAMILIA_AVANCE,TOKEN_AVANCE,HOY_CHILE,LUNES,EMILIA_AVANCE
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
# Cuentan 4 de 7: lunes hecha; lunes pendiente (vencida salvo que hoy sea lunes); domingo ×2 pendientes.
VENCIDAS=0 if HOY_CHILE==LUNES else 1
PROXIMAS=3-VENCIDAS
async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    resultado={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        # Familia sin tareas con plazo: el anillo sigue diciendo «Sin plazos esta semana» y no aparecen anillos por persona.
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA}/hoy")
        await expect(page.get_by_role("img",name="Sin plazos esta semana")).to_be_visible()
        await expect(page.get_by_role("region",name="Avance por persona a cargo")).to_have_count(0)
        await expect(page.locator("#avance-detalle")).to_have_count(0)
        resultado["controles"].append("Sin plazos: anillo vacío, sin anillos por persona ni detalle")
        await ctx.close()
        ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_AVANCE,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA_AVANCE}/hoy")
        semana=page.get_by_role("region",name="Esta semana",exact=True)
        await expect(semana.get_by_role("link",name="Avance de la familia: 1 de 4")).to_be_visible()
        for nombre,valor in [("Al día",1),("Próximas",PROXIMAS),("Vencidas",VENCIDAS)]:
            await expect(semana.locator("dl > div",has_text=nombre).locator("dd")).to_have_text(str(valor))
        resultado["controles"].append(f"Familia: 1 de 4, Al día 1, Próximas {PROXIMAS}, Vencidas {VENCIDAS} (descartada, por revisar y fuera de semana excluidas)")
        personas=page.get_by_role("region",name="Avance por persona a cargo")
        await expect(personas.get_by_role("link",name="Avance de Emilia: 1 de 3")).to_have_attribute("href",f"#avance-{EMILIA_AVANCE}")
        await expect(personas.get_by_role("link",name="Avance de El hogar: Sin plazos esta semana")).to_have_attribute("href",f"/familia/{FAMILIA_AVANCE}/persona?id=00000000-0000-4000-8000-000000000044")
        resultado["controles"].append("Personas a cargo: Emilia 1 de 3 enlaza a su lista; El hogar sin plazos enlaza a su ficha")
        detalle=page.locator("#avance-detalle")
        await expect(detalle.get_by_role("listitem")).to_have_count(4)
        await expect(detalle.locator(f"#avance-{EMILIA_AVANCE}").get_by_role("listitem")).to_have_count(3)
        await expect(detalle.get_by_role("heading",name="Sin persona a cargo")).to_be_visible()
        for fuera in ["Tarea descartada","Captura sin confirmar","Fuera de la semana"]:
            await expect(page.get_by_text(fuera)).to_have_count(0)
        # Con la página ya cargada. Antes de eso el toque también lleva a la lista, pero Next.js reescribe la dirección al terminar de cargar y le quita la marca.
        await page.wait_for_load_state("networkidle")
        await semana.get_by_role("link",name="Avance de la familia: 1 de 4").click()
        await expect(page).to_have_url(f"{URL}/familia/{FAMILIA_AVANCE}/hoy#avance-detalle")
        await expect(page.get_by_role("heading",name="Lo que cuenta esta semana")).to_be_in_viewport()
        resultado["controles"].append("Tocar el anillo lleva a la lista exacta de 4 tareas (3 de Emilia, 1 sin persona)")
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await page.evaluate("window.scrollTo(0,0)")
            nombre=f"avance-hoy-360-{tema}.png"
            await page.screenshot(path=str(OUT/nombre),full_page=True);resultado["capturas"].append(nombre)
            await page.add_script_tag(path=os.environ["NORKA_AXE"])
            axe=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
            resultado["axe"].append({"tema":tema,"violaciones":axe})
            assert not axe,axe
            assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
        await ctx.close();await browser.close()
    assert not resultado["errores_js"],resultado["errores_js"]
    (OUT/"avance.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=1))
    print("QA avance:",len(resultado["controles"]),"controles, 0 infracciones axe, 0 errores JS")
asyncio.run(main())
