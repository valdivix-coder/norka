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
        assert pagina.locator('link[rel="apple-touch-icon"]').count()
        assert pagina.context.new_cdp_session(pagina).send("Page.getInstallabilityErrors") == {"installabilityErrors": []}
        isotipo = pagina.locator('[data-dibujo="isotipo"]:visible')
        logo = pagina.locator('[data-dibujo="logotipo"]:visible')
        assert logo.evaluate("(n) => n.getAnimations({subtree: true}).length") == 0
        poses = isotipo.evaluate("""n => {
          const animaciones = n.getAnimations({subtree: true});
          if (animaciones.length !== 2 || animaciones.some(a => a.effect.getTiming().iterations !== Infinity))
            throw new Error('Solo el isotipo debe tener una animación continua');
          animaciones.forEach(a => a.pause());
          return [0, 1250, 2500, 4999, 5000].map(t => {
            animaciones.forEach(a => a.currentTime = t);
            const s = getComputedStyle(n);
            return [s.transform, getComputedStyle(n.querySelector("svg")).transform];
          });
        }""")
        assert poses[0] == poses[-1] and poses[0] != poses[1] and poses[1] != poses[2], poses
        assert pagina.locator("[data-ola]").count() == 3
        olas = pagina.locator("[data-ola]").evaluate_all("""ns => ns.map(n => {
          const [a] = n.getAnimations();
          if (!a || a.effect.getTiming().iterations !== Infinity) return [];
          a.pause();
          const periodo = a.effect.getTiming().duration;
          return [0, periodo / 2, periodo].map(t => {
            a.currentTime = t;
            return getComputedStyle(n).transform;
          });
        })""")
        assert all(len(fases) == 3 and fases[0] == fases[2] and fases[0] != fases[1] for fases in olas), olas
        pagina.emulate_media(reduced_motion="reduce")
        pagina.reload(wait_until="load")
        assert isotipo.evaluate("""n => {
          return [n, n.querySelector("svg")].map(e => getComputedStyle(e).animationName);
        }""") == ["none", "none"]
        assert pagina.locator("[data-ola]").evaluate_all(
            "ns => ns.map(n => getComputedStyle(n).animationName)"
        ) == ["none", "none", "none"]
    navegador.close()
print("Remo: tarjeta OG sin sesión, manifest instalable y vaivén accesible verificados.")
