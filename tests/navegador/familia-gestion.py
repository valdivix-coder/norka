"""3.7: edición y recuperación en Familia, REST sintético; seguridad/atomicidad en SQL aislado."""
import asyncio,json,os,ssl,urllib.request
from datetime import timedelta
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_GESTION,PERSONA_GESTION,TOKEN_GESTION,RESP_GESTION,INTEGRANTE_GESTION,HOY_CHILE
OUT=Path(os.environ['NORKA_QA_OUT']);URL=os.environ.get('NORKA_URL','http://127.0.0.1:3191');BASE=f'{URL}/familia/{FAMILIA_GESTION}'
assert URL.startswith(('http://127.0.0.1:','http://localhost:'))
tls=ssl.create_default_context();tls.check_hostname=False;tls.verify_mode=ssl.CERT_NONE
def estado():
    with urllib.request.urlopen('https://127.0.0.1:3193/qa/gestion',context=tls) as r:return json.loads(r.read())
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={'controles':[],'axe':[],'capturas':[],'errores_js':[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'))
        ctx=await browser.new_context(viewport={'width':360,'height':800},ignore_https_errors=True)
        await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN_GESTION,'url':URL,'httpOnly':True}])
        page=await ctx.new_page();page.on('pageerror',lambda e:r['errores_js'].append(str(e)))
        await page.goto(BASE)
        await expect(page.get_by_role('heading',name='Familia',exact=True)).to_be_visible()
        await expect(page.get_by_role('link',name='Avance de El hogar: 0 de 3')).to_be_visible()
        await page.get_by_role('link',name='El hogar',exact=True).click()
        await expect(page.get_by_role('heading',name='El hogar',exact=True)).to_be_visible()
        await expect(page.locator('main + nav')).to_be_visible()
        await page.get_by_role('button',name='Hogar',exact=True).click()
        await page.get_by_role('button',name='Responsabilidad: QA ordenar patio',exact=True).click()
        hoja=page.get_by_role('dialog')
        await expect(hoja).to_be_visible()
        await hoja.get_by_role('button',name='Título: QA ordenar patio',exact=True).click()
        await hoja.get_by_label('Título',exact=True).fill('QA ordenar terraza')
        await hoja.get_by_role('button',name='Guardar',exact=True).click()
        await expect(hoja).to_have_attribute('open','')
        await expect(hoja.get_by_role('button',name='Título: QA ordenar terraza',exact=True)).to_be_visible()
        await hoja.get_by_role('button',name='30 min',exact=True).click()
        await expect(hoja.get_by_role('button',name='30 min',exact=True)).to_have_attribute('aria-pressed','true')
        await hoja.get_by_role('button',name='Recurrencia: Sin repetición',exact=True).click()
        await hoja.get_by_role('button',name='Semanal',exact=True).click()
        await hoja.get_by_role('button',name='lunes',exact=True).click()
        await hoja.get_by_role('button',name='Guardar',exact=True).click()
        await expect(hoja.get_by_role('button',name='Recurrencia: Semanal',exact=True)).to_be_visible()
        s=estado()['responsabilidades'][0];assert s['titulo']=='QA ordenar terraza' and s['minutos_estimados']==30 and s['recurrencia']['dias']==['lunes']
        await hoja.get_by_role('button',name='Pausar',exact=True).click()
        await expect(hoja.get_by_role('button',name='Reanudar',exact=True)).to_be_visible()
        await hoja.get_by_role('button',name='Deshacer',exact=True).click()
        await expect(hoja.get_by_role('button',name='Pausar',exact=True)).to_be_visible()
        await hoja.get_by_role('button',name='Proponer a…',exact=True).click()
        await hoja.get_by_role('button',name='QA Luz',exact=True).click()
        await expect(hoja.get_by_role('status')).to_contain_text('Propuesta preparada')
        assert len(estado()['propuestas'])==0
        await hoja.get_by_role('button',name='Deshacer',exact=True).click()
        assert len(estado()['propuestas'])==0
        await hoja.get_by_role('button',name='Proponer a…',exact=True).click()
        await hoja.get_by_role('button',name='QA Luz',exact=True).click()
        await expect(hoja.get_by_role('status')).to_contain_text('Propuesta enviada',timeout=12000)
        assert estado()['responsabilidades'][0]['titular_id']==INTEGRANTE_GESTION
        assert len(estado()['propuestas'])==1
        # 4.8: si la declinan, no se puede insistir con lo mismo.
        await ctx.request.post(f'https://127.0.0.1:3193/qa/declinar?familia={FAMILIA_GESTION}',data={})
        await hoja.get_by_role('button',name='Proponer a…',exact=True).click()
        await hoja.get_by_role('button',name='QA Luz',exact=True).click()
        await expect(hoja.get_by_role('status')).to_contain_text('Por ahora, QA ordenar terraza sigue como estaba. Puedes volver a proponerlo desde el ',timeout=12000)
        await hoja.get_by_role('status').scroll_into_view_if_needed();await page.screenshot(path=str(OUT/'familia-48-pausa-360.png'))
        assert len(estado()['propuestas'])==1
        r['controles'].append('Anillos por persona/ámbito; edición en hoja sin anidarlas; título, esfuerzo y recurrencia; pausa/Deshacer; propuesta con Deshacer previo y sin reasignación')
        await hoja.get_by_role('button',name='Guardar como plantilla propia',exact=True).click()
        await expect(hoja.get_by_role('status')).to_contain_text('Cambio guardado')
        assert len(estado()['plantillas_familia'])==1
        await hoja.get_by_role('button',name='Cerrar',exact=True).click()
        usar=page.get_by_role('button',name='Usar plantilla: QA ordenar terraza',exact=True)
        await usar.click();await page.get_by_role('button',name='Sin titular',exact=True).click()
        await expect(page.locator('[data-ficha-persona] > [role=status]')).to_contain_text('Cambio guardado')
        assert len(estado()['responsabilidades'])==2
        await usar.click();await page.get_by_role('button',name='Sin titular',exact=True).click()
        await expect(page.locator('[data-ficha-persona] > [role=status]')).to_contain_text('Ya está activa')
        assert len(estado()['responsabilidades'])==2
        r['controles'].append('Plantilla propia: guardar, activar con elección de titular y repetir sin crear una segunda')
        await page.get_by_role('button',name='Tarea: QA llamar al jardín',exact=True).click()
        hoja=page.get_by_role('dialog')
        await hoja.get_by_role('button',name='Plazo:',exact=False).click()
        fecha=(HOY_CHILE+timedelta(days=2)).isoformat()
        await hoja.get_by_label('Plazo',exact=True).fill(fecha)
        await hoja.get_by_role('button',name='Guardar',exact=True).click()
        await expect(hoja.get_by_role('button',name='Plazo: '+fecha,exact=True)).to_be_visible()
        await hoja.get_by_role('button',name='Descartar',exact=True).click()
        await expect(page.get_by_role('dialog')).to_have_count(0)
        assert estado()['tareas'][0]['estado']=='descartada'
        await page.goto(BASE+'/ajustes')
        archivos=page.locator('[data-archivos-familia]')
        await archivos.get_by_role('button',name='Recuperar: QA llamar al jardín',exact=True).click()
        await expect(archivos.get_by_role('status')).to_contain_text('Cambio guardado')
        assert estado()['tareas'][0]['estado']=='pendiente'
        await expect(archivos.get_by_role('button',name='Recuperar: QA llamar al jardín',exact=True)).to_have_count(0)
        await archivos.get_by_role('button',name='Deshacer',exact=True).click()
        await expect(archivos.get_by_role('status')).to_contain_text('Cambio deshecho')
        await expect(archivos.get_by_role('button',name='Recuperar: QA llamar al jardín',exact=True)).to_be_visible()
        assert estado()['tareas'][0]['estado']=='descartada'
        await archivos.get_by_role('button',name='Recuperar: QA llamar al jardín',exact=True).click()
        await expect(archivos.get_by_role('button',name='Recuperar: QA llamar al jardín',exact=True)).to_have_count(0)
        ambitos=page.locator('[data-ambitos-familia]');hogar=ambitos.locator('details').first
        await hogar.locator('summary').click()
        await hogar.get_by_role('button',name='Nombre: Hogar',exact=True).click()
        await hogar.get_by_label('Nombre',exact=True).fill('Casa QA')
        await hogar.get_by_role('button',name='Guardar',exact=True).click()
        await expect(hogar.locator('summary')).to_contain_text('Casa QA')
        await hogar.get_by_role('button',name='Archivar',exact=True).click()
        await expect(ambitos.get_by_role('status')).to_contain_text('Mueve o archiva')
        r['controles'].append('Tarea editable con plazo; descartar/recuperar en Ajustes y deshacer recuperación; ámbito renombrado; no se archiva mientras tiene responsabilidades')
        # La plantilla oficial sigue disponible después del cambio de nombre del ámbito.
        await page.goto(BASE+'/plantillas')
        await expect(page.get_by_text('Hogar',exact=True).first).to_be_visible()
        await page.get_by_role('link',name='Saltar',exact=True).click()
        for ruta,nombre in [(BASE,'familia'),(BASE+f'/persona?id={PERSONA_GESTION}','ficha'),(BASE+'/ajustes','ajustes')]:
            await page.goto(ruta)
            for ancho in [360,390]:
                await page.set_viewport_size({'width':ancho,'height':844})
                for tema in ['oscuro','claro']:
                    await page.evaluate('(t)=>document.documentElement.dataset.tema=t',tema)
                    await page.add_script_tag(path=os.environ['NORKA_AXE'])
                    a=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                    r['axe'].append({'pantalla':nombre,'ancho':ancho,'tema':tema,'violaciones':a});assert not a,a
                    assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'Desborde horizontal'
                    archivo=f'familia-37-{nombre}-{tema}-{ancho}.png';await page.screenshot(path=str(OUT/archivo),full_page=True);r['capturas'].append(archivo)
        await page.goto(BASE+f'/persona?id={PERSONA_GESTION}')
        await page.evaluate('''()=>{for(const n of [12,13,14,16,20,24,32,44])document.documentElement.style.setProperty('--t-'+n,(n*2)+'px');}''')
        assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'Desborde al 200 %'
        r['controles'].append('360/390 px, claro/oscuro, Familia/ficha/Ajustes: axe 0; sin desborde al 200 %')
        assert not r['errores_js'],r['errores_js'];await browser.close()
    (OUT/'familia-gestion.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
asyncio.run(main())
