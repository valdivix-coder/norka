"""Contacto QA: no llama ni abre servicios externos."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_PLANTILLAS,TOKEN_PLANTILLAS
async def main():
 out=Path(os.environ['NORKA_QA_OUT']);url=os.environ.get('NORKA_URL','http://127.0.0.1:3191');base=f'{url}/familia/{FAMILIA_PLANTILLAS}';errores=[];resultados=[]
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.environ.get('REMO_QA_CHROMIUM'));ctx=await b.new_context(viewport={'width':360,'height':844},ignore_https_errors=True)
  await ctx.request.post('https://127.0.0.1:3193/qa/contacto');await ctx.add_cookies([{'name':'norka_sesion','value':TOKEN_PLANTILLAS,'url':url,'httpOnly':True}]);page=await ctx.new_page();page.on('pageerror',lambda e:errores.append(str(e)))
  await page.goto(base);await page.get_by_role('button',name='Ver a QA Bea',exact=True).click();d=page.get_by_role('dialog')
  await expect(d.get_by_role('link',name='Llamar',exact=True)).to_have_attribute('href','tel:+56912345678');await expect(d.get_by_role('link',name='WhatsApp',exact=True)).to_have_attribute('href','https://wa.me/56912345678?text=Hola%20QA%20Bea')
  for tema in ['oscuro','claro']:
   await page.evaluate('(t)=>document.documentElement.dataset.tema=t',tema);await page.add_script_tag(path=os.environ['NORKA_AXE']);a=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)");assert not a,a;await page.screenshot(path=str(out/f'contacto-{tema}-360.png'),full_page=True);resultados.append({'tema':tema,'axe':a})
  await d.get_by_role('button',name='Cerrar',exact=True).click();await page.get_by_role('button',name='Ver a QA Celeste',exact=True).click();d=page.get_by_role('dialog');await d.get_by_role('button',name='Pedir su número',exact=True).click();await expect(d.get_by_text('Se envió el pedido de número.',exact=True)).to_be_visible();await d.get_by_role('button',name='Pedir su número',exact=True).click();await expect(d.get_by_text('Se envió el pedido de número.',exact=True)).to_be_visible()
  c2=await b.new_context(viewport={'width':360,'height':844},ignore_https_errors=True);await c2.add_cookies([{'name':'norka_sesion','value':'j'*43,'url':url,'httpOnly':True}]);p2=await c2.new_page();await p2.goto(base+'/avisos');await expect(p2.get_by_text('Te pidieron tu número. Puedes agregarlo en tu perfil.',exact=True)).to_be_visible();await expect(p2.get_by_role('link',name='Agregar mi número',exact=True)).to_be_visible()
  assert not errores,errores;await b.close()
 (out/'contacto.json').write_text(json.dumps({'contextos':resultados,'errores_js':errores,'pedido':'enviado, reintentado, visible al destinatario'},ensure_ascii=False,indent=2));print('Contacto: enlaces, petición, aviso, claro/oscuro, axe 0 y JS 0 aprobados')
asyncio.run(main())
