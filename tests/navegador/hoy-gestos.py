"""3.5: Hoy con gestos, respuesta inmediata y «Deshacer» (§6.3, §8.1; guía 4.0 §7.2–7.12, §9.2) con REST ficticio."""
import asyncio,json,os,ssl,urllib.request
from datetime import timedelta
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIA_GESTOS,TOKEN_GESTOS,HOY_CHILE,LUNES
OUT=Path(os.environ["NORKA_QA_OUT"])
URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
REST="https://127.0.0.1:3193"
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
SIN_TLS=ssl.create_default_context();SIN_TLS.check_hostname=False;SIN_TLS.verify_mode=ssl.CERT_NONE
def rest(ruta,metodo="GET"):
    with urllib.request.urlopen(urllib.request.Request(REST+ruta,method=metodo,data=b"{}" if metodo=="POST" else None),context=SIN_TLS) as r:
        return json.loads(r.read())
def llamadas(): return rest("/qa/llamadas-cambio")
def tarea(n): return f"00000000-0000-4000-8000-{n+540:012d}"
BASURA,GAS,DENTISTA,REMEDIOS,JARDIN=(tarea(n) for n in range(5))
# «Regar el jardín» se pospone 3 días: si eso pasa del domingo, sale de la semana y el anillo cuenta 3.
TOTAL=4 if HOY_CHILE+timedelta(days=3)<=LUNES+timedelta(days=6) else 3

async def esperar(f,valor,ms=6000):
    """Espera hasta que f() dé el valor esperado (el REST ficticio registra cada llamada)."""
    actual=None
    for _ in range(ms//100):
        actual=f()
        if actual==valor: return
        await asyncio.sleep(0.1)
    raise AssertionError(f"Esperado {valor!r}, obtenido {actual!r}")

async def deslizar(page,fila,fraccion):
    """Arrastra el frente de la fila con el puntero, fuera de los 24 px de borde del sistema."""
    caja=await fila.bounding_box()
    y=caja["y"]+caja["height"]/2
    inicio=caja["x"]+caja["width"]*(0.85 if fraccion<0 else 0.15)
    await page.mouse.move(inicio,y);await page.mouse.down()
    pasos=12
    for i in range(1,pasos+1):
        await page.mouse.move(inicio+caja["width"]*fraccion*i/pasos,y);await page.wait_for_timeout(16)
    return inicio,y

async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    resultado={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        ctx=await browser.new_context(viewport={"width":360,"height":800},ignore_https_errors=True)
        await ctx.add_cookies([{"name":"norka_sesion","value":TOKEN_GESTOS,"url":URL,"httpOnly":True}])
        page=await ctx.new_page();page.on("pageerror",lambda e:resultado["errores_js"].append(str(e)))
        await page.goto(f"{URL}/familia/{FAMILIA_GESTOS}/hoy")
        anillo=page.get_by_role("region",name="Esta semana",exact=True)
        te_toca=page.get_by_role("region",name="Te toca hoy")
        await expect(anillo.get_by_role("link",name="Avance de la familia: 0 de 4")).to_be_visible()
        filas=te_toca.get_by_role("listitem")
        await expect(filas).to_have_count(4)
        titulos=[await f.get_by_role("button").first.get_attribute("aria-label") for f in await filas.all()]
        assert titulos==["Ver detalle: Llamar al dentista","Ver detalle: Pagar el gas","Ver detalle: Regar el jardín","Ver detalle: Sacar la basura"],titulos
        await expect(te_toca.get_by_role("listitem").first).to_contain_text("Vencida")
        semana=page.locator("[data-semana]")
        await expect(semana.get_by_role("listitem")).to_have_count(1)
        await expect(semana.get_by_role("listitem")).to_contain_text("QA Ana")
        resultado["controles"].append("Te toca hoy: 4 mías (vencida antigua primero, luego por hora); Esta semana: la de QA Ana; anillo 0 de 4")

        # Hecho con el círculo (1 toque): cambia al instante, avisa con «Deshacer» y no envía nada mientras dura el aviso.
        await page.get_by_role("button",name="Hecho: Sacar la basura").click()
        aviso=page.locator("[data-aviso-hoy]")
        await expect(aviso).to_contain_text("Sacar la basura quedó hecha")
        await expect(anillo.get_by_role("link",name="Avance de la familia: 1 de 4")).to_be_visible(timeout=300)
        await expect(page.get_by_role("button",name="Hecho: Sacar la basura")).to_have_attribute("aria-pressed","true")
        await page.wait_for_timeout(700)
        await expect(te_toca.get_by_role("listitem")).to_have_count(3)
        assert llamadas()==[],"Se envió antes de cerrar el aviso"
        await page.screenshot(path=str(OUT/"hoy-gestos-aviso-360.png"));resultado["capturas"].append("hoy-gestos-aviso-360.png")
        await aviso.get_by_role("button",name="Deshacer").click()
        await expect(aviso).to_have_count(0)
        await expect(te_toca.get_by_role("listitem")).to_have_count(4)
        await expect(anillo.get_by_role("link",name="Avance de la familia: 0 de 4")).to_be_visible()
        await page.wait_for_timeout(5600)
        assert llamadas()==[],"«Deshacer» antes de cerrar el aviso no debe llegar al servidor"
        resultado["controles"].append("Hecho con un toque: anillo 1 de 4 al instante; «Deshacer» devuelve la fila y no se envía nada")
        await page.get_by_role("button",name="Hecho: Sacar la basura").click()
        await page.wait_for_timeout(5600)
        assert [(l["tarea"],l["accion"]) for l in llamadas()]==[(BASURA,"hecha")],llamadas()
        resultado["controles"].append("Sin «Deshacer», el Hecho se envía al cerrarse el aviso (5 s)")

        # Deslizar bajo la mitad no hace nada; pasada la mitad a la derecha, Hecho.
        fila_dentista=te_toca.get_by_role("listitem").filter(has_text="Llamar al dentista").locator("> div").last
        await deslizar(page,fila_dentista,0.3)
        await expect(te_toca.get_by_role("listitem").filter(has_text="Llamar al dentista").locator("[aria-hidden=true]").first).to_have_attribute("data-lado","hecho")
        await page.screenshot(path=str(OUT/"hoy-gestos-deslizando-360.png"));resultado["capturas"].append("hoy-gestos-deslizando-360.png")
        await page.mouse.up();await page.wait_for_timeout(400)
        await expect(aviso).to_have_count(0)
        await expect(te_toca.get_by_role("listitem").filter(has_text="Llamar al dentista")).to_have_count(1)
        fila_gas=te_toca.get_by_role("listitem").filter(has_text="Pagar el gas").locator("> div").last
        await deslizar(page,fila_gas,0.6);await page.mouse.up()
        await expect(aviso).to_contain_text("Pagar el gas quedó hecha")
        resultado["controles"].append("Deslizar 30 % vuelve sin efecto; 60 % a la derecha marca Hecho (relleno «Hecho» visible al arrastrar)")

        # Deslizar a la izquierda pospone a mañana y ofrece «Otra fecha». Un aviso nuevo envía el anterior.
        fila_jardin=te_toca.get_by_role("listitem").filter(has_text="Regar el jardín").locator("> div").last
        await deslizar(page,fila_jardin,-0.6);await page.mouse.up()
        await expect(aviso).to_contain_text("Regar el jardín quedó pospuesta")
        await esperar(lambda:[l["accion"] for l in llamadas()],["hecha","hecha"])
        await aviso.get_by_role("button",name="Otra fecha").click()
        hoja=page.get_by_role("dialog",name="Otra fecha")
        await expect(hoja).to_be_visible()
        await expect(hoja.get_by_role("button",name="Sin plazo")).to_have_count(0)
        await hoja.get_by_role("button",name="En 3 días").click()
        en3=(HOY_CHILE+timedelta(days=3)).isoformat()
        await esperar(lambda:[(l["tarea"],l["accion"],l["fecha"]) for l in llamadas()][-1:],[(JARDIN,"posponer",en3)])
        await expect(te_toca.get_by_role("listitem").filter(has_text="Regar el jardín")).to_have_count(0)
        resultado["controles"].append(f"Deslizar a la izquierda pospone; «Otra fecha» › «En 3 días» envía posponer al {en3} (sin pasar por mañana)")

        # Tocar la fila abre el detalle; tocar el título lo edita ahí mismo.
        await page.get_by_role("button",name="Ver detalle: Llamar al dentista").click()
        hoja=page.get_by_role("dialog",name="Detalle de la tarea")
        await expect(hoja).to_contain_text("Tomás")
        await expect(hoja).to_contain_text("Salud")
        await expect(hoja.get_by_role("button",name="Hecho")).to_be_visible()
        await expect(hoja.get_by_role("button",name="Posponer")).to_be_visible()
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            nombre=f"hoy-gestos-detalle-360-{tema}.png"
            await page.screenshot(path=str(OUT/nombre));resultado["capturas"].append(nombre)
        await hoja.get_by_role("button",name="Llamar al dentista").click()
        campo=page.get_by_role("dialog",name="Editar").get_by_label("Título")
        await campo.fill("Llamar al dentista de Tomás")
        await page.get_by_role("dialog",name="Editar").get_by_role("button",name="Guardar").click()
        await expect(page.get_by_role("button",name="Ver detalle: Llamar al dentista de Tomás")).to_be_visible(timeout=300)
        await esperar(lambda:[l["accion"] for l in llamadas()][-1],"editar")
        resultado["controles"].append("Tocar la fila abre el detalle en hoja; tocar el título lo edita ahí mismo y se guarda enseguida")

        # Mantener presionado abre el menú; en Salud no se ofrece «Sin plazo».
        fila=te_toca.get_by_role("listitem").filter(has_text="Llamar al dentista").locator("> div").last
        caja=await fila.bounding_box()
        await page.mouse.move(caja["x"]+caja["width"]/2,caja["y"]+caja["height"]/2);await page.mouse.down()
        await page.wait_for_timeout(600);await page.mouse.up()
        menu=page.get_by_role("dialog",name="Opciones de la tarea")
        for opcion in ["Editar","Cambiar plazo","Descartar"]:
            await expect(menu.get_by_role("button",name=opcion)).to_be_visible()
        await menu.get_by_role("button",name="Cambiar plazo").click()
        plazo=page.get_by_role("dialog",name="Cambiar plazo")
        await expect(plazo.get_by_role("button",name="Sin plazo")).to_have_count(0)
        await expect(plazo.get_by_role("button",name="Volver")).to_be_visible()
        await page.keyboard.press("Escape");await expect(plazo).to_have_count(0)
        resultado["controles"].append("Mantener presionado (400 ms): menú Editar, Cambiar plazo, Descartar; Salud no ofrece «Sin plazo»")

        # Si el guardado falla, el cambio sigue y aparece «Reintentar».
        rest("/qa/fallar-cambio","POST")
        await page.get_by_role("button",name="Hecho: Llamar al dentista de Tomás").click()
        await expect(aviso).to_contain_text("No se pudo guardar. Tu cambio sigue aquí.",timeout=9000)
        await expect(anillo.get_by_role("link",name=f"Avance de la familia: 2 de {TOTAL}")).to_be_visible()
        await aviso.get_by_role("button",name="Reintentar").click()
        await esperar(lambda:[(l["tarea"],l["accion"]) for l in llamadas()][-2:],[(DENTISTA,"hecha"),(DENTISTA,"hecha")])
        await expect(aviso).to_have_count(0)
        resultado["controles"].append("Falla del servidor: el cambio sigue en pantalla con «Reintentar»; reintentar lo guarda")

        # Filtros por persona a cargo: listas y anillo.
        await page.get_by_role("button",name="Solo Tomás").click()
        await expect(anillo.get_by_role("link",name="Avance de Tomás: 0 de 1")).to_be_visible()
        await expect(semana.get_by_role("listitem")).to_have_count(1)
        await page.get_by_role("button",name="Todo").click()
        await expect(anillo.get_by_role("link",name=f"Avance de la familia: 2 de {TOTAL}")).to_be_visible()
        resultado["controles"].append("Filtro «Tomás»: anillo y listas solo de Tomás; «Todo» vuelve")

        # Sin conexión: se guarda y se envía al volver.
        await ctx.set_offline(True)
        await page.get_by_role("button",name="Hecho: Comprar remedios").click()
        await page.wait_for_timeout(5600)
        await expect(aviso).to_contain_text("Sin conexión. Lo guardo y lo envío al volver.")
        antes=len(llamadas())
        await ctx.set_offline(False)
        await esperar(lambda:[(l["tarea"],l["accion"]) for l in llamadas()][antes:],[(REMEDIOS,"hecha")])
        resultado["controles"].append("Sin conexión: el Hecho queda en pantalla y se envía al volver la red")

        # Recargar: lo guardado se mantiene.
        await page.reload()
        await expect(anillo.get_by_role("link",name=f"Avance de la familia: 3 de {TOTAL}")).to_be_visible()
        await expect(te_toca.get_by_role("listitem")).to_have_count(0)
        await expect(te_toca).to_contain_text("Nada tuyo con plazo hoy.")
        resultado["controles"].append(f"Al recargar: 3 de {TOTAL} guardadas en el servidor; «Te toca hoy» vacío con su frase")
        for tema in ["oscuro","claro"]:
            await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
            await page.evaluate("window.scrollTo(0,0)")
            nombre=f"hoy-gestos-360-{tema}.png"
            await page.screenshot(path=str(OUT/nombre),full_page=True);resultado["capturas"].append(nombre)
            await page.add_script_tag(path=os.environ["NORKA_AXE"])
            axe=await page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
            resultado["axe"].append({"tema":tema,"violaciones":axe})
            assert not axe,axe
            assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal"
        await ctx.close();await browser.close()
    assert not resultado["errores_js"],resultado["errores_js"]
    (OUT/"hoy-gestos.json").write_text(json.dumps(resultado,ensure_ascii=False,indent=1))
    print("QA hoy-gestos:",len(resultado["controles"]),"controles, 0 infracciones axe, 0 errores JS")
asyncio.run(main())
