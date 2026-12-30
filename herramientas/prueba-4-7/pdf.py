"""El PDF que recibe cada persona de la prueba 4.7: python3 pdf.py <carpeta con parte-1..3.png> <salida.pdf>. Vuelva a tomar la pantalla con foto.py si Equilibrio cambia."""
import asyncio,io,struct,sys
from pathlib import Path
from playwright.async_api import async_playwright
from pypdf import PdfReader,PdfWriter
R=Path(__file__).resolve().parents[2];fotos,salida=Path(sys.argv[1]).resolve(),Path(sys.argv[2])
# El logotipo se copia de docs/marca/svg, solo con los colores de la tabla 3.6 sobre fondo claro.
logo=(R/"docs/marca/svg/logotipo.svg").read_text().replace("LETRAS","#0B0A1A").replace("TRAZO","#5B3FE0").replace("PUNTO","#5B3FE0")
css=f'''@font-face{{font-family:Figtree;src:url(file://{R}/public/fuentes/figtree.ttf);font-weight:300 900}}@font-face{{font-family:Bricolage;src:url(file://{R}/public/fuentes/bricolage.ttf);font-weight:200 800}}
*{{box-sizing:border-box;margin:0}}body{{background:#fff;color:#16142C;font:18.5px/1.42 Figtree;print-color-adjust:exact;width:390px}}
.hoja{{display:flex;flex-direction:column;padding:30px 26px 26px}}.hoja svg{{height:30px;align-self:flex-start;margin-bottom:24px}}h1{{font:700 31px/1.12 Bricolage;margin-bottom:12px}}
ol{{list-style:none;padding:0;margin:20px 0 28px;display:grid;gap:15px;counter-reset:n}}li{{counter-increment:n;display:grid;grid-template-columns:40px 1fr;gap:12px;align-items:start}}li::before{{content:counter(n);width:36px;height:36px;border-radius:50%;background:#5B3FE0;color:#fff;font:700 19px/36px Bricolage;text-align:center}}
.nota{{margin-top:auto;background:#F1EEFF;border-radius:16px;padding:15px 17px;font-size:17px}}.preg li{{background:#F1EEFF;border-radius:18px;padding:17px 16px;font-weight:600;font-size:20px;line-height:1.32}}.preg{{gap:13px;margin-top:16px}}
body:has(.pantalla),.pantalla{{background:#0B0A1A}}.pantalla p{{height:44px;padding:0 20px;font:600 15px/44px Figtree;background:#F1EEFF}}.pantalla img{{display:block;width:390px}}'''
hojas=[(f'''<div class="hoja" style="height:700px">{logo}<h1>Ayúdame con un audio de 2 minutos</h1><p>Quiero saber si una pantalla de una app se entiende sin que nadie la explique.</p>
<ol><li><span>Mira la pantalla con calma. Son las tres páginas que siguen.</span></li><li><span>En la última página hay 3 preguntas. Graba <b>un solo audio</b>: lee cada una en voz alta y respóndela enseguida.</span></li><li><span>Mándame el audio por WhatsApp.</span></li></ol>
<p class="nota"><b>No hay respuestas malas.</b> Di lo primero que pienses, aunque no te quede claro. Responde por tu cuenta, sin comentarla antes con nadie.</p></div>''',700)]
for n,t in enumerate(("La pantalla · la familia es inventada","La misma pantalla · más abajo","La misma pantalla · hasta el final"),1):
    f=fotos/f"parte-{n}.png";ancho,alto=struct.unpack(">II",f.read_bytes()[16:24])
    hojas.append((f'<div class="pantalla"><p>{t}</p><img src="file://{f}" alt=""></div>',44+alto*390//ancho))
hojas.append(('''<div class="hoja" style="height:700px"><h1>Ahora graba tu audio</h1><p>Lee cada pregunta y respóndela con tus palabras. Puedes volver a mirar la pantalla.</p>
<ol class="preg"><li><span>¿Qué muestra esta pantalla?</span></li><li><span>¿Qué te dicen el 70 % y el 30 %?</span></li><li><span>Imagina que eres Pablo: ¿qué piensas al ver esta pantalla? ¿Y si fueras Ana?</span></li></ol>
<p class="nota">Si algo no se entiende, dilo también: me sirve mucho. <b>¡Gracias!</b></p></div>''',700))
async def main():
    pdf=PdfWriter();tmp=fotos/"hoja.html"
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/opt/pw-browsers/chromium");g=await b.new_page()
        for cuerpo,alto in hojas:
            tmp.write_text(f'<!doctype html><html lang="es-CL"><meta charset="utf-8"><title>Tu opinión en un audio</title><style>{css}</style>{cuerpo}</html>');await g.goto("file://"+str(tmp));await g.evaluate("document.fonts.ready");await g.wait_for_timeout(200)
            assert await g.evaluate("document.body.scrollHeight")<=alto,(alto,await g.evaluate("document.body.scrollHeight"))
            l=PdfReader(io.BytesIO(await g.pdf(width="390px",height=f"{alto}px",print_background=True,margin={k:"0" for k in ("top","right","bottom","left")})));pdf.add_page(l.pages[0]);assert len(l.pages)==1,len(l.pages)
    pdf.add_metadata({"/Title":"Tu opinión en un audio"});pdf.write(str(salida));tmp.unlink();print(len(pdf.pages),"páginas")
asyncio.run(main())
