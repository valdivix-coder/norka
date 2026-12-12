"""4.0 / H-3.5-1: mide movimientos existentes, sin sustituir RAF ni Web Animations.
Datos sintéticos. La instrumentación solo observa estilos y promesas reales.
"""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_GESTOS,TOKEN_GESTOS
URL=os.environ.get('NORKA_URL','http://127.0.0.1:3191');OUT=Path(os.environ['NORKA_QA_OUT'])
assert URL.startswith(('http://127.0.0.1:','http://localhost:'))
BASE=f'{URL}/familia/{FAMILIA_GESTOS}'
SONDA="""(()=>{
 Object.defineProperty(document,'startViewTransition',{configurable:true,value:undefined});
 window.__mov={resortes:[],animaciones:[]};
 const activos=new WeakMap();
 new MutationObserver(registros=>{for(const {target:e} of registros){
  if(!(e instanceof HTMLElement))continue;
  const tipo=e.tagName==='DIALOG'?'hoja':e.closest('[data-te-toca]')?'fila':null;
  if(!tipo)continue;
  const t=e.style.transform,ahora=performance.now();let r=activos.get(e);
  if(t){if(!r){r={tipo,inicio:ahora,muestras:0};activos.set(e,r);window.__mov.resortes.push(r);}r.muestras++;}
  else if(r){r.fin=ahora;r.ms=ahora-r.inicio;activos.delete(e);}
 }}).observe(document,{subtree:true,attributes:true,attributeFilter:['style']});
 const animar=Element.prototype.animate;
 Element.prototype.animate=function(fotogramas,opciones){
  const a=animar.call(this,fotogramas,opciones);
  const r={elemento:this.tagName,inicio:performance.now(),duracion:a.effect.getTiming().duration,
    fotogramas:a.effect.getKeyframes().map(k=>({opacity:k.opacity,transform:k.transform}))};
  window.__mov.animaciones.push(r);
  a.finished.then(()=>{r.ms=performance.now()-r.inicio;r.fin=performance.now();},()=>{r.cancelada=true;});return a;
 };
})();"""

async def main():
 OUT.mkdir(parents=True,exist_ok=True);resultado={'casos':[],'errores_js':[]}
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'))
  for reducir in [False,True]:
   for tema in ['oscuro','claro']:
    ctx=await browser.new_context(viewport={'width':360,'height':844},ignore_https_errors=True,reduced_motion='reduce' if reducir else 'no-preference')
    await ctx.add_init_script(SONDA);await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN_GESTOS,'url':URL,'httpOnly':True}])
    page=await ctx.new_page();page.on('pageerror',lambda e:resultado['errores_js'].append(str(e)))
    await page.goto(BASE+'/hoy');await page.evaluate('document.fonts.ready')
    await page.evaluate('t=>document.documentElement.dataset.tema=t',tema)
    # Hoja entregada en 3.5: abrir con resorte, cerrar con Web Animations real.
    await page.get_by_role('button',name='Ver detalle: Llamar al dentista',exact=True).click()
    hoja=page.get_by_role('dialog');await expect(hoja).to_be_visible()
    if reducir:
     await page.wait_for_timeout(150)
     assert await page.evaluate("window.__mov.resortes.filter(r=>r.tipo==='hoja').length")==0
    else:
     await page.wait_for_function("window.__mov.resortes.some(r=>r.tipo==='hoja'&&r.fin)")
     resorte=await page.evaluate("window.__mov.resortes.find(r=>r.tipo==='hoja'&&r.fin)")
     assert resorte['muestras']>=8 and 200<=resorte['ms']<=500,resorte
    await page.screenshot(path=str(OUT/f'movimiento-hoja-{tema}-{"reducido" if reducir else "normal"}-360.png'))
    await page.keyboard.press('Escape');await expect(hoja).to_have_count(0)
    await page.wait_for_function("window.__mov.animaciones.some(a=>a.elemento==='DIALOG'&&a.fin)")
    cierre=await page.evaluate("window.__mov.animaciones.filter(a=>a.elemento==='DIALOG'&&a.fin).at(-1)")
    assert cierre['duracion']==(120 if reducir else 220),cierre
    assert (80 if reducir else 160)<=cierre['ms']<=500,cierre
    if reducir:assert all(k.get('transform') is None for k in cierre['fotogramas']),cierre
    # Fila entregada: arrastre bajo umbral y retorno. No marca ni pospone tareas.
    fila=page.get_by_role('region',name='Te toca hoy',exact=True).get_by_role('listitem').first
    await fila.scroll_into_view_if_needed();caja=await fila.bounding_box()
    x=caja['x']+caja['width']/2;y=caja['y']+caja['height']/2
    await page.mouse.move(x,y);await page.mouse.down()
    for n in range(1,7):await page.mouse.move(x+5*n,y);await page.wait_for_timeout(20)
    # Soltar sin velocidad alta evita confirmar un gesto corto.
    await page.wait_for_timeout(100);await page.evaluate('window.__soltar=performance.now()');await page.mouse.up()
    await page.wait_for_function("window.__mov.resortes.some(r=>r.tipo==='fila'&&r.fin)")
    retorno=await page.evaluate("(()=>{const r=window.__mov.resortes.filter(r=>r.tipo==='fila'&&r.fin).at(-1);return {...r,desde_soltar:r.fin-window.__soltar};})()")
    assert (0 if reducir else 200)<=retorno['desde_soltar']<=(120 if reducir else 500),retorno
    # Camino de respaldo que usa MarcoRecorrido, sin transición nativa del navegador.
    await page.get_by_role('link',name='Familia',exact=True).click();await expect(page).to_have_url(BASE)
    await page.wait_for_function("window.__mov.animaciones.some(a=>a.elemento==='MAIN'&&a.fin)")
    pestana=await page.evaluate("window.__mov.animaciones.filter(a=>a.elemento==='MAIN'&&a.fin).at(-1)")
    assert pestana['duracion']==(120 if reducir else 220),pestana
    assert (80 if reducir else 160)<=pestana['ms']<=500,pestana
    await page.get_by_role('link',name='Perfil',exact=True).click();await expect(page).to_have_url(BASE+'/perfil')
    await page.wait_for_function("window.__mov.animaciones.filter(a=>a.elemento==='MAIN'&&a.fin).length>=2")
    detalle=await page.evaluate("window.__mov.animaciones.filter(a=>a.elemento==='MAIN'&&a.fin).at(-1)")
    assert detalle['duracion']==(120 if reducir else 320),detalle
    assert (80 if reducir else 260)<=detalle['ms']<=550,detalle
    if reducir:
     assert all(k.get('transform') is None for a in [pestana,detalle] for k in a['fotogramas'])
    await page.add_script_tag(path=os.environ['NORKA_AXE'])
    axe=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)")
    assert not axe,axe
    datos=await page.evaluate('window.__mov')
    resultado['casos'].append({'tema':tema,'reducir':reducir,'cierre':cierre,'retorno':retorno,'pestana':pestana,'detalle':detalle,'resortes':datos['resortes'],'axe':axe})
    await ctx.close()
  await browser.close()
 assert not resultado['errores_js'],resultado['errores_js']
 (OUT/'movimiento.json').write_text(json.dumps(resultado,ensure_ascii=False,indent=2))
 print('MOVIMIENTO_APROBADO',json.dumps(resultado,ensure_ascii=False))
asyncio.run(main())
