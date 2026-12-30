"""Recorre la página armada, sin red y con una base simulada: python3 prueba.py <carpeta armada> <capturas>."""
import asyncio,functools,http.server,json,sys,threading
from pathlib import Path
from playwright.async_api import async_playwright,expect
P,O=Path(sys.argv[1]).resolve(),Path(sys.argv[2]);O.mkdir(parents=True,exist_ok=True);AXE=(Path(__file__).resolve().parents[2]/"node_modules/axe-core/axe.min.js").read_text()
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Mudo,directory=str(P)));threading.Thread(target=s.serve_forever,daemon=True).start();U=f"http://127.0.0.1:{s.server_port}/index.html"
BASE="""(()=>{const g=window.guardado=JSON.parse(%s);window.fallar=%s;const d=id=>({set:async v=>{if(window.fallar)throw 1;await new Promise(r=>setTimeout(r,20));g[id.split('/')[1]]=v}});
window.claude={use:async n=>{if(n!=='db'||%s)return null;return {doc:d,collection:()=>({get:async()=>({docs:Object.entries(g).map(([id,v])=>({id,data:()=>v}))})})}}}})()"""
async def main():
    malas=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium")
        async def abrir(ancho,alto,guardado={},fallar=False,sin=False):
            c=await b.new_context(viewport={"width":ancho,"height":alto},has_touch=True,reduced_motion="reduce",permissions=["clipboard-read","clipboard-write"]);g=await c.new_page();g.set_default_timeout(4000)
            g.on("pageerror",lambda e:malas.append(str(e)));await g.add_init_script(BASE%(json.dumps(json.dumps(guardado)),json.dumps(fallar),json.dumps(sin)));await g.goto(U);return c,g
        async def mirar(g,n):
            assert await g.evaluate("document.documentElement.scrollWidth<=innerWidth"),n
            await g.evaluate(AXE);v=await g.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])");assert not v,(n,v)
            chicos=await g.evaluate("[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&(x.offsetHeight<44||x.offsetWidth<44)).map(x=>x.id+x.textContent)");assert not chicos,(n,chicos)
            await g.screenshot(path=str(O/(n+".png")))
        async def tocar(g,t,**k):await g.get_by_role("button",name=t,exact=True,**k).click()
        async def persona(g,a,b,palabras=None):
            h=g.get_by_role("dialog");await h.locator("#oa").get_by_role("button",name=a,exact=True).click();await h.locator("#ob").get_by_role("button",name=b,exact=True).click()
            if palabras is None:await expect(h.locator("#dijo")).to_be_hidden()
            else:await h.get_by_label("¿Qué palabras usó?").fill(palabras)
        async def entero(ancho,alto):
            c,g=await abrir(ancho,alto);n=str(ancho);r=g.locator("#resumen");await expect(r).to_have_text("Faltan la prueba entre dos teléfonos y 5 audios. Puede hacerlo por partes: se guarda solo.");await mirar(g,n+"-inicio")
            await tocar(g,"Ya está");await tocar(g,"Volver un paso");await tocar(g,"Ya está");await tocar(g,"Ya declinó");await mirar(g,n+"-aviso")
            await tocar(g,"Sí, llegó");await tocar(g,"Sí, llegó");await g.locator("#acciones").get_by_role("button",name="Sí",exact=True).click()
            await expect(g.locator("#paso")).to_have_text("Funciona. El aviso tardó menos de un minuto.");await expect(r).to_contain_text("Faltan 5 audios.")
            await tocar(g,"Persona 1: sin respuesta");await persona(g,"Sí","Algo parecido","puntaje");await mirar(g,n+"-hoja");await tocar(g,"Siguiente persona")
            await expect(g.locator("#quien")).to_have_text("Persona 2")
            for i in range(2,6):await persona(g,"Sí","No");await tocar(g,"Listo" if i==5 else "Siguiente persona")
            await expect(g.get_by_role("dialog")).to_have_count(0);await expect(g.locator("#cuenta")).to_have_text("Una respuesta queda por revisar. Vuelva al chat y la miro.");await expect(g.locator("#copia-frase")).to_be_hidden()
            await tocar(g,"Persona 1: por revisar");await tocar(g,"Borrar esta respuesta");await expect(g.locator("#hoja [aria-pressed=true]")).to_have_count(0);await persona(g,"Sí","No");await tocar(g,"Listo");await expect(g.locator("#cuenta")).to_have_text("La entendieron 5 de 5.");await expect(r).to_have_text("Todo listo. Solo queda su aprobación.")
            await tocar(g,"Copiar «apruebo la fase 4»");assert await g.evaluate("navigator.clipboard.readText()")=="apruebo la fase 4";await mirar(g,n+"-listo")
            d=await g.evaluate("window.guardado");assert set(d)=={"telefonos",*[f"persona-{i}" for i in range(1,6)]} and d["persona-1"]["palabras"]=="" and d["telefonos"]["declinadaEn"],d
            # Volver otro día, en otro teléfono: sigue donde quedó.
            c2,g2=await abrir(ancho,alto,d);await expect(g2.locator("#resumen")).to_have_text("Todo listo. Solo queda su aprobación.");await c.close();await c2.close()
        async def bordes():
            c,g=await abrir(390,844);await tocar(g,"Ya está");await tocar(g,"Ya declinó");await tocar(g,"No llegó");await tocar(g,"Sí, llegó");await g.locator("#acciones").get_by_role("button",name="Sí",exact=True).click()
            await expect(g.locator("#paso")).to_have_text("Algo no funcionó. Vuelva al chat y lo reviso.")
            await tocar(g,"Persona 3: sin respuesta");await persona(g,"No","Sí","una nota");await g.keyboard.press("Escape");await expect(g.locator("#cuenta")).to_have_text("Una persona no la entendió. Vuelva al chat: corrijo la pantalla antes de seguir.")
            await g.wait_for_timeout(200);assert (await g.evaluate("window.guardado"))["persona-3"]["palabras"]=="una nota";await c.close()
            for k in ({"fallar":True},{"sin":True}):
                c,g=await abrir(390,844,**k);await tocar(g,"Ya está");await expect(g.locator("#guardado")).to_have_text("No pude guardar aquí. Copie el resultado y péguelo en el chat.")
                await tocar(g,"Copiar resultado");assert "propuesta sí" in await g.evaluate("navigator.clipboard.readText()");await g.reload();await expect(g.locator("#paso")).to_contain_text("En el otro teléfono");await c.close()
        await asyncio.gather(*(entero(*t) for t in ((320,568),(360,740),(390,844),(1280,800))),bordes());await b.close()
    assert not malas,malas;print("CIERRE_APROBADO")
asyncio.run(main())
