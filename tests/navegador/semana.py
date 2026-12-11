"""3.11: siete días, UI real + REST sintético local. Sin IA ni servicios externos."""
import asyncio,json,os
from datetime import datetime,timedelta,timezone
from pathlib import Path
from playwright.async_api import async_playwright,expect
from semana_qa import FAMILIA,TOKEN,HOGAR,SOL,YO,OTRO,DIARIA,PAGO,POSPONER,PROPONER
URL=os.environ.get('NORKA_URL','http://127.0.0.1:3191');BASE=f'{URL}/familia/{FAMILIA}'
assert URL=='http://127.0.0.1:3191','Solo QA local'
OUT=Path(os.environ['NORKA_QA_OUT'])

async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={'dias':[],'errores_js':[],'axe':[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'))
        ctx=await b.new_context(viewport={'width':360,'height':844},ignore_https_errors=True)
        await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN,'url':URL,'httpOnly':True}])
        page=await ctx.new_page();page.on('pageerror',lambda e:r['errores_js'].append(str(e)))
        async def control(**datos):
            q=await ctx.request.post('https://127.0.0.1:3193/qa/semana',data=datos);assert q.ok,await q.text();return await q.json()
        async def estado():return await (await ctx.request.get('https://127.0.0.1:3193/qa/semana')).json()
        async def esperar(condicion):
            for _ in range(150):
                s=await estado()
                if condicion(s):return s
                await asyncio.sleep(.1)
            raise AssertionError(json.dumps(s,ensure_ascii=False))
        await control(iniciar=True,ahora='2026-12-14T09:00:00+00:00',dia='2026-12-14')
        for n in range(7):
            dia=(datetime(2026,12,14,tzinfo=timezone.utc)+timedelta(days=n)).date().isoformat()
            # El reloj civil de Chile cambia a las 03:00 UTC, no a medianoche UTC.
            previo=(datetime.fromisoformat(dia)-timedelta(days=1)).date().isoformat()
            assert (await control(ahora=dia+'T02:59:59+00:00'))['hoy']==previo
            await page.clock.set_fixed_time(datetime.fromisoformat(dia+'T02:59:59+00:00'))
            await page.goto(BASE+'/hoy')
            await expect(page.get_by_role('region',name='Te toca hoy',exact=True).get_by_role('button',name='Hecho: QA preparar mochila',exact=True)).to_have_count(0)
            assert (await control(ahora=dia+'T03:00:00+00:00'))['hoy']==dia
            s=await control(ahora=dia+'T09:00:00+00:00',dia=dia)
            assert (await control(dia=dia))['creadas']==0
            await page.clock.set_fixed_time(datetime.fromisoformat(dia+'T09:00:00+00:00'))
            assert await page.evaluate("new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())")==dia
            assert len(s['integrantes'])==3 and len(s['personas_a_cargo'])==2
            # Crear desde la ficha de El hogar; el id y los valores los genera la UI.
            await page.goto(BASE+f'/persona?id={HOGAR}')
            await page.get_by_role('button',name='Hogar',exact=True).click()
            await page.get_by_role('button',name='Agregar tarea',exact=True).click()
            await page.get_by_label('Título',exact=True).fill('QA creada '+dia)
            await page.get_by_label('Plazo',exact=True).fill(dia)
            await page.get_by_role('button',name='Guardar',exact=True).click()
            await expect(page.locator('[data-ficha-persona] > [role=status]')).to_contain_text('Cambio guardado')
            await page.goto(BASE+'/hoy')
            hoy=page.get_by_role('region',name='Te toca hoy',exact=True)
            await hoy.get_by_role('button',name='Hecho: QA creada '+dia,exact=True).click()
            await hoy.get_by_role('button',name='Hecho: QA preparar mochila',exact=True).click()
            await esperar(lambda s:all(t['estado']=='hecha' for t in s['tareas'] if t['titulo']=='QA creada '+dia or (t.get('responsabilidad_id')==DIARIA and t.get('ocurrencia')==dia)))
            if n==0:
                await page.goto(BASE+'/resolver')
                await expect(page.get_by_role('heading',name='QA posponer',exact=True)).to_be_visible()
                await page.get_by_role('button',name='Posponer',exact=True).click()
                await page.get_by_label('Nueva fecha',exact=True).fill('2026-12-16')
                await page.get_by_role('button',name='Usar esta fecha',exact=True).click()
                await esperar(lambda s:next(t for t in s['tareas'] if t['id']==POSPONER)['plazo_fecha']=='2026-12-16')
            if n==1:
                await page.goto(BASE+'/hoy');await page.get_by_role('button',name='Pagar: QA pagar cuota',exact=True).click()
                hoja=page.get_by_role('dialog');await hoja.get_by_role('button',name='Ya está pagado',exact=True).click()
                await hoja.get_by_role('radio',name='QA Luz',exact=True).click()
                await hoja.get_by_role('button',name='Guardar pago',exact=True).click()
                s=await esperar(lambda s:len(s['pagos'])==1)
                assert s['pagos'][0]['monto']==45000 and s['pagos'][0]['pagado_por']==OTRO and s['pagos'][0]['fecha']==dia
                assert next(t for t in s['tareas'] if t['id']==PAGO)['estado']=='hecha'
            if n==2:
                await page.goto(BASE+'/hoy');await page.get_by_role('button',name='Hecho: QA posponer',exact=True).click()
                await esperar(lambda s:next(t for t in s['tareas'] if t['id']==POSPONER)['estado']=='hecha')
            if n==3:
                await page.goto(BASE+f'/persona?id={SOL}');await page.get_by_role('button',name='Hogar',exact=True).click()
                await page.get_by_role('button',name='Tarea: QA proponer',exact=True).click();hoja=page.get_by_role('dialog')
                await hoja.get_by_role('button',name='Proponer a…',exact=True).click();await hoja.get_by_role('button',name='QA Luz',exact=True).click()
                await expect(hoja.get_by_role('status')).to_contain_text('Propuesta enviada',timeout=15000)
                await expect(hoja.get_by_role('link',name='Llamar',exact=True)).to_have_attribute('href','tel:+56912345678')
                await expect(hoja.get_by_role('link',name='WhatsApp',exact=True)).to_have_attribute('href','https://wa.me/56912345678?text=Hola%20QA%20Luz%2C%20te%20propuse%20%E2%80%9CQA%20proponer%E2%80%9D%20en%20remo.')
            # Reejecución y cancelación: sin duplicados ni avisos activos de tareas cerradas.
            await control(dia=dia);s=await estado()
            claves=[(t.get('responsabilidad_id'),t['ocurrencia']) for t in s['tareas'] if t.get('ocurrencia')]
            assert len(claves)==len(set(claves))
            abiertas={t['id'] for t in s['tareas'] if t['estado'] in ('pendiente','pospuesta')}
            assert all(x['tarea_id'] in abiertas for x in s['recordatorios'] if x['estado']=='pendiente')
            await page.goto(BASE+'/hoy');semana=page.get_by_role('region',name='Esta semana',exact=True)
            hechas=[2,5,8,10,12,14,16][n];total=11+n
            await expect(semana.get_by_role('link',name=f'Avance de la familia: {hechas} de {total}',exact=True)).to_be_visible()
            for nombre,valor in [('Al día',hechas),('Próximas',total-hechas),('Vencidas',0)]:
                await expect(semana.locator('dl > div',has_text=nombre).locator('dd')).to_have_text(str(valor))
            r['dias'].append({'dia':dia,'total':total,'hechas':hechas,'vencidas':0,'recurrencias_unicas':len(claves)})
        assert len(s['propuestas'])==1 and next(t for t in s['tareas'] if t['id']==PROPONER)['ejecutor_id']==YO
        for tema in ['oscuro','claro']:
            await page.evaluate('t=>document.documentElement.dataset.tema=t',tema);await page.add_script_tag(path=os.environ['NORKA_AXE'])
            v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)")
            assert not v,v;r['axe'].append({'tema':tema,'violaciones':v})
            await page.screenshot(path=str(OUT/f'semana-{tema}-360.png'),full_page=True)
        # La misma sesión no puede abrir la familia sintética de otra cuenta.
        await page.goto(URL+'/familia/00000000-0000-4000-8000-000000000001/hoy')
        await expect(page.get_by_role('heading',name='Hoy',exact=True)).to_have_count(0)
        r['aislamiento']='familia ajena no muestra Hoy';assert not r['errores_js'],r['errores_js']
        await b.close()
    (OUT/'semana.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print('SEMANA_UI_APROBADA',json.dumps(r,ensure_ascii=False))

try:asyncio.run(main())
finally:
    if os.environ.get('NORKA_QA_RELOJ'):Path(os.environ['NORKA_QA_RELOJ']).unlink(missing_ok=True)
