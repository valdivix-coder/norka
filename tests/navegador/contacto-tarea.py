"""A5-7: el mensaje de WhatsApp desde una tarea. Solo se lee el enlace; nunca se abre."""
import asyncio,os
from datetime import date
from urllib.parse import parse_qs,urlsplit
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_RESOLVER,TOKEN_RESOLVER
MESES="enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
async def main():
    url=os.environ.get("NORKA_URL","http://127.0.0.1:3191");base=f"{url}/familia/{FAMILIA_RESOLVER}";errores=[]
    async with async_playwright() as p:
        navegador=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await navegador.new_context(viewport={"width":360,"height":844},ignore_https_errors=True)
        externas=[];ctx.on("request",lambda r:externas.append(r.url) if "wa.me" in r.url else None)
        t=await (await ctx.request.post("https://127.0.0.1:3193/qa/contacto-tarea",data={})).json()
        f=date.fromisoformat(t["fecha"]);plazo=f"{f.day} de {MESES[f.month-1]}"
        esperados={"56922222222":f"Hola, te escribo por “{t['titulo']}” ({plazo}).","56933333333":f"Hola {t['otra']}, te escribo por “{t['titulo']}” ({plazo})."}
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_RESOLVER,"url":url,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:errores.append(str(e)))
        async def comprobar(zona):
            enlaces=zona.get_by_role("link",name="WhatsApp",exact=True)
            await expect(enlaces).to_have_count(2)
            leidos={}
            for i in range(2):
                u=urlsplit(await enlaces.nth(i).get_attribute("href"));assert u.netloc=="wa.me",u
                leidos[u.path[1:]]=parse_qs(u.query)["text"][0]
            assert leidos==esperados,leidos
        # Modo Resolver: la tarea atrasada va primero y su tarjeta muestra la misma fecha legible.
        await page.goto(base+"/resolver")
        # Por rol: mientras la página llega por partes, React conserva un instante otra copia oculta de la tarjeta.
        tarjeta=page.locator("[data-resolver]").get_by_role("article")
        await expect(tarjeta).to_have_count(1)
        await expect(tarjeta.get_by_role("heading",name=t["titulo"],exact=True)).to_be_visible()
        await expect(tarjeta).to_contain_text(plazo);assert t["fecha"] not in await tarjeta.inner_text()
        await comprobar(page)
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema);await page.add_script_tag(path=os.environ["NORKA_AXE"])
            v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)");assert not v,v
        # Detalle de la tarea en Hoy.
        await page.goto(base+"/hoy")
        await page.get_by_role("button",name=t["titulo"],exact=False).first.click()
        await comprobar(page.get_by_role("dialog"))
        assert not errores and not externas,(errores,externas)
        await navegador.close();print("CONTACTO_TAREA_APROBADO")
asyncio.run(main())
