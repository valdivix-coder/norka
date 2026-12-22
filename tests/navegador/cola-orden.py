"""A5-5: la cola conserva el orden de escritura, en la app y en la pantalla sin conexión. Sin servidor ni red."""
import asyncio, os, subprocess
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
from playwright.async_api import async_playwright, expect
RAIZ=Path(__file__).resolve().parents[2]
URL="http://localhost:3999"  # Nadie escucha ahí: cada petición la responde la propia prueba.
CUENTA,OTRA_CUENTA,FAMILIA,OTRA_FAMILIA=[f"00000000-0000-4000-8000-00000000010{n}" for n in range(4)]
TS="""const fs=require('node:fs'),ts=require('typescript');
process.stdout.write(ts.transpileModule(fs.readFileSync('src/data/cola-capturas-web.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText);"""
MODULO="window.cola=(()=>{const exports={};"+subprocess.check_output(["node","-e",TS],text=True,cwd=RAIZ)+";return exports;})();"
AYUDAS="""
window.uid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
window.escribir=(n,c,f)=>cola.colaCapturasWeb.guardar({id:uid(n),texto:'qa '+n,origen:'texto',cuentaId:c,familiaId:f});
window.leer=async(c,f)=>(await cola.colaCapturasWeb.listar(c,f)).map(x=>Number(x.id.slice(-12)));
window.crudo=(base,almacen,hacer)=>new Promise((si,no)=>{const r=indexedDB.open(base,1);r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const tx=r.result.transaction(almacen,'readwrite'),q=hacer(tx.objectStore(almacen));tx.oncomplete=()=>{r.result.close();si(q.result);};tx.onerror=()=>no(tx.error);};});
0;
"""
async def main():
    async with async_playwright() as p:
        navegador=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await navegador.new_context(service_workers="block")
        errores=[]
        async def responder(ruta):
            camino=ruta.request.url.removeprefix(URL)
            if camino in ("/sin-conexion.js","/sin-conexion.css"):
                await ruta.fulfill(path=RAIZ/"public"/camino[1:]);return
            if camino.endswith("/hoy"):
                await ruta.fulfill(path=RAIZ/"public/sin-conexion.html",content_type="text/html; charset=utf-8");return
            await ruta.fulfill(status=200,content_type="text/html",body="<title>QA</title>")
        await ctx.route("**/*",responder)
        async def pagina(camino="/"):
            x=await ctx.new_page();x.on("pageerror",lambda e:errores.append(str(e)))
            await x.goto(URL+camino);await x.evaluate(MODULO+AYUDAS);return x
        a=await pagina();args=[CUENTA,FAMILIA]
        leer=lambda x,c=CUENTA,f=FAMILIA:x.evaluate("([c,f])=>leer(c,f)",[c,f])
        escribir=lambda x,n,c=CUENTA,f=FAMILIA:x.evaluate("([n,c,f])=>escribir(n,c,f)",[n,c,f])
        # Identificador mayor primero: manda la escritura, no el identificador.
        await escribir(a,9);await escribir(a,2)
        assert await leer(a)==[9,2],await leer(a)
        # Dos pestañas alternadas.
        b=await pagina()
        await escribir(b,7);await escribir(a,5);await escribir(b,1)
        assert await leer(a)==await leer(b)==[9,2,7,5,1],await leer(a)
        # Otra familia y otra cuenta, aisladas.
        await escribir(a,8,CUENTA,OTRA_FAMILIA);await escribir(a,4,OTRA_CUENTA,FAMILIA)
        assert await leer(a,CUENTA,OTRA_FAMILIA)==[8] and await leer(a,OTRA_CUENTA,FAMILIA)==[4]
        assert await leer(a)==[9,2,7,5,1]
        # Al recargar se conserva; guardar otra vez la misma no la duplica ni la mueve.
        await a.reload();await a.evaluate(MODULO+AYUDAS)
        await escribir(a,2)
        assert await leer(a)==[9,2,7,5,1],await leer(a)
        # Una entrada anterior a este cambio, sin turno, va primera. La captura guardada conserva su forma.
        await a.evaluate("""([c,f])=>crudo('norka-capturas','pendientes',s=>s.put({id:uid(6),texto:'qa 6',origen:'texto',cuentaId:c,familiaId:f,llave:[c,f,uid(6)].join(':')}))""",args)
        assert await leer(a)==[6,9,2,7,5,1],await leer(a)
        formas=await a.evaluate("async()=>(await crudo('norka-capturas','pendientes',s=>s.getAll())).map(x=>Object.keys(x).sort().join())")
        assert set(formas)=={"cuentaId,familiaId,id,llave,origen,texto"},formas
        # Escrituras simultáneas desde dos pestañas: ninguna se pierde y ningún turno se repite.
        await asyncio.gather(*[escribir(a if n%2 else b,n) for n in range(20,30)])
        lista=await leer(a);assert len(lista)==16 and set(lista[6:])==set(range(20,30)),lista
        turnos=await a.evaluate("async()=>(await crudo('norka-capturas-orden','orden',s=>s.getAll())).map(x=>x.secuencia)")
        assert len(turnos)==len(set(turnos)),turnos
        # Quitar no altera el resto y no deja turnos sueltos.
        await a.evaluate("async([c,f])=>{for(const x of await cola.colaCapturasWeb.listar(c,f))await cola.colaCapturasWeb.quitar(x);}",args)
        assert await leer(a)==[]
        assert len(await a.evaluate("()=>crudo('norka-capturas-orden','orden',s=>s.getAll())"))==2
        # Pantalla sin conexión real, después de una captura de la app, con identificadores decrecientes.
        await escribir(a,50)
        await a.evaluate("([cuentaId,familiaId])=>localStorage.setItem('norka-contexto-captura-v1',JSON.stringify({cuentaId,familiaId,hasta:Date.now()+3600000}))",args)
        async def capturar(x,ids):
            await x.evaluate("ids=>{crypto.randomUUID=()=>uid(ids.shift())}",ids)
            for n in range(len(ids)):
                await x.locator("#texto").fill(f"sin red {n}");await x.locator("#guardar").click()
                await expect(x.locator("#texto")).to_have_value("");await expect(x.locator("#guardar")).to_be_enabled()
        s=await pagina(f"/familia/{FAMILIA}/hoy")
        await capturar(s,[40,30,35])
        assert await leer(a)==[50,40,30,35],await leer(a)
        # Borradores sin destino: conservan su orden y, al adoptarlos, quedan al final en el orden elegido.
        await a.evaluate("localStorage.clear()")
        s=await pagina(f"/familia/{FAMILIA}/hoy")
        await capturar(s,[19,12])
        borradores=await a.evaluate("async()=>(await cola.listarBorradoresLocales()).map(x=>Number(x.id.slice(-12)))")
        assert borradores==[19,12],borradores
        for n in (19,12):assert await a.evaluate("([n,c,f])=>cola.asignarBorradorLocal(uid(n),c,f)",[n,*args])
        assert await leer(a)==[50,40,30,35,19,12],await leer(a)
        # A5-6: el día sobrevive a guardar, recargar y adoptar; volver a enviar usa el día del último envío.
        dias=lambda:a.evaluate("async([c,f])=>Object.fromEntries((await cola.colaCapturasWeb.listar(c,f)).map(x=>[Number(x.id.slice(-12)),x.capturadaEl??null]))",args)
        con_dia=lambda n,d:a.evaluate("([n,d,cuentaId,familiaId])=>cola.colaCapturasWeb.guardar({id:uid(n),texto:'qa',origen:'texto',cuentaId,familiaId,capturadaEl:d})",[n,d,*args])
        hoy=datetime.now(ZoneInfo("America/Santiago")).date().isoformat()
        await con_dia(70,"2026-01-02");await con_dia(71,"2026-01-02");await con_dia(71,"2026-01-03")
        await a.reload();await a.evaluate(MODULO+AYUDAS)
        d=await dias()
        assert d["70"]=="2026-01-02" and d["71"]=="2026-01-03" and d["50"] is None,d
        assert d["40"]==d["19"]==hoy,(d,hoy)
        await a.evaluate("([c,f])=>cola.colaCapturasWeb.guardar({id:uid(80),texto:'qa',origen:'texto',cuentaId:'sin-contexto',familiaId:'sin-contexto',capturadaEl:'2026-01-04'}).then(()=>cola.asignarBorradorLocal(uid(80),c,f))",args)
        assert (await dias())["80"]=="2026-01-04"
        formas=await a.evaluate("async()=>(await crudo('norka-capturas','pendientes',s=>s.getAll())).map(x=>Object.keys(x).sort().join())")
        assert set(formas)=={"cuentaId,familiaId,id,llave,origen,texto"},formas
        # Si el turno no se puede guardar, la captura se guarda igual.
        await a.evaluate("()=>{const abrir=indexedDB.open.bind(indexedDB);indexedDB.open=(n,v)=>{if(n==='norka-capturas-orden')throw Error('qa');return abrir(n,v);};}")
        await escribir(a,60);assert 60 in await leer(a)
        assert 60==(await leer(b))[0]
        assert not errores,errores
        await navegador.close();print("COLA_ORDEN_APROBADA")
asyncio.run(main())
