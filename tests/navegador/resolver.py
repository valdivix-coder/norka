"""3.6: controles de UI con REST sintético. El aislamiento real del RPC se prueba en PostgreSQL aislado."""
import asyncio,json,os,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_RESOLVER,TOKEN_RESOLVER,INTEGRANTE_RESOLVER
OUT=Path(os.environ['NORKA_QA_OUT']);URL=os.environ.get('NORKA_URL','http://127.0.0.1:3191')
assert URL.startswith(('http://127.0.0.1:','http://localhost:'))
ctxssl=ssl.create_default_context();ctxssl.check_hostname=False;ctxssl.verify_mode=ssl.CERT_NONE
def estado():
    with urllib.request.urlopen('https://127.0.0.1:3193/qa/resolver',context=ctxssl) as r:return json.loads(r.read())
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={'controles':[],'axe':[],'errores_js':[],'capturas':[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'))
        ctx=await browser.new_context(viewport={'width':360,'height':800},ignore_https_errors=True)
        await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN_RESOLVER,'url':URL,'httpOnly':True}])
        page=await ctx.new_page();page.on('pageerror',lambda e:r['errores_js'].append(str(e)))
        await page.goto(f'{URL}/familia/{FAMILIA_RESOLVER}/resolver')
        await expect(page.get_by_role('heading',name='QA llamar al jardín')).to_be_visible()
        await expect(page.locator('main + nav')).to_be_hidden()
        await expect(page.get_by_role('link',name='Llamar',exact=True)).to_have_attribute('href','tel:+56911111111')
        await expect(page.get_by_role('link',name='Abrir enlace')).to_have_attribute('href','https://example.invalid/qa')
        for tema in ['oscuro','claro']:
            await page.evaluate('(t)=>document.documentElement.dataset.tema=t',tema)
            await page.add_script_tag(path=os.environ['NORKA_AXE'])
            violaciones=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
            r['axe'].append({'pantalla':'resolver','tema':tema,'violaciones':violaciones});assert not violaciones,violaciones
            archivo=f'resolver-36-{tema}-360.png';await page.screenshot(path=str(OUT/archivo),full_page=True);r['capturas'].append(archivo)
        # Alternativas táctiles con los mismos umbrales que el núcleo: retorno, izquierda y arriba.
        tarjeta=page.locator('[data-resolver] article')
        async def arrastrar(dx,dy):
            caja=await tarjeta.bounding_box();x=caja['x']+caja['width']/2;y=caja['y']+caja['height']/2
            await page.mouse.move(x,y);await page.mouse.down()
            for paso in range(1,16):
                await page.mouse.move(x+dx*paso/15,y+dy*paso/15);await page.wait_for_timeout(25)
            await page.mouse.up()
        await arrastrar(30,0)
        await expect(page.get_by_role('heading',name='QA llamar al jardín')).to_be_visible()
        # Cambio de dirección después de fijar el eje horizontal: no debe abrir Proponer.
        caja=await tarjeta.bounding_box();x=caja['x']+caja['width']/2;y=caja['y']+caja['height']/2
        await page.mouse.move(x,y);await page.mouse.down()
        await page.mouse.move(x+20,y);await page.wait_for_timeout(100)
        for paso in range(1,11):
            await page.mouse.move(x+20,y-140*paso/10);await page.wait_for_timeout(30)
        await page.mouse.up()
        await expect(page.get_by_role('heading',name='QA llamar al jardín')).to_be_visible()
        await expect(page.get_by_role('button',name='QA Luz',exact=True)).to_have_count(0)
        await arrastrar(-135,0)
        await expect(page.get_by_role('button',name='En 3 días',exact=True)).to_be_visible()
        await page.get_by_role('button',name='Cancelar',exact=True).click()
        await arrastrar(0,-130)
        await expect(page.get_by_role('button',name='QA Luz',exact=True)).to_be_visible()
        await page.get_by_role('button',name='Cancelar',exact=True).click()
        r['controles'].append('Gestos reales con puntero: debajo del umbral vuelve, eje bloqueado aunque cambie la dirección, izquierda Posponer, arriba Proponer; axe 0 en Resolver claro/oscuro')
        await page.get_by_role('button',name='Hecho',exact=True).click()
        await expect(page.get_by_role('heading',name='QA ordenar la mesa')).to_be_visible()
        await page.get_by_role('button',name='Deshacer',exact=True).click()
        await expect(page.get_by_role('heading',name='QA llamar al jardín')).to_be_visible()
        assert estado()['tareas'][0]['estado']=='pendiente'
        r['controles'].append('Cola por plazo, cabecera oculta, teléfono/enlace seguros, Hecho inmediato y Deshacer sin envío')
        await page.get_by_role('button',name='Hecho',exact=True).click()
        await page.get_by_role('button',name='Posponer',exact=True).click()
        await page.get_by_role('button',name='En 3 días',exact=True).click()
        await expect(page.get_by_role('heading',name='QA preparar materiales')).to_be_visible()
        await page.get_by_role('button',name='Proponer a…',exact=True).click()
        await page.get_by_role('button',name='QA Luz',exact=True).click()
        await expect(page.get_by_role('heading',name='Terminaste esta revisión')).to_be_visible()
        await expect(page.locator('[data-resolver]').get_by_role('status')).to_contain_text('Propuesta enviada',timeout=12000)
        s=estado();assert s['tareas'][0]['estado']=='hecha' and s['tareas'][1]['estado']=='pospuesta'
        assert len(s['propuestas'])==1 and s['tareas'][2]['ejecutor_id']==INTEGRANTE_RESOLVER
        # 4.8: si la declinan, proponer lo mismo no se envía; la tarea vuelve a la cola y se dice desde cuándo se puede.
        await ctx.request.post(f'https://127.0.0.1:3193/qa/declinar?familia={FAMILIA_RESOLVER}',data={});await page.reload()
        await expect(page.get_by_role('heading',name='QA preparar materiales')).to_be_visible()
        await page.get_by_role('button',name='Proponer a…',exact=True).click();await page.get_by_role('button',name='QA Luz',exact=True).click()
        await expect(page.locator('[data-resolver]').get_by_role('status')).to_contain_text('Por ahora, QA preparar materiales sigue como estaba.',timeout=12000)
        await expect(page.get_by_role('heading',name='QA preparar materiales')).to_be_visible();assert len(estado()['propuestas'])==1
        await page.screenshot(path=str(OUT/'resolver-48-pausa-360.png'),full_page=True)
        r['controles'].append('Acciones consecutivas sin espera forzada de 5 s; Posponer y Proponer guardados sin asignar a otra persona')
        assert not r['errores_js'],r['errores_js'];await browser.close()
    (OUT/'resolver.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
asyncio.run(main())
