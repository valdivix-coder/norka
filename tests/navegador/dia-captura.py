"""A5-6: una captura sin conexión que llega otro día entiende «mañana» desde el día en que se escribió."""
import asyncio, json, os, ssl, urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright, expect
from red_qa import RedQA
from servidor_qa import FAMILIA_ENTENDI, TOKEN_ENTENDI
# Lee el día que guardó la app y lo retrocede: así queda una captura escrita hace varios días.
ENVEJECER="""dia=>new Promise((si,no)=>{const r=indexedDB.open('norka-capturas-orden',1);r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const tx=r.result.transaction('orden','readwrite'),s=tx.objectStore('orden'),q=s.getAll();let previo;
    q.onsuccess=()=>{previo=q.result.map(t=>t.capturadaEl);for(const t of q.result)s.put({...t,capturadaEl:dia});};
    tx.oncomplete=()=>{r.result.close();si(previo);};tx.onerror=()=>no(tx.error);};})"""
def qa(ruta,datos=None):
    req=urllib.request.Request(os.environ["SUPABASE_URL"]+ruta,data=None if datos is None else json.dumps(datos).encode(),method="GET" if datos is None else "POST")
    with urllib.request.urlopen(req,context=ssl._create_unverified_context()) as r:return json.load(r)
async def main(red):
    async with async_playwright() as p:
        navegador=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        # Días entre escribir y enviar, y si se interpreta. Más de 7 días: queda «Por revisar».
        for paso,interpreta in [(0,True),(1,True),(7,True),(8,False)]:
            qa("/qa/entendi-reset",{})
            ctx=await navegador.new_context(viewport={"width":390,"height":850},is_mobile=True,has_touch=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_ENTENDI,"url":red.url,"httpOnly":True}])
            page=await ctx.new_page();errores=[];page.on("pageerror",lambda e:errores.append(str(e)))
            await page.goto(f"{red.url}/familia/{FAMILIA_ENTENDI}/hoy")
            await expect(page.get_by_text("Captura sin conexión preparada.",exact=True)).to_be_visible(timeout=20000)
            antes={c["id"] for c in qa("/qa/estado-capturas")}
            red.cortada.set();await ctx.set_offline(True)
            hoy=datetime.now(ZoneInfo("America/Santiago")).date()
            await page.get_by_role("navigation",name="Navegación principal").get_by_role("button",name="Capturar",exact=True).click()
            hoja=page.get_by_role("dialog")
            await hoja.get_by_role("textbox",name="Escribe lo que quieres recordar.").fill("Comprar fruta mañana")
            await hoja.get_by_role("button",name="Enviar",exact=True).click();await expect(hoja).to_have_count(0)
            await expect(page.get_by_text("1 captura por enviar",exact=True)).to_be_visible()
            escrita=hoy-timedelta(days=paso)
            assert await page.evaluate(ENVEJECER,escrita.isoformat())==[hoy.isoformat()]
            red.cortada.clear();await ctx.set_offline(False)
            await expect(page.get_by_text("1 captura por enviar",exact=True)).to_have_count(0,timeout=35000)
            tarjeta=page.get_by_role("region",name="Lo que entendí",exact=True)
            if not interpreta:
                await page.wait_for_timeout(2500);await expect(tarjeta).to_have_count(0)
            else:
                dia=escrita+timedelta(days=1)
                await expect(tarjeta.get_by_role("article",name="Comprar fruta",exact=True)).to_be_visible(timeout=20000)
                chip=tarjeta.get_by_role("group",name="Datos de la tarea").get_by_role("button").first
                assert str(dia.day) in (await chip.inner_text()).split(),(paso,dia,await chip.inner_text())
            nuevas=[c["estado"] for c in qa("/qa/estado-capturas") if c["id"] not in antes]
            assert nuevas==["interpretada" if interpreta else "pendiente"],(paso,nuevas)
            assert not errores,errores
            await ctx.close()
        await navegador.close();print("DIA_CAPTURA_APROBADO")
with RedQA(os.environ.get("NORKA_URL","http://127.0.0.1:3191")) as red:asyncio.run(main(red))
