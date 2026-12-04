"""Genera la tarjeta de Remo 4.0, A.4 (requiere fontTools, Pillow e Inkscape)."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RAIZ = Path(__file__).resolve().parent.parent
MARCA = RAIZ / "src/components/marca"
NOCHE, TEXTO, TRAZO, PUNTO = "#0B0A1A", "#F4F2FF", "#A594FF", "#C8F135"


def pieza(archivo, x, y, ancho, alto):
    return (MARCA / archivo).read_text().replace(
        "<svg ", f'<svg x="{x}" y="{y}" width="{ancho}" height="{alto}" ', 1
    ).replace("LETRAS", TEXTO).replace("TRAZO", TRAZO).replace(
        "PUNTO", PUNTO
    ).replace("VELA", TEXTO).replace("CASCO", TRAZO).replace("HORIZONTE", PUNTO)


def descriptor(texto, base, font, escala):
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    nombres = [cmap[ord(letra)] for letra in texto]
    avance = sum(glyphs[nombre].width for nombre in nombres)
    x = 0
    trazos = []
    for nombre in nombres:
        pen = SVGPathPen(glyphs)
        glyphs[nombre].draw(pen)
        d = pen.getCommands()
        if d:
            trazos.append(f'<path d="{d}" transform="translate({x} 0)"/>')
        x += glyphs[nombre].width
    inicio = 600 - avance * escala / 2
    return f'<g fill="{TEXTO}" opacity=".86" transform="translate({inicio} {base}) scale({escala} {-escala})">' + "".join(trazos) + "</g>"


def main():
    font = instantiateVariableFont(TTFont(RAIZ / "public/fuentes/figtree.ttf"), {"wght": 500})
    escala = 40 / font["head"].unitsPerEm
    # §3.7: x=72; altura óptica de Horizonte 1,5x; separación 0,6x.
    iso = 108 / 56.12
    logo = 72 / 60
    ancho = 77.28 * iso + 0.6 * 72 + 288 * logo
    inicio = (1200 - ancho) / 2
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <defs><radialGradient id="luz" cx="0%" cy="0%" r="100%">
        <stop stop-color="#6A4BFF" stop-opacity=".42"/>
        <stop offset="1" stop-color="#6A4BFF" stop-opacity="0"/>
      </radialGradient></defs>
      <rect width="1200" height="630" fill="{NOCHE}"/>
      <rect width="1200" height="630" fill="url(#luz)"/>
      {pieza("isotipo-horizonte.svg", inicio - 10.35 * iso, 270 - 46.01 * iso, 96 * iso, 96 * iso)}
      {pieza("logotipo.svg", inicio + 77.28 * iso + 0.6 * 72, 270 - 38 * logo, 288 * logo, 76 * logo)}
      {descriptor("Lo que la familia tiene que hacer,", 379, font, escala)}
      {descriptor("en un solo lugar.", 427, font, escala)}
    </svg>'''
    with TemporaryDirectory(prefix="remo-compartir-") as temporal:
        archivo = Path(temporal) / "tarjeta.svg"
        archivo.write_text(svg)
        png = archivo.with_suffix(".png")
        subprocess.run(
            ["inkscape", str(archivo), "--export-filename=" + str(png)],
            check=True,
        )
        with Image.open(png) as imagen:
            imagen.convert("RGB").save(RAIZ / "public/remo-compartir-v1.jpg", quality=92, optimize=True)


if __name__ == "__main__":
    main()
