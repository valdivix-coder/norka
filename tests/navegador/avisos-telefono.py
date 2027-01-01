"""4.3: permiso, ajustes, y el aviso mostrado y tocado en el service worker real. Ningún aviso sale de este equipo."""
import asyncio,json,os,ssl,urllib.request
from datetime import datetime,timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_RESOLVER,TOKEN_RESOLVER
OUT=Path(os.environ["NORKA_QA_OUT"]);URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191");BASE=f"{URL}/familia/{FAMILIA_RESOLVER}"
c=ssl.create_default_context();c.check_hostname=False;c.verify_mode=ssl.CERT_NONE
def leer(r):
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/"+r,context=c) as x:return json.loads(x.read())
# El navegador de prueba no tiene servicio de avisos: se simulan el permiso y la suscripción.
FALSO="""(()=>{const g=k=>localStorage.getItem('qa-'+k),p=(k,v)=>v===null?localStorage.removeItem('qa-'+k):localStorage.setItem('qa-'+k,v);
Object.defineProperty(Notification,'permission',{get:()=>g('permiso')||'default',configurable:true});
Notification.requestPermission=async()=>{p('pedidos',String(+(g('pedidos')||0)+1));p('permiso',g('respuesta')||'granted');return Notification.permission};
const s=()=>({endpoint:'https://web.push.apple.com/QA',toJSON:()=>({endpoint:'https://web.push.apple.com/QA',keys:{p256dh:'A'.repeat(87),auth:'B'.repeat(22)}}),unsubscribe:async()=>{p('alta',null);return true}});
PushManager.prototype.getSubscription=async()=>g('alta')?s():null;
PushManager.prototype.subscribe=async o=>{if(!o.userVisibleOnly||o.applicationServerKey.length!==65)throw new Error('QA');p('alta','1');return s()};})()"""
async def axe(page):
    await page.add_script_tag(path=os.environ["NORKA_AXE"]);v=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])");assert not v,v
async def main():
    OUT.mkdir(parents=True,exist_ok=True);errores=[]
    async with async_playwright() as p:
        # El Chromium reducido que Playwright abre por omisión niega siempre los avisos: aquí va el completo.
        propio=os.environ.get("REMO_QA_CHROMIUM")
        b=await p.chromium.launch(**({"executable_path":propio} if propio else {"channel":"chromium"}))
        async def contexto(guion=FALSO,**k):
            ctx=await b.new_context(viewport={"width":360,"height":800},ignore_https_errors=True,**k)
            await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_RESOLVER,"url":URL,"httpOnly":True}])
            if guion:await ctx.add_init_script(guion)
            page=await ctx.new_page();page.on("pageerror",lambda e:errores.append(str(e)));return ctx,page
        ctx,page=await contexto();await ctx.request.post("https://127.0.0.1:3193/qa/avisos-telefono",data={})
        hoja=page.get_by_role("dialog",name="Avisos al teléfono");activar=hoja.get_by_role("button",name="Activar avisos",exact=True)
        # 1. Se ofrece una sola vez, con explicación previa y sin pedir el permiso antes del toque.
        await page.goto(BASE+"/hoy");await expect(activar).to_be_visible(timeout=8000);assert await page.evaluate("localStorage.getItem('qa-pedidos')") is None
        await page.wait_for_timeout(500)
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema);await axe(page);await page.screenshot(path=str(OUT/f"telefono-43-previa-{tema}-360.png"))
        await hoja.get_by_role("button",name="Ahora no",exact=True).click();await expect(hoja).to_have_count(0)
        for _ in range(30):
            if leer("avisos-telefono")["ajustes"]["permiso_visto"]:break
            await asyncio.sleep(.1)
        assert leer("avisos-telefono")["ajustes"]["permiso_visto"] and not leer("avisos-telefono")["telefonos"]
        await page.reload();await page.wait_for_timeout(2500);await expect(hoja).to_have_count(0)
        # 2. En Perfil se activa y se desactiva; cada ajuste se guarda solo.
        await page.goto(BASE+"/perfil");zona=page.get_by_role("region",name="Avisos al teléfono")
        await expect(zona).to_contain_text("Este teléfono no recibe avisos.");await zona.get_by_role("button",name="Activar avisos").click()
        await expect(zona).to_contain_text("Este teléfono recibe avisos.");assert list(leer("avisos-telefono")["telefonos"].values())==[dict(familia=FAMILIA_RESOLVER,sesion=64)]
        await zona.get_by_label("Recordatorios de mis tareas").select_option("apagado");await zona.get_by_label("Desde",exact=True).fill("22:15");await zona.get_by_label("Máximo de avisos al día").select_option("3")
        await zona.get_by_role("combobox",name="Tu día",exact=True).select_option("apagado");await expect(zona.get_by_label("Hora de Tu día",exact=True)).to_have_count(0)
        await page.wait_for_timeout(800);a=leer("avisos-telefono")["ajustes"];assert (a["recordatorios"],a["silencio_desde"],a["maximo"],a["tu_dia"])==("apagado","22:15",3,"apagado"),a
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema);await axe(page);await zona.screenshot(path=str(OUT/f"telefono-43-perfil-{tema}-360.png"))
        assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        await page.reload();await expect(zona.get_by_label("Máximo de avisos al día")).to_have_value("3")
        await zona.get_by_role("button",name="Desactivar en este teléfono").click();await expect(zona).to_contain_text("Este teléfono no recibe avisos.");assert not leer("avisos-telefono")["telefonos"]
        # 3. Si la persona niega el permiso, se explica y no se insiste.
        await page.evaluate("()=>{localStorage.setItem('qa-permiso','default');localStorage.setItem('qa-respuesta','denied')}");await page.reload();await zona.get_by_role("button",name="Activar avisos").click()
        await expect(zona).to_contain_text("Todo te sigue llegando dentro de la app.");await expect(zona.get_by_role("button",name="Activar avisos")).to_have_count(0);await ctx.close()
        # 4. iPhone sin instalar: explica cómo, sin botón que no serviría.
        ctx,page=await contexto("delete window.PushManager",user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)");await page.goto(BASE+"/perfil")
        await expect(page.get_by_role("region",name="Avisos al teléfono")).to_contain_text("agrega remo a la pantalla de inicio");await ctx.close()
        # 5. Un envío llega al service worker real, se muestra y al tocarlo abre la tarea exacta.
        ctx,page=await contexto(None);await ctx.grant_permissions(["notifications"],origin=URL);await ctx.request.post("https://127.0.0.1:3193/qa/avisos",data={})
        await page.goto(BASE+"/perfil");await page.evaluate("async()=>{await navigator.serviceWorker.register('/norka-sw.js',{scope:'/',updateViaCache:'none'});await navigator.serviceWorker.ready}")
        cdp=await ctx.new_cdp_session(page);altas=[];cdp.on("ServiceWorker.workerRegistrationUpdated",lambda e:altas.extend(e["registrations"]));await cdp.send("ServiceWorker.enable");await page.wait_for_timeout(500)
        tarea="00000000-0000-4000-8000-000000008101";ruta=f"/familia/{FAMILIA_RESOLVER}/hoy#tarea-{tarea}"
        await cdp.send("ServiceWorker.deliverPushMessage",dict(origin=URL,registrationId=altas[-1]["registrationId"],data=json.dumps(dict(titulo="QA recordatorio",cuerpo="Para hoy",ruta=ruta,etiqueta="recordatorio:qa"))))
        mostrados="async()=>(await (await navigator.serviceWorker.ready).getNotifications()).map(n=>[n.title,n.body,n.tag,n.data.ruta])"
        for _ in range(30):
            if await page.evaluate(mostrados):break
            await asyncio.sleep(.1)
        assert await page.evaluate(mostrados)==[["QA recordatorio","Para hoy","recordatorio:qa",ruta]],await page.evaluate(mostrados)
        # Una ruta ajena se descarta.
        await cdp.send("ServiceWorker.deliverPushMessage",dict(origin=URL,registrationId=altas[-1]["registrationId"],data=json.dumps(dict(titulo="QA ajena",ruta="https://qa.invalid/",etiqueta="qa"))));await page.wait_for_timeout(500)
        assert ["QA ajena","","qa","/"] in await page.evaluate(mostrados)
        # La propuesta de cambiar lo acordado abre Equilibrio. Si remo está abierto, recibe la señal para ponerse al día.
        await page.evaluate("()=>{window.senales=0;navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.tipo==='AVISO_NUEVO')window.senales++})}");destino=f"/familia/{FAMILIA_RESOLVER}/equilibrio#acuerdo"
        await cdp.send("ServiceWorker.deliverPushMessage",dict(origin=URL,registrationId=altas[-1]["registrationId"],data=json.dumps(dict(titulo="QA acuerdo",ruta=destino,etiqueta="qa-acuerdo"))));await page.wait_for_function("window.senales===1")
        await page.wait_for_timeout(300);assert ["QA acuerdo","","qa-acuerdo",destino] in await page.evaluate(mostrados)
        # 5b. Tocar el aviso con remo abierto en otra pantalla lleva al lugar exacto; con un botón, queda respondido y con «Deshacer».
        sw=ctx.service_workers[0]
        # Sin un toque real el navegador no deja enfocar: solo eso se reemplaza.
        await sw.evaluate("WindowClient.prototype.focus=async function(){return this}")
        async def tocar(ruta,accion=""):
            await sw.evaluate("""async([ruta,accion])=>{await registration.showNotification('QA toque',{tag:'qa-toque',data:{ruta}});
const notification=(await registration.getNotifications({tag:'qa-toque'}))[0];self.dispatchEvent(new NotificationEvent('notificationclick',{notification,action:accion}))}""",[ruta,accion])
        await page.goto(BASE+"/hoy");await expect(page.get_by_role("heading",name="Hoy",exact=True)).to_be_visible();await page.evaluate("window.misma=1")
        await tocar(f"/familia/{FAMILIA_RESOLVER}/equilibrio#acuerdo");await expect(page.get_by_role("heading",name="Equilibrio",exact=True)).to_be_visible();assert await page.evaluate("window.misma")==1
        filas=page.locator("[data-aviso]")
        await page.goto(BASE+"/avisos");aviso=filas.filter(has=page.get_by_role("button",name="Aceptar: ")).first;ida=await aviso.get_attribute("data-aviso");await page.goto(BASE+"/hoy");await expect(page.get_by_role("heading",name="Hoy",exact=True)).to_be_visible()
        elegido=page.locator(f'[data-aviso="{ida}"]')
        await tocar(f"/familia/{FAMILIA_RESOLVER}/avisos#aviso-{ida}","aceptar");await expect(elegido).to_contain_text("Aceptaste");await expect(elegido).to_be_in_viewport();assert "#" not in page.url
        await page.get_by_role("button",name="Deshacer",exact=True).click();await expect(elegido.get_by_role("button",name="Aceptar: ")).to_be_visible()
        # En la misma pantalla también sirve, y con remo cerrado se abre con la respuesta puesta.
        await tocar(f"/familia/{FAMILIA_RESOLVER}/avisos#aviso-{ida}","declinar");await expect(elegido).to_contain_text("Declinaste");await page.get_by_role("button",name="Deshacer",exact=True).click()
        await page.goto("about:blank");await page.goto(f"{BASE}/avisos#aceptar-{ida}");await expect(elegido).to_contain_text("Aceptaste");await page.get_by_role("button",name="Deshacer",exact=True).click();await page.reload();await expect(elegido.get_by_role("button",name="Aceptar: ")).to_be_visible()
        # 6. El destino del aviso abre esa tarea y ese aviso.
        t=next(t for t in leer("resolver")["tareas"] if t["ejecutor_id"]=="%s"%__import__("servidor_qa").INTEGRANTE_RESOLVER and t["estado"]=="pendiente" and t["plazo_fecha"])
        await page.goto(f"{BASE}/hoy#tarea-{t['id']}");await expect(page.get_by_role("dialog")).to_contain_text(t["titulo"]);assert "#" not in page.url
        await page.goto(BASE+"/avisos#aviso-00000000-0000-4000-8000-000000008309");await expect(page.locator('[id="aviso-00000000-0000-4000-8000-000000008309"]')).to_be_in_viewport()
        # 6b. Viernes: el aviso de un pago del lunes abre su tarea, sin listarla en esta semana. Si ya no está, se dice.
        reloj=Path(os.environ["NORKA_QA_RELOJ"]);hoy=datetime.now(ZoneInfo("America/Santiago")).date();viernes=hoy+timedelta(days=(4-hoy.weekday())%7);lunes=viernes+timedelta(days=3)
        await ctx.request.post(f"https://127.0.0.1:3193/qa/avisos-telefono?{t['id']}={lunes.isoformat()}",data={});reloj.write_text(viernes.isoformat()+"T15:00:00Z")
        try:
            await page.goto(BASE+"/perfil");await page.goto(f"{BASE}/hoy#tarea-{t['id']}");d=page.get_by_role("dialog");await expect(d).to_contain_text(t["titulo"]);await expect(d).to_contain_text(f"lunes {lunes.day}",ignore_case=True)
            await page.reload();await expect(page.get_by_role("heading",name="Hoy",exact=True)).to_be_visible();await expect(page.get_by_text(t["titulo"],exact=True)).to_have_count(0)
            reloj.write_text((viernes-timedelta(days=1)).isoformat()+"T15:00:00Z");await page.goto(BASE+"/perfil");await page.goto(f"{BASE}/hoy#tarea-{t['id']}")
            await expect(page.get_by_text("Esa tarea ya cambió. Aquí está lo de esta semana.",exact=True)).to_be_visible();await expect(d).to_have_count(0);assert "#" not in page.url
        finally:
            reloj.unlink(missing_ok=True);await ctx.request.post(f"https://127.0.0.1:3193/qa/avisos-telefono?{t['id']}={t['plazo_fecha']}",data={})
        # 7. El proceso de cada minuto solo responde a quien trae el secreto.
        r=await ctx.request.post(URL+"/api/avisos/enviar",data={});assert r.status==401,r.status
        assert not errores,errores
        await b.close();print("AVISOS_TELEFONO_APROBADO")
asyncio.run(main())
