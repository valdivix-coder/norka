"""Señal de que la captura sin conexión está lista. La app ya no la anuncia: solo avisa si no se pudo preparar.

Se le pregunta al service worker, con el mismo mensaje que usa la aplicación, y se comprueba que no hay ningún anuncio."""
import asyncio
from playwright.async_api import expect
PREGUNTA="""()=>new Promise(r=>{const c=navigator.serviceWorker.controller;if(!c)return r(false);
 const canal=new MessageChannel(),t=setTimeout(()=>r(false),800);
 canal.port1.onmessage=e=>{clearTimeout(t);r(e.data?.version==="norka-captura-offline-v3"&&e.data?.lista===true)};
 c.postMessage({tipo:"COMPROBAR_CAPTURA_OFFLINE"},[canal.port2])})"""
async def esperar_captura_lista(page,limite=20):
    fin=asyncio.get_running_loop().time()+limite
    while not await page.evaluate(PREGUNTA):
        assert asyncio.get_running_loop().time()<fin,"La captura sin conexión no quedó lista"
        await asyncio.sleep(.25)
    await expect(page.get_by_text("captura sin conexión")).to_have_count(0)
