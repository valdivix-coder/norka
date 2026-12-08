"""Ensayo suplementario local. Perfil iPhone 13, escritura controlada y reconocimiento falso.
Las cifras no acreditan MEDICION-2-9 v2: no ejecuta iOS, micrófono ni arranque de PWA reales.
Uso con servidor_qa y Next locales: NORKA_URL, NORKA_QA_OUT y opcional REMO_QA_CHROMIUM.
"""
import asyncio
import json
import os
import re
from pathlib import Path
from statistics import median
from urllib.parse import urlsplit
from playwright.async_api import async_playwright, expect
from servidor_qa import FAMILIA, TOKEN

URL = os.environ["NORKA_URL"]
assert urlsplit(URL).hostname in ("127.0.0.1", "localhost"), "Solo backend ficticio local"
OUT = Path(os.environ.get("NORKA_QA_OUT", "/tmp/remo-medicion-sintetica"))
BASE = URL + "/familia/" + FAMILIA + "/hoy"
VOZ = """window.SpeechRecognition = class {
 start() { this.onstart?.(); }
 stop() {
   this.onresult({results: [[{transcript: window.fraseVoz}]]});
   this.onend();
 }
 abort() {}
};"""


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        motor = os.environ.get("REMO_QA_MOTOR", "chromium")
        navegador = getattr(p, motor)
        opciones = {}
        if motor == "chromium" and os.environ.get("REMO_QA_CHROMIUM"):
            opciones["executable_path"] = os.environ["REMO_QA_CHROMIUM"]
        browser = await navegador.launch(**opciones)
        perfil = dict(p.devices["iPhone 13"])
        perfil.pop("default_browser_type", None)
        ctx = await browser.new_context(**perfil, locale="es-CL", timezone_id="America/Santiago")
        await ctx.add_cookies([{"name": "norka_sesion", "value": TOKEN, "url": URL, "httpOnly": True}])
        await ctx.add_init_script(VOZ)
        # Solo se permiten recursos del equipo de pruebas.
        async def red(route):
            if urlsplit(route.request.url).hostname in ("localhost", "127.0.0.1"):
                await route.continue_()
            else:
                await route.abort()
        await ctx.route("http**/*", red)
        page = await ctx.new_page()
        await page.goto(URL + "/cuenta?medir=1")
        version = await page.get_by_text(re.compile(r"^v\d")).inner_text()
        report = {
            "uso": "Suplementario; no aceptación A1",
            "codigo": os.environ.get("REMO_QA_REVISION"),
            "version_visible": version,
            "motor": motor,
            "perfil": "iPhone 13 emulado",
            "pantalla": perfil["viewport"],
            "backend": "servidor_qa local, familia ficticia",
            "escritura_programada_ms_por_tecla": 100,
            "voz": "transcripción inyectada; espera programada de 5 s tras inicio",
            "inicio_caliente": "visibilitychange visible disparado por el ensayo",
            "inicio_frio": "pestaña nueva; proceso del navegador compartido",
            "intentos": [],
        }
        for grupo in ("caliente_sintetico", "frio_sintetico", "voz_sintetica"):
            for n in range(1, 4):
                intento = {"grupo": grupo, "intento": n}
                try:
                    if grupo == "frio_sintetico":
                        await page.close()
                        page = await ctx.new_page()
                        await page.goto(URL + "/?medir=1")
                    else:
                        await page.goto(BASE + "?medir=1")
                    await expect(page.get_by_role("heading", name="Hoy", exact=True)).to_be_visible()
                    if grupo == "caliente_sintetico":
                        await page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
                    boton = page.get_by_role("navigation", name="Navegación principal").get_by_role("button", name="Capturar", exact=True)
                    if grupo == "voz_sintetica":
                        await page.evaluate("(t)=>window.fraseVoz=t", f"Guardar la idea ficticia número {n} para revisar")
                        await boton.hover()
                        await page.mouse.down()
                        await expect(boton).to_have_attribute("data-grabando", "true")
                        await page.wait_for_timeout(5000)
                        await page.mouse.up()
                        medida = page.get_by_text("Medición: presionar", exact=False)
                    else:
                        await boton.click()
                        campo = page.get_by_role("textbox", name="Escribe lo que quieres recordar.")
                        await expect(campo).to_be_focused()
                        await campo.press_sequentially("Comprar pan", delay=100)
                        await page.get_by_role("button", name="Enviar", exact=True).click()
                        medida = page.get_by_text("Medición: total", exact=False)
                    await expect(medida).to_be_visible()
                    recibo = await medida.inner_text()
                    valores = [float(x.replace(",", ".")) for x in re.findall(r"(\d+(?:,\d+)?) s", recibo)]
                    assert len(valores) == (1 if grupo == "voz_sintetica" else 3), recibo
                    intento.update({"estado": "completado", "recibo": recibo, "segundos": valores})
                    await page.screenshot(path=str(OUT / f"{grupo}-{n}.png"), full_page=True)
                except Exception as error:
                    intento.update({"estado": "fallo", "error": str(error).splitlines()[0]})
                report["intentos"].append(intento)
                print(json.dumps(intento, ensure_ascii=False), flush=True)
        report["completados"] = sum(x["estado"] == "completado" for x in report["intentos"])
        report["medianas_sinteticas"] = {}
        for grupo in ("caliente_sintetico", "frio_sintetico", "voz_sintetica"):
            filas = [x for x in report["intentos"] if x["grupo"] == grupo]
            if all(x["estado"] == "completado" for x in filas):
                report["medianas_sinteticas"][grupo] = [
                    median(x["segundos"][i] for x in filas) for i in range(len(filas[0]["segundos"]))
                ]
        (OUT / "resultados.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        await browser.close()
        assert report["completados"] == 9, "Ver todos los intentos en resultados.json"


asyncio.run(main())
