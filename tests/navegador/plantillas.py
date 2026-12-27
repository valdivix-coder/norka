"""3.1: interfaz con REST ficticio; SQL real de 0010 se acredita únicamente en CI aislada."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA,TOKEN,FAMILIA_PLANTILLAS,TOKEN_PLANTILLAS,OTRO_PLANTILLAS
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    resultado={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        for familia,token,varios in [(FAMILIA,TOKEN,False),(FAMILIA_PLANTILLAS,TOKEN_PLANTILLAS,True)]:
            ctx=await browser.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":token,"url":URL,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
            base=f"{URL}/familia/{familia}"
            await page.goto(base)
            await page.get_by_role("link",name="Agregar desde plantillas",exact=True).click()
            await expect(page).to_have_url(base+"/plantillas")
            await expect(page.get_by_role("heading",name="Plantillas",exact=True)).to_be_visible()
            await expect(page.get_by_role("navigation",name="Navegación principal")).not_to_be_visible()
            # «Saltar» no tapa el resplandor de la cabecera al abrir; al bajar tiene fondo, para que la lista no se lea debajo.
            franja=page.get_by_role("main").get_by_role("link",name="Saltar",exact=True)
            async def alfa():
                # Opacidad del fondo de la franja: 0 es transparente y 1 es sólido.
                return await franja.evaluate("n=>{const c=getComputedStyle(n.parentElement).backgroundColor,p=/\\/ ([\\d.]+)\\)$/.exec(c)??/^rgba\\(.*, ([\\d.]+)\\)$/.exec(c);return p?Number(p[1]):1}")
            assert await alfa()==0,await alfa()
            await page.evaluate("window.scrollTo(0,400)");await page.wait_for_timeout(200);assert await alfa()==1,await alfa()
            # Queda pegada a la cabecera ya recogida: entre las dos no se asoma la lista.
            hueco=await franja.evaluate("n=>{const f=n.parentElement.getBoundingClientRect(),c=[...document.querySelectorAll('header *')].find(x=>getComputedStyle(x).position==='absolute'&&getComputedStyle(x).backdropFilter!=='none').getBoundingClientRect();return Math.abs(f.top-c.bottom)}");assert hueco<=1,hueco
            await page.screenshot(path=str(OUT/f"plantillas-{'varios' if varios else 'unico'}-saltar-abajo.png"));await page.evaluate("window.scrollTo(0,0)");await page.wait_for_timeout(200)
            await page.screenshot(path=str(OUT/f"plantillas-{'varios' if varios else 'unico'}-saltar-arriba.png"))
            resultado["controles"].append("«Saltar»: sin rectángulo arriba y con fondo al bajar")
            grupo=page.get_by_role("region",name="El hogar",exact=True)
            fila=grupo.locator('[data-plantilla="hogar.aseo"]')
            boton=fila.get_by_role("button",name="Activar Aseo para El hogar",exact=True)
            await boton.focus();await page.keyboard.press("Enter")
            if varios:
                await expect(fila.get_by_role("group")).to_be_visible()
                await fila.get_by_role("button",name="QA Bea",exact=True).focus();await page.keyboard.press("Enter")
                await expect(fila.get_by_role("status")).to_have_text("Sin titular. Se envió una propuesta a QA Bea.")
                res=await ctx.request.get(f"https://127.0.0.1:3193/rest/v1/propuestas?familia_id=eq.{familia}")
                propuestas=await res.json()
                assert len(propuestas)==1 and propuestas[0]["estado"]=="enviada" and propuestas[0]["para_id"]==OTRO_PLANTILLAS
                resultado["controles"].append("Dos integrantes: otro crea propuesta enviada y deja Sin titular")
            else:
                await expect(fila.get_by_role("status")).to_have_text("Titular: Cuenta de prueba")
                await expect(fila.get_by_role("group")).to_have_count(0)
                resultado["controles"].append("Un integrante: un toque activa sin preguntar titular")
            await expect(boton).to_be_focused()
            for tema in ["oscuro","claro"]:
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                await page.evaluate("window.scrollTo(0,0)")
                await page.screenshot(path=str(OUT/f"plantillas-{'varios' if varios else 'unico'}-360-{tema}.png"),full_page=True)
                resultado["capturas"].append(f"plantillas-{'varios' if varios else 'unico'}-360-{tema}.png")
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                axe=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                resultado["axe"].append({"varios":varios,"tema":tema,"violaciones":axe})
                assert not axe,axe
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
            await boton.click()
            await expect(fila.get_by_role("group")).to_have_count(0)
            await expect(fila.get_by_role("status")).to_have_text("Ya está activa")
            r=await ctx.request.get(f"https://127.0.0.1:3193/rest/v1/responsabilidades?familia_id=eq.{familia}&plantilla=eq.hogar.aseo")
            filas=await r.json();assert len(filas)==1
            if varios:assert filas[0]["titular_id"] is None
            actividades=await (await ctx.request.get(f"https://127.0.0.1:3193/rest/v1/actividad?familia_id=eq.{familia}")).json()
            assert len([a for a in actividades if a["objeto_id"]==filas[0]["id"] and a["en_actividad"]])==1
            await expect(boton).to_be_focused()
            resultado["controles"].append("Duplicado: Ya está activa, una responsabilidad y una actividad")
            await page.evaluate("window.scrollTo(0,document.body.scrollHeight)")
            saltar=page.get_by_role("link",name="Saltar",exact=True)
            await expect(saltar).to_be_in_viewport()
            await saltar.click();await expect(page).to_have_url(base)
            await page.goto(base+"/plantillas")
            await ctx.set_offline(True);await expect(page.get_by_text("Sin conexión. Tu elección sigue aquí; podrás enviarla al volver.",exact=True)).to_be_visible()
            await ctx.set_offline(False)
            resultado["controles"].append("Saltar visible al desplazar; vuelve a Familia; estado sin conexión")
            await page.goto(URL+"/familia/00000000-0000-4000-8000-000000000099/plantillas")
            await expect(page.get_by_role("heading",name="Plantillas",exact=True)).to_have_count(0)
            resultado["controles"].append("Ruta de familia ajena denegada")
            await ctx.close()
        await browser.close()
    (OUT/"plantillas-resultados.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=2))
    print(json.dumps(resultado,ensure_ascii=False,indent=2))
    assert not resultado["errores_js"],resultado["errores_js"]
asyncio.run(main())
