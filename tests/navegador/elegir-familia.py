"""Cuenta en dos familias: Cuenta las lista, una abre su Hoy, Perfil ofrece cambiar y Cuenta marca la abierta."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIAS_DOS,TOKEN_DOS
OUT=Path(os.environ['NORKA_QA_OUT']);URL=os.environ.get('NORKA_URL','http://127.0.0.1:3191')
assert URL.startswith(('http://127.0.0.1:','http://localhost:'))
(RIOS,N_RIOS),(VALLE,N_VALLE)=FAMILIAS_DOS
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={'casos':[],'errores_js':[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'))
        for ancho in (390,360):
            for tema in ('oscuro','claro'):
                ctx=await browser.new_context(viewport={'width':ancho,'height':800},color_scheme='dark' if tema=='oscuro' else 'light')
                await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN_DOS,'url':URL,'httpOnly':True}])
                page=await ctx.new_page();page.on('pageerror',lambda e:r['errores_js'].append(str(e)))
                async def auditar(paso):
                    await page.add_script_tag(path=os.environ['NORKA_AXE'])
                    v=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                    assert not v,{'ancho':ancho,'tema':tema,'paso':paso,'violaciones':v}
                    assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),'Desbordamiento horizontal'
                # 1. Sin familia recordada: Cuenta ofrece las dos, en orden, ninguna marcada.
                await page.goto(URL+'/cuenta')
                lista=page.locator('[data-familias]:visible')
                await expect(lista.get_by_role('heading',name='Tus familias',exact=True)).to_be_visible()
                enlaces=lista.get_by_role('link')
                await expect(enlaces).to_have_count(2)
                await expect(enlaces.nth(0)).to_have_accessible_name(f'Abrir {N_RIOS}')
                await expect(enlaces.nth(1)).to_have_accessible_name(f'Abrir {N_VALLE}')
                await expect(lista.locator('[aria-current]')).to_have_count(0)
                await expect(page.get_by_role('link',name='Mi familia',exact=True)).to_have_count(0)
                await auditar('cuenta')
                await page.screenshot(path=str(OUT/f'elegir-familia-{ancho}-{tema}.png'))
                # 2. Elegir la segunda abre su Hoy.
                await enlaces.nth(1).click()
                await page.wait_for_url(f'**/familia/{VALLE}/hoy')
                # 3. Perfil ofrece cambiar y vuelve a Cuenta con la abierta marcada.
                await page.goto(f'{URL}/familia/{VALLE}/perfil')
                cambiar=page.get_by_role('link',name='Cambiar de familia',exact=True)
                await expect(cambiar).to_be_visible()
                for _ in range(50):
                    if any(c['name']=='remo-ultima-familia' and c['value']==VALLE for c in await ctx.cookies()):break
                    await page.wait_for_timeout(100)
                else:raise AssertionError('remo no recordó la familia abierta')
                await cambiar.click()
                await page.wait_for_url('**/cuenta')
                await page.wait_for_function("document.getAnimations().every(a=>a.playState!=='running')")
                await expect(page.get_by_role('link',name='Cambiar de familia')).to_have_count(0)
                actual=page.locator('[data-familias]:visible [aria-current="true"]')
                await expect(actual).to_have_count(1)
                await expect(actual).to_have_accessible_name(f'Abrir {N_VALLE}, abierta ahora')
                await expect(actual.get_by_text('Abierta ahora',exact=True)).to_be_visible()
                await auditar('cuenta-marcada')
                await page.screenshot(path=str(OUT/f'elegir-familia-{ancho}-{tema}-marcada.png'))
                r['casos'].append({'ancho':ancho,'tema':tema,'axe':0})
                await ctx.close()
        await browser.close()
    assert not r['errores_js'],r['errores_js']
    print('ELEGIR_FAMILIA_APROBADO',json.dumps(r,ensure_ascii=False))
asyncio.run(main())
