"""3.8: fichas de pago con REST sintético. Datos bancarios inventados; la atomicidad y el aislamiento reales se prueban en SQL (0018_prueba)."""
import asyncio,json,os,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_PAGOS,TOKEN_PAGOS,PERSONA_PAGOS,INTEGRANTE_PAGOS,OTRO_PAGOS,RESP_SIN_FICHA,FICHA_PAGOS
OUT=Path(os.environ['NORKA_QA_OUT']);URL=os.environ.get('NORKA_URL','http://127.0.0.1:3191');BASE=f'{URL}/familia/{FAMILIA_PAGOS}'
assert URL.startswith(('http://127.0.0.1:','http://localhost:'))
tls=ssl.create_default_context();tls.check_hostname=False;tls.verify_mode=ssl.CERT_NONE
def estado():
    with urllib.request.urlopen('https://127.0.0.1:3193/qa/pagos',context=tls) as r:return json.loads(r.read())
def tarea(s,titulo):return next(t for t in s['tareas'] if t['titulo']==titulo)
AXE="async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))"
async def revisar(page,r,nombre):
    for tema in ['oscuro','claro']:
        await page.evaluate('t=>document.documentElement.dataset.tema=t',tema)
        await page.add_script_tag(path=os.environ['NORKA_AXE'])
        v=await page.evaluate(AXE);r['axe'].append({'pantalla':nombre,'tema':tema,'violaciones':v});assert not v,(nombre,tema,v)
        archivo=f'pagos-{nombre}-{tema}-360.png';await page.screenshot(path=str(OUT/archivo));r['capturas'].append(archivo)
async def volver_a_la_app(page):
    # Simula regresar desde el banco: la pestaña vuelve a estar visible.
    await page.evaluate("()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});document.dispatchEvent(new Event('visibilitychange'))}")
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={'controles':[],'axe':[],'capturas':[],'errores_js':[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'))
        ctx=await browser.new_context(viewport={'width':360,'height':800},ignore_https_errors=True)
        await ctx.grant_permissions(['clipboard-read','clipboard-write'],origin=URL)
        await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN_PAGOS,'url':URL,'httpOnly':True}])
        page=await ctx.new_page();page.on('pageerror',lambda e:r['errores_js'].append(str(e)))
        await page.add_init_script("window.__abiertos=[];window.open=(...a)=>{window.__abiertos.push(a);return null}")
        # Hoy: una tarea con ficha ofrece «Pagar»; una sin ficha sigue con «Hecho».
        await page.goto(f'{BASE}/hoy')
        te_toca=page.get_by_role('region',name='Te toca hoy')
        await expect(te_toca.get_by_role('button',name='Hecho: QA pagar furgón',exact=True)).to_be_visible()
        await te_toca.get_by_role('button',name='Pagar: QA cuota diciembre',exact=True).click()
        hoja=page.get_by_role('dialog')
        await expect(hoja.locator('[data-monto]')).to_have_text('$ 45.000')
        await expect(hoja.get_by_text('11.111.111-1',exact=True)).to_be_visible()
        await expect(hoja.get_by_role('listitem')).to_have_count(1)
        await expect(hoja.get_by_role('listitem')).to_contain_text('$ 45.000')
        await expect(hoja.get_by_role('listitem')).to_contain_text('QA Luz')
        assert estado()['pagos'][0]['monto']==45000
        await revisar(page,r,'ficha')
        await hoja.get_by_role('button',name='Copiar datos de transferencia',exact=True).click()
        await expect(hoja.locator('[data-estado-pago]')).to_have_text('Copiado')
        copiado=await page.evaluate('navigator.clipboard.readText()')
        assert copiado=='Centro de padres QA\n11.111.111-1\nBanco QA\nCuenta corriente\n000-111-222\ncuota@example.invalid',copiado
        await hoja.get_by_role('button',name='Abrir portal',exact=True).click()
        assert await page.evaluate('window.__abiertos')==[['https://example.invalid/portal','_blank','noopener,noreferrer']]
        r['controles'].append('Ficha: monto «$ 45.000», datos en el orden de §6.5 copiados al portapapeles, portal abierto sin referencia de vuelta, historial con quién pagó')
        await volver_a_la_app(page)
        await expect(hoja.get_by_role('group',name='¿Quedó pagado?')).to_be_visible()
        await hoja.get_by_role('button',name='Sí',exact=True).click()
        pagadores=hoja.get_by_role('radiogroup',name='¿Quién lo pagó?').get_by_role('radio')
        await expect(pagadores.first).to_have_text('QA Mar (tú)')
        await expect(pagadores.first).to_have_attribute('aria-checked','true')
        monto=hoja.get_by_label('Monto pagado')
        await expect(monto).to_have_value('45.000')
        await revisar(page,r,'quien')
        await monto.fill('12,5')
        await expect(hoja.get_by_role('button',name='Guardar pago',exact=True)).to_be_disabled()
        await monto.fill('46.500')
        await hoja.get_by_role('radio',name='QA Luz',exact=True).click()
        await hoja.get_by_role('button',name='Guardar pago',exact=True).click()
        await expect(page.locator('[data-aviso-hoy]')).to_contain_text('Pago anotado: QA cuota diciembre')
        await expect(hoja).to_be_hidden()
        s=estado();nuevo=[x for x in s['pagos'] if x['tarea_id']==tarea(s,'QA cuota diciembre')['id']]
        assert tarea(s,'QA cuota diciembre')['estado']=='hecha' and len(nuevo)==1
        assert nuevo[0]['monto']==46500 and nuevo[0]['pagado_por']==OTRO_PAGOS and nuevo[0]['marcado_por']==INTEGRANTE_PAGOS,nuevo
        r['controles'].append('Al volver pregunta «¿Quedó pagado?»; «Sí» abre «¿Quién lo pagó?» con quien marca primero y el monto habitual; decimales rechazados; pago y cierre guardados juntos')
        # Deslizar a la derecha en una tarea con ficha abre la hoja y la fila vuelve a su lugar.
        # Se espera a que la fila pagada termine de salir: así la lista ya no se mueve bajo el dedo.
        await expect(te_toca.get_by_role('listitem').filter(has_text='QA cuota diciembre')).to_have_count(0)
        fila=te_toca.get_by_role('listitem').filter(has_text='QA cuota enero')
        caja=await fila.bounding_box();y=caja['y']+caja['height']/2;x=caja['x']+caja['width']*0.15
        await page.mouse.move(x,y);await page.mouse.down()
        for i in range(1,13):await page.mouse.move(x+caja['width']*0.7*i/12,y);await page.wait_for_timeout(16)
        await page.mouse.up()
        await expect(page.get_by_role('dialog')).to_be_visible()
        await expect(fila).to_be_visible()
        assert tarea(estado(),'QA cuota enero')['estado']=='pendiente'
        await page.keyboard.press('Escape');await expect(page.get_by_role('dialog')).to_be_hidden()
        r['controles'].append('Deslizar a la derecha en una tarea con ficha abre la hoja de pago sin cerrar la tarea')
        # Resolver: «Pagar» en lugar de «Hecho» cuando la tarea tiene ficha.
        await page.goto(f'{BASE}/resolver')
        for _ in range(2):
            titulo=await page.locator('[data-resolver] article h2').inner_text()
            if titulo=='QA pagar furgón':
                await page.get_by_role('button',name='Hecho',exact=True).click()
            else:
                assert titulo=='QA cuota enero',titulo
                await page.get_by_role('button',name='Pagar',exact=True).click()
                hoja=page.get_by_role('dialog')
                await hoja.get_by_role('button',name='Ya está pagado',exact=True).click()
                await hoja.get_by_role('button',name='Guardar pago',exact=True).click()
                await expect(hoja).to_be_hidden()
                await expect(page.locator('[data-resolver] [role=status]')).to_contain_text('Pago anotado')
        await expect(page.get_by_role('heading',name='Todo resuelto por hoy')).to_be_visible(timeout=12000)
        s=estado()
        for _ in range(60):
            if tarea(s,'QA pagar furgón')['estado']=='hecha':break
            await asyncio.sleep(0.1);s=estado()
        enero=tarea(s,'QA cuota enero')
        assert enero['estado']=='hecha' and tarea(s,'QA pagar furgón')['estado']=='hecha'
        assert any(x['tarea_id']==enero['id'] and x['pagado_por']==INTEGRANTE_PAGOS and x['monto']==45000 for x in s['pagos'])
        r['controles'].append('Resolver: «Pagar» abre la misma hoja; las tareas sin ficha siguen con «Hecho»')
        # Gestión: crear y unir una ficha a una responsabilidad, validar RUT y quitarla sin borrarla.
        await page.goto(f'{BASE}/persona?id={PERSONA_PAGOS}')
        await page.get_by_role('button',name='Pagos y finanzas',exact=True).click()
        await page.get_by_role('button',name='Responsabilidad: QA furgón',exact=True).click()
        hoja=page.get_by_role('dialog');ficha=hoja.get_by_role('group',name='Ficha de pago')
        await ficha.get_by_role('button',name='Agregar ficha de pago',exact=True).click()
        await ficha.get_by_label('Nombre de la ficha').fill('Furgón escolar')
        await ficha.get_by_label('RUT',exact=True).fill('11.111.111-2')
        await ficha.get_by_label('Monto habitual').fill('30.000')
        await ficha.get_by_role('button',name='Guardar ficha',exact=True).click()
        await expect(hoja.get_by_role('status')).to_contain_text('Revisa el RUT y su dígito verificador.')
        assert len(estado()['fichas_de_pago'])==1
        await ficha.get_by_label('RUT',exact=True).fill('11.111.111-1')
        await ficha.get_by_role('button',name='Guardar ficha',exact=True).click()
        await expect(ficha.get_by_text('Furgón escolar · $ 30.000',exact=True)).to_be_visible()
        s=estado();nueva=next(f for f in s['fichas_de_pago'] if f['nombre']=='Furgón escolar')
        assert nueva['rut']=='11111111-1' and nueva['monto_habitual']==30000
        assert next(x for x in s['responsabilidades'] if x['id']==RESP_SIN_FICHA)['ficha_de_pago_id']==nueva['id']
        await revisar(page,r,'gestion')
        await ficha.get_by_role('button',name='Quitar ficha de esta responsabilidad',exact=True).click()
        await expect(ficha.get_by_role('button',name='Agregar ficha de pago',exact=True)).to_be_visible()
        s=estado();assert next(x for x in s['responsabilidades'] if x['id']==RESP_SIN_FICHA)['ficha_de_pago_id'] is None and len(s['fichas_de_pago'])==2
        r['controles'].append('Gestión: RUT inválido no se envía; crear y unir en un paso con RUT y monto normalizados; quitar la ficha la conserva')
        # Buscar: por nombre y destinatario; nunca por número de cuenta.
        await page.goto(f'{BASE}/buscar')
        campo=page.get_by_role('searchbox')
        await campo.fill('centro de padres')
        await expect(page.get_by_role('region',name='Fichas de pago (1)')).to_be_visible()
        await campo.fill('000-111')
        await expect(page.locator('[data-grupo]')).to_have_count(0)
        r['controles'].append('Buscar: grupo «Fichas de pago» por nombre y destinatario; el número de cuenta no se indexa')
        assert all(x for x in estado()['llamadas'])
        assert not r['errores_js'],r['errores_js'];await browser.close()
    (OUT/'pagos.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
asyncio.run(main())
