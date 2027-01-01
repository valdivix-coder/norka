"""4.5: Equilibrio con 1, 2, 3 y 6 integrantes, REST sintético. El cálculo se acredita en tests/arnes/equilibrio.test.ts."""
import asyncio,json,os,re,ssl,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright,expect
from servidor_qa import FAMILIAS_EQUILIBRIO,FAMILIA,TOKEN
OUT=Path(os.environ["NORKA_QA_OUT"]);URL=os.environ.get("NORKA_URL","http://127.0.0.1:3191")
assert URL.startswith(("http://127.0.0.1:","http://localhost:")),"Solo QA local"
c=ssl.create_default_context();c.check_hostname=False;c.verify_mode=ssl.CERT_NONE
def base_qa(fam):
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/equilibrio?familia="+fam,context=c) as r:return json.loads(r.read())
async def hasta(condicion):
    for _ in range(80):
        if condicion():return
        await asyncio.sleep(.1)
    raise AssertionError("No llegó al servidor")
def lecturas():
    with urllib.request.urlopen("https://127.0.0.1:3193/qa/lecturas-telefono",context=c) as r:return json.loads(r.read())
CIFRAS={1:["2 h 3 min"],2:["70 %","30 %"],3:["34 %","32 %","34 %"],6:None}
async def main():
    OUT.mkdir(parents=True,exist_ok=True);r={"controles":[],"axe":[],"capturas":[],"errores_js":[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"))
        async def abrir(fam,token):
            ctx=await b.new_context(viewport={"width":360,"height":800},is_mobile=True,has_touch=True,ignore_https_errors=True)
            await ctx.add_cookies([{"name":"norka_sesion","value":token,"url":URL,"httpOnly":True}])
            page=await ctx.new_page();page.on("pageerror",lambda e:r["errores_js"].append(str(e)))
            await page.goto(f"{URL}/familia/{fam}/equilibrio");await expect(page.get_by_role("heading",name="Equilibrio",exact=True)).to_be_visible()
            return ctx,page
        async def revisar(page,nombre):
            for tema in ["oscuro","claro"]:
                await page.evaluate("t=>document.documentElement.dataset.tema=t",tema)
                archivo=f"equilibrio-{nombre}-360-{tema}.png";await page.screenshot(path=str(OUT/archivo),full_page=True);r["capturas"].append(archivo)
                await page.add_script_tag(path=os.environ["NORKA_AXE"])
                axe=await page.evaluate("async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodos:v.nodes.map(n=>n.target)}))")
                r["axe"].append({"caso":nombre,"tema":tema,"violaciones":axe});assert not axe,axe
                assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Desbordamiento horizontal "+nombre
            await page.evaluate("document.documentElement.dataset.tema='oscuro'")
        for n,(fam,token) in sorted(FAMILIAS_EQUILIBRIO.items()):
            ctx,page=await abrir(fam,token)
            cifras=page.locator("[data-reparto] strong");corresponsables=4 if n==6 else n
            await expect(cifras).to_have_count(corresponsables)
            if CIFRAS[n]:await expect(cifras).to_have_text(CIFRAS[n])
            else:assert sum(int(t.split()[0]) for t in await cifras.all_text_contents())==100
            await expect(page.locator("[data-acordado]")).to_have_count(corresponsables-1)
            await expect(page.get_by_text("Acordado:")).to_have_count(0 if n==1 else 1)
            await expect(page.get_by_role("heading",name="Aporte de apoyos")).to_have_count(1 if n==6 else 0)
            texto=(await page.locator("main").inner_text()).lower()
            for mala in ["debe ","le falta","menos que","más que","presupuesto","$"]:assert mala not in texto,mala
            await revisar(page,f"{n}-integrantes");r["controles"].append(f"{n} integrantes: cifras, marcas, axe 0 y sin desbordamiento")
            if n==2:
                await expect(page.get_by_text("Acordado: 50 / 50 · margen de 10 %",exact=True)).to_be_visible()
                await expect(page.get_by_text("Este mes, el reparto se alejó de lo acordado.",exact=True)).to_be_visible()
                await expect(page.get_by_text("1 tarea hecha no tiene tiempo estimado.")).to_be_visible()
                # La marca queda en la mitad de la barra y mide 3 × 28 px.
                m=await page.locator("[data-acordado]").evaluate("n=>{const a=n.getBoundingClientRect(),b=n.parentElement.getBoundingClientRect();return [a.width,a.height,(a.left+a.width/2-b.left)/b.width]}")
                assert m[:2]==[3,28] and abs(m[2]-.5)<.01,m
            await expect(page.locator("[data-sugerencia]")).to_have_count(1 if n==2 else 0)
            if n==3:await expect(page.get_by_text("El reparto está dentro de lo que acordaron.",exact=True)).to_be_visible()
            await ctx.close()
        # Cabecera: mientras se recoge, el logotipo y el título nunca se ven a la vez.
        ctx,page=await abrir(*FAMILIAS_EQUILIBRIO[2]);vistos=set()
        for y in range(0,61,4):
            await page.evaluate("y=>scrollTo({top:y,behavior:'instant'})",y);await page.wait_for_timeout(40)
            logo,titulo=await page.evaluate("()=>['[class*=logoCabecera]','[class*=marcaRecogida]'].map(q=>Number(getComputedStyle(document.querySelector(q)).opacity))")
            assert min(logo,titulo)==0,(y,logo,titulo);vistos|={"logo"}if logo==1 else {"titulo"}if titulo==1 else set()
        assert vistos=={"logo","titulo"},vistos;await ctx.close()
        # 4.6: una sola sugerencia, con «Ahora no» (botón y gesto), «Deshacer» y «Proponer», que nunca cambia el titular.
        fam,token=FAMILIAS_EQUILIBRIO[2];ctx,page=await abrir(fam,token)
        idea=page.locator("[data-sugerencia]");aviso=page.locator("[data-aviso-equilibrio]")
        frase=idea.get_by_text("Traspasar QA colaciones a QA Luz acercaría el reparto a lo acordado.",exact=True);await expect(frase).to_be_visible()
        boton=await idea.get_by_role("button",name="Proponer",exact=True).evaluate("n=>[getComputedStyle(n).backgroundColor,getComputedStyle(n).color]")
        assert boton==["rgb(11, 10, 26)","rgb(244, 242, 255)"],boton
        await idea.get_by_role("button",name="Ahora no",exact=True).click();await expect(idea).to_have_count(0)
        await aviso.get_by_role("button",name="Deshacer").click();await expect(frase).to_be_visible()
        caja=await frase.bounding_box();y=caja["y"]+caja["height"]/2;x=caja["x"]+caja["width"]-10
        await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-120,y,steps=6);await page.mouse.move(x-230,y,steps=6);await page.mouse.up()
        await expect(idea).to_have_count(0);await page.reload();await expect(page.locator("[data-reparto]")).to_be_visible();await expect(idea).to_have_count(0)
        await page.evaluate("localStorage.clear()");await page.reload()
        await idea.get_by_role("button",name="Proponer",exact=True).click()
        await expect(aviso).to_contain_text("Propusiste QA colaciones a QA Luz");await aviso.get_by_role("button",name="Deshacer").click()
        await idea.get_by_role("button",name="Proponer",exact=True).click();await expect(idea.get_by_text("Propuesta enviada a QA Luz.")).to_be_visible()
        await hasta(lambda:len(base_qa(fam)["propuestas"])==1);d=base_qa(fam)
        assert d["propuestas"][0]["tipo"]=="cambio_titular" and next(x for x in d["responsabilidades"] if x["titulo"]=="QA colaciones")["titular_id"]==d["propuestas"][0]["de_id"]
        await page.reload();await expect(idea).to_have_attribute("data-sugerencia","espera");await expect(idea.get_by_role("button")).to_have_count(0)
        r["controles"].append("Sugerencia: Ahora no con botón y gesto, Deshacer, y Proponer sin cambiar el titular");await ctx.close()
        # Elegir titular: la sugerencia es solo la opción marcada; para otra persona es una propuesta.
        fam,token=FAMILIAS_EQUILIBRIO[2];ctx,page=await abrir(fam,token)
        medicos=page.get_by_role("button",name="Elegir titular: QA controles médicos",exact=True);basura=page.get_by_role("button",name="Elegir titular: QA basura y reciclaje",exact=True)
        aviso=page.locator("[data-aviso-equilibrio]");hoja=page.get_by_role("dialog")
        await medicos.click()
        await expect(hoja.get_by_role("button",name="QA Luz",exact=True)).to_have_attribute("aria-pressed","true")
        await expect(hoja.get_by_text("Será titular cuando acepte.")).to_be_visible()
        await page.wait_for_timeout(400);await revisar(page,"elegir")
        await hoja.get_by_role("button",name="Proponer a QA Luz",exact=True).click()
        await expect(aviso).to_contain_text("Propusiste QA controles médicos a QA Luz")
        await expect(page.get_by_text("Propuesta enviada a QA Luz.")).to_have_count(2)
        await aviso.get_by_role("button",name="Deshacer").click()
        await expect(medicos).to_be_visible();await page.wait_for_timeout(5500)
        assert len(base_qa(fam)["propuestas"])==1,"Deshacer no evitó el envío"
        r["controles"].append("Deshacer: no se envía ninguna propuesta")
        await medicos.click();await hoja.get_by_role("button",name="Proponer a QA Luz",exact=True).click()
        await hasta(lambda:len(base_qa(fam)["propuestas"])==2)
        titular=lambda t:next(x["titular_id"] for x in base_qa(fam)["responsabilidades"] if x["titulo"]==t)
        assert titular("QA controles médicos") is None,"Proponer cambió el titular"
        await page.reload();await expect(page.get_by_text("Propuesta enviada a QA Luz.")).to_have_count(2);await expect(medicos).to_have_count(0)
        r["controles"].append("Proponer: una propuesta, el titular no cambia y no se vuelve a ofrecer")
        # 4.8: si lo declina, la sugerencia no vuelve y proponer lo mismo dice desde cuándo se puede. No se envía otra propuesta.
        await ctx.request.post("https://127.0.0.1:3193/qa/declinar?familia="+fam,data={});await page.reload()
        await expect(medicos).to_be_visible();await expect(page.get_by_text("Traspasar QA colaciones a QA Luz")).to_have_count(0)
        await medicos.click();await hoja.get_by_role("button",name="Proponer a QA Luz",exact=True).click()
        await expect(aviso).to_contain_text("Puedes volver a proponerlo desde el ",timeout=9000)
        await expect(medicos).to_be_visible();assert len(base_qa(fam)["propuestas"])==2;await page.screenshot(path=str(OUT/"equilibrio-48-pausa-360.png"))
        r["controles"].append("Lo declinado descansa: no se vuelve a sugerir ni a enviar")
        # Conmigo: rige enseguida. Sin conexión se dice y se puede reintentar.
        await basura.click();await hoja.get_by_role("button",name="QA Mar (tú)",exact=True).click()
        await hoja.get_by_role("button",name="Quedar como titular",exact=True).click()
        await expect(aviso).to_contain_text("Quedaste como titular de QA basura y reciclaje")
        foco=await page.evaluate("document.activeElement.id");assert foco.startswith("fila-"),foco
        await ctx.set_offline(True)
        await expect(aviso).to_contain_text("Sin conexión. No se guardó.",timeout=8000);await expect(basura).to_be_visible()
        await ctx.set_offline(False);await aviso.get_by_role("button",name="Reintentar").click()
        # Salir de la pantalla envía lo pendiente de inmediato.
        await page.get_by_role("navigation",name="Navegación principal").get_by_role("link",name="Familia",exact=True).click()
        await hasta(lambda:titular("QA basura y reciclaje") is not None)
        await page.goto(f"{URL}/familia/{fam}/equilibrio");await expect(page.get_by_text("QA basura y reciclaje")).to_have_count(0)
        r["controles"].append("Quedar como titular: foco, sin conexión, reintento y envío al salir")
        await ctx.close()
        # «Cambiar lo acordado»: propuesta en una hoja, retirar, y responder la de otra persona desde Avisos.
        ctx,page=await abrir(fam,token);zona=page.locator("#acuerdo");hoja=page.get_by_role("dialog")
        cambiar=zona.get_by_role("button",name="Cambiar lo acordado",exact=True);await cambiar.click()
        enviar=hoja.get_by_role("button",name="Proponer este acuerdo",exact=True);await expect(enviar).to_be_disabled()
        # La división se arrastra con el dedo de 5 en 5, también con las flechas; escribiendo se elige cualquier número; la suma siempre es 100.
        pista=hoja.locator("[data-pista]");mar=hoja.get_by_label("QA Mar",exact=True);luz=hoja.get_by_label("QA Luz",exact=True)
        division=hoja.get_by_role("slider",name="Reparto entre QA Mar y QA Luz",exact=True);await expect(division).to_have_value("50")
        await page.wait_for_timeout(400);k=await pista.bounding_box();assert k["height"]>=44,k
        x=lambda n:k["x"]+k["width"]*n/100
        y=k["y"]+k["height"]/2;await page.mouse.move(x(50),y);await page.mouse.down()
        await page.evaluate("()=>{window.pulsos=[];Object.defineProperty(navigator,'vibrate',{configurable:true,value:n=>{window.pulsos.push(n);return true}})}")
        for n in (54,61,69,71):await page.mouse.move(x(n),y);await page.wait_for_timeout(80)
        await expect(mar).to_have_value("70");await expect(luz).to_have_value("30");await page.mouse.up()
        # Un pulso de 10 ms por escalón: 55, 60 y 70. Dentro del mismo escalón no se repite.
        assert await page.evaluate("window.pulsos")==[10,10,10],await page.evaluate("window.pulsos")
        await page.mouse.move(x(20),y);await expect(mar).to_have_value("70")
        await page.touchscreen.tap(x(41),y);await expect(mar).to_have_value("40");await expect(luz).to_have_value("60")
        await division.press("ArrowRight");await expect(mar).to_have_value("45");await expect(luz).to_have_value("55")
        await expect(division).to_have_attribute("aria-valuetext","QA Mar 45 %, QA Luz 55 %")
        await mar.fill("41");await expect(luz).to_have_value("59");await division.press("ArrowLeft");await expect(mar).to_have_value("40")
        await mar.fill("50");await expect(luz).to_have_value("50");await expect(enviar).to_be_disabled()
        await page.touchscreen.tap(x(55),y)
        await expect(hoja.get_by_label("QA Mar",exact=True)).to_have_value("55");await expect(hoja.get_by_label("QA Luz",exact=True)).to_have_value("45")
        await page.wait_for_timeout(400);await revisar(page,"acuerdo");antes=lecturas();await enviar.click()
        await expect(zona.get_by_text("Propusiste un cambio.")).to_be_visible();await expect(zona.get_by_text("QA Mar 55 % · QA Luz 45 %")).to_be_visible()
        # El aviso a la otra persona sale al guardar, sin esperar el proceso de cada minuto.
        await hasta(lambda:lecturas()>antes)
        await expect(page.get_by_text("Acordado: 50 / 50 · margen de 10 %",exact=True)).to_be_visible()
        await zona.get_by_role("button",name="Retirar propuesta",exact=True).click();await expect(zona.get_by_role("status")).to_contain_text("Retiraste la propuesta")
        await expect(cambiar).to_be_visible(timeout=9000)
        # Lo mismo, recién declinado, descansa: se dice desde cuándo, sin error y sin enviarlo. Otro reparto sí se puede.
        async def proponer(n):
            await cambiar.click();await hoja.get_by_label("QA Mar",exact=True).fill(n);await enviar.click()
        await proponer("55");await expect(zona.get_by_text("Propusiste un cambio.")).to_be_visible()
        await ctx.request.post("https://127.0.0.1:3193/qa/acuerdo?declinar&familia="+fam,data={});await page.reload();await expect(cambiar).to_be_visible()
        await proponer("55");await expect(page.get_by_text(re.compile(r"^Puedes volver a proponer este reparto desde el \d+ de [a-z]+\.$"))).to_be_visible();await expect(hoja).to_have_count(0)
        await expect(zona.get_by_text("Propusiste un cambio.")).to_have_count(0);await revisar(page,"acuerdo-en-pausa")
        await proponer("60");await expect(zona.get_by_text("Propusiste un cambio.")).to_be_visible()
        await zona.get_by_role("button",name="Retirar propuesta",exact=True).click();await expect(zona.get_by_role("status")).to_contain_text("Retiraste la propuesta");await expect(cambiar).to_be_visible(timeout=9000)
        r["controles"].append("Cambiar lo acordado: el mismo reparto declinado descansa y otro no")
        async def propone():await ctx.request.post("https://127.0.0.1:3193/qa/acuerdo?familia="+fam,data={})
        await propone();await page.goto(f"{URL}/familia/{fam}/avisos")
        await expect(page.get_by_text("QA Luz propone cambiar lo acordado")).to_be_visible();await page.get_by_role("link",name="Ver en Equilibrio",exact=True).click()
        # Se abre la propuesta en una hoja, sin bajar a buscarla. Cerrada, sigue en su sección.
        await expect(hoja.get_by_text("QA Luz propone un cambio.")).to_be_visible();await expect(hoja.get_by_role("button",name="Aceptar el cambio",exact=True)).to_be_in_viewport(ratio=1);assert "#" not in page.url
        await revisar(page,"acuerdo-desde-aviso");await hoja.get_by_role("button",name="Cerrar",exact=True).click();await expect(hoja).to_have_count(0);await expect(zona.get_by_text("QA Luz propone un cambio.")).to_be_visible()
        await zona.get_by_role("button",name="Aceptar el cambio",exact=True).click();await zona.get_by_role("button",name="Deshacer",exact=True).click()
        await page.wait_for_timeout(5500);await expect(page.get_by_text("Acordado: 50 / 50 · margen de 10 %",exact=True)).to_be_visible()
        await zona.get_by_role("button",name="Declinar",exact=True).click();await expect(cambiar).to_be_visible(timeout=9000)
        await expect(page.get_by_text("Acordado: 50 / 50 · margen de 10 %",exact=True)).to_be_visible()
        # Con Equilibrio abierto, la propuesta aparece al llegar el aviso al teléfono, sin recargar.
        await propone();await expect(zona.get_by_text("QA Luz propone un cambio.")).to_have_count(0)
        await page.evaluate("navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{tipo:'AVISO_NUEVO'}}))")
        await expect(zona.get_by_text("QA Luz propone un cambio.")).to_be_visible();await expect(page.get_by_role("link",name=re.compile("sin leer"))).to_be_visible()
        # Lo que abre el aviso del teléfono: la propuesta con sus botones a la vista.
        await page.goto("about:blank");await page.goto(f"{URL}/familia/{fam}/equilibrio#acuerdo");aceptar=hoja.get_by_role("button",name="Aceptar el cambio",exact=True)
        await expect(aceptar).to_be_in_viewport(ratio=1);await expect(hoja.get_by_role("button",name="Declinar",exact=True)).to_be_in_viewport(ratio=1);await page.wait_for_timeout(400);await page.screenshot(path=str(OUT/"equilibrio-desde-aviso-360.png"));await aceptar.click()
        await expect(hoja).to_have_count(0);await expect(zona.get_by_role("button",name="Deshacer",exact=True)).to_be_in_viewport(ratio=1)
        await expect(page.get_by_text("Acordado: 40 / 60 · margen de 10 %",exact=True)).to_be_visible(timeout=9000)
        r["controles"].append("Cambiar lo acordado: proponer, retirar, abrir desde Avisos, deshacer, declinar y aceptar");await ctx.close()
        # Con tres, cada parte va por separado y hay que sumar 100.
        ctx,page=await abrir(*FAMILIAS_EQUILIBRIO[3]);await page.get_by_role("button",name="Cambiar lo acordado",exact=True).click();hoja=page.get_by_role("dialog")
        await hoja.get_by_label("QA Mar",exact=True).fill("40");await expect(hoja.get_by_text("Suma 106 %. Tiene que sumar 100 %.")).to_be_visible();await expect(hoja.get_by_role("button",name="Proponer este acuerdo")).to_be_disabled()
        await hoja.get_by_label("QA Luz",exact=True).fill("27");await expect(hoja.get_by_role("button",name="Proponer este acuerdo")).to_be_enabled()
        # Arrastrar solo mueve lo de las dos personas vecinas: la tercera no cambia y la suma sigue en 100.
        await page.wait_for_timeout(400);k=await hoja.locator("[data-pista]").bounding_box();await page.touchscreen.tap(k["x"]+k["width"]*.5,k["y"]+20)
        await expect(hoja.get_by_label("QA Mar",exact=True)).to_have_value("50");await expect(hoja.get_by_label("QA Luz",exact=True)).to_have_value("17")
        assert await hoja.get_by_role("slider").count()==2;await expect(hoja.get_by_role("button",name="Proponer este acuerdo")).to_be_enabled()
        await page.wait_for_timeout(300);await revisar(page,"acuerdo-tres")
        r["controles"].append("Con tres personas: la suma debe ser 100");await ctx.close()
        ctx,page=await abrir(*FAMILIAS_EQUILIBRIO[1]);await expect(page.locator("#acuerdo")).to_have_count(0);await ctx.close()
        # El color de cada persona sale de su perfil: uno de los ocho de la guía. La inicial muestra cuál usa la otra persona.
        fam,token=FAMILIAS_EQUILIBRIO[2];ctx,page=await abrir(fam,token);tramo=page.locator("#acuerdo [style*='--tramo']").first;antes=await tramo.evaluate("n=>getComputedStyle(n).backgroundColor")
        await page.goto(f"{URL}/familia/{fam}/perfil");grupo=page.get_by_role("group",name="Color",exact=True);oculto=page.locator("input[name=color]")
        await expect(grupo.get_by_role("button")).to_have_count(8);await expect(grupo.get_by_role("button",pressed=True)).to_have_count(1)
        await expect(grupo.get_by_role("button",name="Celeste, lo usa QA Luz",exact=True)).to_be_visible()
        for circulo in await grupo.get_by_role("button").all():
            k=await circulo.bounding_box();assert k["width"]>=44 and k["height"]>=44,k
        await grupo.get_by_role("button",name="Turquesa",exact=True).click();await expect(oculto).to_have_value("persona-7")
        await revisar(page,"perfil-color")
        await page.get_by_role("button",name="Guardar",exact=True).last.click();await expect(page).to_have_url(re.compile("guardado=1$"));await expect(page.get_by_text("Guardado.",exact=True)).to_be_visible();await expect(oculto).to_have_value("persona-7")
        await page.goto(f"{URL}/familia/{fam}/equilibrio");await page.wait_for_timeout(400);assert await tramo.evaluate("n=>getComputedStyle(n).backgroundColor")!=antes
        await revisar(page,"color-perfil")
        r["controles"].append("Color de la guía elegido en el perfil; se ve en Equilibrio");await ctx.close()
        # §7.1: al activar una plantilla, la persona que acercaría el reparto aparece ya marcada; nada se activa sin tocar.
        ctx,page=await abrir(*FAMILIAS_EQUILIBRIO[3]);fam=FAMILIAS_EQUILIBRIO[3][0];antes=len(base_qa(fam)["responsabilidades"])
        await page.goto(f"{URL}/familia/{fam}/plantillas");fila=page.locator('[data-plantilla="hogar.aseo"]').first
        activar=fila.get_by_role("button",name="Activar Aseo para El hogar",exact=True);await activar.click()
        ayuda="Si se hace cargo QA Luz, el reparto se acerca a lo acordado."
        await expect(fila.get_by_text(ayuda,exact=True)).to_be_visible()
        luz=fila.get_by_role("button",name="QA Luz",exact=True);await expect(luz).to_have_accessible_description(ayuda)
        fondo=lambda b:b.evaluate("n=>getComputedStyle(n).backgroundColor")
        assert await fondo(luz)!=await fondo(fila.get_by_role("button",name="Yo",exact=True))
        assert len(base_qa(fam)["responsabilidades"])==antes
        await page.wait_for_timeout(300);await revisar(page,"plantilla-sugerida")
        await fila.get_by_role("button",name="Yo",exact=True).click();await expect(fila.get_by_role("status")).to_have_text("Titular: QA Mar")
        # Lo mismo en las plantillas propias, desde la ficha.
        await page.goto(f"{URL}/familia/{fam}");await page.get_by_role("link",name="QA Emilia",exact=True).click();await page.get_by_role("button",name="Salud",exact=True).first.click()
        await page.get_by_role("button",name="Responsabilidad: QA colaciones",exact=True).click();hoja=page.get_by_role("dialog")
        await hoja.get_by_role("button",name="Guardar como plantilla propia",exact=True).click();await expect(hoja.get_by_role("status")).to_contain_text("Cambio guardado")
        await hoja.get_by_role("button",name="Cerrar",exact=True).click();await page.get_by_role("button",name="Usar plantilla: QA colaciones",exact=True).click()
        await expect(page.get_by_text(ayuda,exact=True)).to_be_visible();luz=page.get_by_role("button",name="QA Luz",exact=True);await expect(luz).to_have_accessible_description(ayuda)
        assert await fondo(luz)!=await fondo(page.get_by_role("button",name="Sin titular",exact=True))
        await page.wait_for_timeout(300);await revisar(page,"plantilla-propia-sugerida")
        r["controles"].append("Plantillas: titular sugerido marcado, con explicación y se cambia con un toque");await ctx.close()
        ctx,page=await abrir(*FAMILIAS_EQUILIBRIO[1]);await page.goto(f"{URL}/familia/{FAMILIAS_EQUILIBRIO[1][0]}/plantillas")
        await expect(page.get_by_role("heading",name="Plantillas",exact=True)).to_be_visible();await expect(page.get_by_text("se acerca a lo acordado")).to_have_count(0);await ctx.close()
        # La captura sin conexión no se anuncia cuando está lista; si no se pudo preparar, sí se avisa.
        ctx=await b.new_context(viewport={"width":360,"height":800},ignore_https_errors=True,service_workers="block")
        await ctx.add_cookies([{"name":"norka_sesion","value":FAMILIAS_EQUILIBRIO[2][1],"url":URL,"httpOnly":True}]);page=await ctx.new_page()
        await page.goto(f"{URL}/familia/{FAMILIAS_EQUILIBRIO[2][0]}/equilibrio");await expect(page.get_by_text("No se pudo preparar la captura sin conexión.")).to_be_visible(timeout=20000)
        r["controles"].append("Captura sin conexión: solo se avisa si no se pudo preparar");await ctx.close()
        # Sin tareas hechas: estado vacío.
        ctx,page=await abrir(FAMILIA,TOKEN);await expect(page.locator("#contenido").get_by_text("Cada familia acuerda su reparto.")).to_be_visible();await expect(page.locator("[data-reparto]")).to_have_count(0)
        r["controles"].append("Sin tareas hechas: estado vacío");await ctx.close();await b.close()
    assert not r["errores_js"],r["errores_js"]
    (OUT/"equilibrio.json").write_text(json.dumps(r,ensure_ascii=False,indent=1));print(json.dumps(r["controles"],ensure_ascii=False,indent=1))
asyncio.run(main())
