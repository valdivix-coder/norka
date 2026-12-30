"""Pantalla real de Equilibrio para la prueba 4.7: parte-1, parte-2 y parte-3 en NORKA_QA_OUT. Se corre con SERVIDOR=herramientas/prueba-4-7/servidor.py."""
import asyncio,os
from playwright.async_api import async_playwright
import servidor
O=os.environ["NORKA_QA_OUT"];U=os.environ["NORKA_URL"]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("REMO_QA_CHROMIUM"));familia,token=servidor.q.FAMILIAS_EQUILIBRIO[2]
        c=await b.new_context(viewport={"width":390,"height":760},device_scale_factor=2,is_mobile=True,has_touch=True,ignore_https_errors=True,locale="es-CL")
        await c.add_cookies([{"name":"norka_sesion","value":token,"url":U,"httpOnly":True}])
        g=await c.new_page();await g.goto(f"{U}/familia/{familia}/equilibrio");await g.get_by_role("heading",name="Equilibrio",exact=True).wait_for();await g.wait_for_timeout(1500)
        # La pantalla entera, en tres partes que se leen a tamaño real: cada una empieza en un título.
        await g.set_viewport_size({"width":390,"height":await g.evaluate("document.documentElement.scrollHeight")});await g.wait_for_timeout(700)
        y=[0]+[int((await g.get_by_role("heading",name=t,exact=True).bounding_box())["y"])-18 for t in ("Por ámbito","Responsabilidades sin titular")]
        ultimo=await g.get_by_role("button",name="Cambiar lo acordado",exact=True).bounding_box();y.append(int(ultimo["y"]+ultimo["height"])+28)
        for n,(a,b) in enumerate(zip(y,y[1:]),1):await g.screenshot(path=f"{O}/parte-{n}.png",clip={"x":0,"y":a,"width":390,"height":b-a})
        await g.screenshot(path=O+"/completa.png",clip={"x":0,"y":0,"width":390,"height":y[-1]})
        print("cortes",y)
asyncio.run(main())
