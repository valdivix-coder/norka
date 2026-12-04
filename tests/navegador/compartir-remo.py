"""Portada y tarjeta de Remo sin sesión, contra el origen indicado."""
from html.parser import HTMLParser
import json
import os
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from playwright.sync_api import sync_playwright

base = os.environ.get("REMO_QA_URL", "http://localhost:3000").rstrip("/") + "/"
origen = os.environ.get("REMO_QA_ORIGEN", base).rstrip("/") + "/"
agentes = ("WhatsApp/2.26.1.1 A", "facebookexternalhit/1.1", "Mozilla/5.0")


class Etiquetas(HTMLParser):
    def __init__(self):
        super().__init__()
        self.metadatos = {}
        self.en_cabecera = False

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.en_cabecera = True
        if tag == "meta" and self.en_cabecera:
            d = dict(attrs)
            if d.get("property"):
                self.metadatos[d["property"]] = d.get("content")

    def handle_endtag(self, tag):
        if tag == "head":
            self.en_cabecera = False


for agente in agentes:
    with urlopen(Request(base, headers={"User-Agent": agente}), timeout=20) as pagina:
        parser = Etiquetas()
        parser.feed(pagina.read().decode())
        og = parser.metadatos
        assert og["og:title"] == og["og:site_name"] == "Remo", og
        assert og["og:url"].rstrip("/") == origen.rstrip("/"), og
        assert og["og:image"] == urljoin(origen, "/remo-compartir-v1.jpg"), og
        assert (og["og:image:width"], og["og:image:height"]) == ("1200", "630"), og
        with urlopen(Request(urljoin(base, "/remo-compartir-v1.jpg"), headers={"User-Agent": agente}), timeout=20) as imagen:
            assert imagen.headers.get_content_type() == "image/jpeg"
            assert imagen.read(2) == b"\xff\xd8"
with urlopen(urljoin(base, "/manifest.webmanifest"), timeout=20) as respuesta:
    manifiesto = json.load(respuesta)
assert manifiesto["name"] == manifiesto["short_name"] == "Remo"
assert manifiesto["display"] == "standalone"
assert any(icono["purpose"] == "maskable" and icono["sizes"] == "512x512" for icono in manifiesto["icons"])

with sync_playwright() as p:
    navegador = p.chromium.launch(
        executable_path=os.environ.get("REMO_QA_CHROMIUM"),
        args=["--no-sandbox"],
    )
    pagina = navegador.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    for esquema in ("dark", "light"):
        pagina.emulate_media(color_scheme=esquema, reduced_motion="no-preference")
        pagina.goto(base, wait_until="load")
        if esquema == "light":
            pagina.evaluate("document.documentElement.dataset.tema = 'claro'")
        assert pagina.locator('link[rel="apple-touch-icon"]').count()
        assert pagina.context.new_cdp_session(pagina).send("Page.getInstallabilityErrors") == {"installabilityErrors": []}
        escena = pagina.locator('[data-mar="activo"]')
        escena.wait_for()
        isotipo = pagina.locator('[data-dibujo="isotipo"]:visible')
        logo = pagina.locator('[data-dibujo="logotipo"]:visible')
        assert logo.evaluate("(n) => getComputedStyle(n).transform") == "none"
        capas = escena.locator("canvas[data-ola]")
        assert capas.count() == 3
        muestras = capas.evaluate_all("""ns => ns.map((n,i) => {
          const ctx = n.getContext('2d');
          const x = Math.floor(n.width / 2);
          const y = Math.floor([30, 44, 53][i] * n.height / 60);
          const [r,g,b,alpha] = ctx.getImageData(x, y, 1, 1).data;
          return {z: +getComputedStyle(n).zIndex, rgb: [r,g,b], alpha};
        })""")
        assert [c["z"] for c in muestras] == [0, 2, 3], muestras
        for muestra, color in zip(muestras, [[42, 33, 112], [106, 75, 255], [18, 15, 46]]):
            assert muestra["alpha"] > 12, muestras
            assert all(abs(a-b) <= 8 for a,b in zip(muestra["rgb"],color)), muestras
        assert escena.locator("canvas:visible").first.evaluate("n => n.width > 150 && n.height >= 50")
        poses = escena.evaluate("""async e => {
          const frente = e.querySelector('[data-ola=media]');
          const c = frente.getContext('2d');
          const piezas = [...e.querySelectorAll('[data-dibujo="isotipo"] > svg > path')];
          const [sol, vela, casco] = piezas.filter(p => p.getBoundingClientRect().width > 0);
          const matriz = el => new DOMMatrix(getComputedStyle(el).transform);
          const resultado = [];
          for (let i = 0; i < 6; i++) {
            await new Promise(r => setTimeout(r, 135));
            resultado.push([
              e.style.getPropertyValue('--bote-altura'),
              e.style.getPropertyValue('--bote-escora'),
              [...c.getImageData(Math.floor(frente.width / 2), 0, 1, frente.height).data].join(','),
              [matriz(sol).b, matriz(sol).e, matriz(sol).f],
              [matriz(vela).b, matriz(casco).b]
            ]);
          }
          return resultado;
        }""")
        assert len({pose[0] for pose in poses}) > 2
        assert all(abs(float(pose[1].removesuffix("deg"))) <= 3.001 for pose in poses)
        assert len({pose[2] for pose in poses}) > 2
        assert all(pose[3][0] == 0 and abs(pose[3][1]) <= 1.21 for pose in poses)
        assert len({(pose[3][1], pose[3][2]) for pose in poses}) > 2
        assert all(pose[4][0] == pose[4][1] for pose in poses)
        assert any(abs(pose[4][0]) > 0.005 for pose in poses)
        if os.environ.get("REMO_QA_CAPTURAS"):
            pagina.screenshot(path=f"{os.environ['REMO_QA_CAPTURAS']}/remo-mar-{esquema}.png")

        # Al salir de la pantalla el cuadro queda quieto, incluso con sesión activa.
        pagina.evaluate("""() => {
          const espacio = document.createElement('div');
          espacio.style.height = '200vh';
          document.body.append(espacio);
          window.scrollTo(0, document.body.scrollHeight);
        }""")
        pagina.wait_for_timeout(220)
        antes = escena.evaluate("n => n.style.getPropertyValue('--bote-altura')")
        pagina.wait_for_timeout(160)
        assert escena.evaluate("n => n.style.getPropertyValue('--bote-altura')") == antes

        pagina.emulate_media(reduced_motion="reduce")
        pagina.goto(base, wait_until="load")
        quieto = pagina.locator('[data-mar="quieto"]')
        quieto.wait_for()
        assert quieto.evaluate("n => n.style.getPropertyValue('--bote-escora')") == "0.000deg"
        assert isotipo.evaluate("n => [...n.querySelectorAll('svg > path')].every(p => getComputedStyle(p).transform === 'none')")
    respaldo = navegador.new_page(java_script_enabled=False, viewport={"width": 320, "height": 640})
    respaldo.goto(base)
    assert respaldo.locator("canvas:visible").count() == 0
    assert respaldo.locator('svg[viewBox="0 0 280 60"]:visible').count() == 3
    navegador.close()
print("Remo: tarjeta OG, instalación, tres capas coordinadas, pausa y respaldo sin JavaScript verificados.")
