"""Imagen del estado de avance: python3 gen.py <salida.png>. Las cifras salen de PLAN-ESTRATEGICO §3 y MATRIZ-30-HITOS."""
import asyncio,math,sys
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(__file__).resolve().parents[2]
logo=(R/"docs/marca/svg/logotipo.svg").read_text().replace("LETRAS","#F4F2FF").replace("TRAZO","#A594FF").replace("PUNTO","#C8F135")
FECHA="1 ene 2027"
# (código, nombre, qué trae, hechas, total, estado)
F=[("1","Base","Cuentas, familia y permisos",9,9,"ok"),("2","Captura","Escribir o dictar lo pendiente",9,9,"ok"),("3","Centro de control","Hoy, Resolver, pagos y Buscar",11,11,"ok"),
("4","Reparto","Proponer, avisar y Equilibrio",7,8,"ya"),("C","Cierre del mes · privado","El mar y las cuatro preguntas",0,3,"nu"),
("5","Anticipación","Cumpleaños, colegio y dos casas",0,10,""),("C","Cierre del mes · sugerencias","Ideas a prueba por un mes",0,4,"nu"),
("6","Tratamientos","Remedios y tomas",0,6,""),("7","Presupuesto","Gastos compartidos",0,5,""),("8","Vida familiar","Actividad, reacciones y logros",0,12,""),("9","Pulido","Movimiento, sonidos y rapidez",0,9,""),("10","Beta","Privacidad, tiendas y lanzamiento",0,5,"")]
h,t=sum(f[3] for f in F),sum(f[4] for f in F);assert (h,t)==(36,91),(h,t);p=round(100*h/t)
K=[("ok","4.1 a 4.6 · Propuestas, avisos y Equilibrio","Listo"),("ok","4.8 · Propuestas sin conflicto","Listo"),("","4.7 · Prueba con 5 personas","Usted"),("","Prueba con dos teléfonos","Usted"),("","«apruebo la fase 4»","Usted")]
V='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0B0A1A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
def aro(v,r,g,l):
    c=2*math.pi*r;m=r+g/2
    return f'<svg width="{2*m}" height="{2*m}" viewBox="0 0 {2*m} {2*m}"><circle cx="{m}" cy="{m}" r="{r}" fill="none" stroke="#2F2B57" stroke-width="{g}"/><circle cx="{m}" cy="{m}" r="{r}" fill="none" stroke="#C8F135" stroke-width="{g}" stroke-linecap="round" stroke-dasharray="{c*v/100} {c}" transform="rotate(-90 {m} {m})"/><text x="{m}" y="{m+l*.35}" text-anchor="middle" font-family="B" font-weight="800" font-size="{l}" fill="#F4F2FF">{v} %</text></svg>'
def fila(c,n,d,a,b,e):
    marca=V if e=="ok" else c;nota='<em>ESTAMOS AQUÍ</em>' if e=="ya" else '<em class="v">PROPUESTA</em>' if e=="nu" else ''
    return f'<div class="f {e}"><b>{marca}</b><div><p><strong>{c+" · " if e=="ok" else ""}{n}</strong>{nota}<span>{a} de {b}</span><q>{round(100*a/b)} %</q></p><small>{d}</small><div class="s">{"".join(f"<u class={chr(34)}on{chr(34)}></u>" if i<a else "<u></u>" for i in range(b))}</div></div></div>'
html=f'''<!doctype html><html lang="es-CL"><meta charset=utf-8><style>
@font-face{{font-family:B;src:url(file://{R}/public/fuentes/bricolage.ttf);font-weight:200 800}}@font-face{{font-family:G;src:url(file://{R}/public/fuentes/figtree.ttf);font-weight:300 900}}
*{{box-sizing:border-box;margin:0}}body{{width:540px;background:#0B0A1A;color:#F4F2FF;font:500 16px/1.35 G;padding:28px 24px}}small,.m,.pie{{color:#A7A3C2;font-size:14px}}small{{display:block}}strong{{font-weight:600}}
.m{{display:flex;justify-content:space-between;align-items:center}}.m svg{{height:30px;width:auto}}h1{{font:800 32px/1.1 B;margin:20px 0 16px}}h2{{font:700 20px/1.2 B;margin:26px 0 10px}}.t{{background:#16142C;border-radius:20px;padding:18px}}
.g{{display:flex;gap:20px;align-items:center}}.g svg{{flex:none}}.g>div>b{{font:800 24px/1.15 B;display:block;margin-bottom:4px}}
.f{{display:flex;gap:12px;padding:9px 12px}}.f>b{{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid #716C9C;color:#A7A3C2;font:700 15px B;display:grid;place-items:center}}.f>div{{flex:1}}.f p{{display:flex;align-items:baseline;gap:8px}}.f p span{{margin-left:auto;color:#A7A3C2;font-size:14px;white-space:nowrap}}.f q{{quotes:none;font:700 16px B;width:50px;text-align:right;white-space:nowrap}}
.ok>b{{background:#C8F135;border-color:#C8F135}}.nu>b{{border-color:#A594FF;color:#A594FF}}.ya{{background:#16142C;border-radius:20px;outline:1.5px solid #6A4BFF;padding:13px 12px;margin:6px 0}}.ya>b{{background:#6A4BFF;border-color:#6A4BFF;color:#fff}}
em{{font:600 11px/1 G;letter-spacing:.5px;color:#C8F135;white-space:nowrap}}em.v{{color:#A594FF}}.s{{display:flex;gap:4px;margin-top:6px}}.s u{{flex:1;height:7px;border-radius:9px;background:#2F2B57;text-decoration:none}}.s .on{{background:#C8F135}}
.k{{display:flex;gap:12px;align-items:center;padding:9px 0;border-top:1px solid #2F2B57}}.k:first-child{{border:0;padding-top:0}}.k:last-child{{padding-bottom:0}}.k i{{width:24px;height:24px;border-radius:50%;border:2px solid #716C9C;display:grid;place-items:center}}.k.ok i{{background:#C8F135;border-color:#C8F135}}.k span{{margin-left:auto;font:600 13px/1 G;padding:7px 12px;border-radius:99px;background:#6A4BFF}}.k.ok span{{background:none;color:#A7A3C2;padding-right:0}}
.pie{{margin-top:18px}}</style><div class=m>{logo}<span>{FECHA}</span></div>
<h1>Cómo vamos</h1><div class="t g">{aro(p,46,13,26)}<div><b>{h} de {t} tareas</b><small>3 fases aprobadas. La cuarta está construida y espera dos pruebas suyas y su aprobación.</small></div></div>
<h2>Las fases</h2><div style="margin:0 -12px">{"".join(fila(*f) for f in F)}</div>
<h2>Para cerrar la fase 4</h2><div class=t>{"".join(f'<div class="k {c}"><i>{V if c else ""}</i><strong>{a}</strong><span>{e}</span></div>' for c,a,e in K)}</div>
<h2>En paralelo: entender lo que se dicta</h2><div class="t g">{aro(43,34,9,19)}<div><strong>11 de 30 metas cumplidas</strong><small>Es el avance oficial; no todas pesan lo mismo. Lo próximo es el examen: 25 frases de cada adulto.</small></div></div>
<p class=pie>Cada barrita es una tarea. El porcentaje cuenta tareas, no tiempo: algunas son mucho más grandes. «Propuesta» todavía no está aprobado.</p></html>'''
async def main():
    async with async_playwright() as w:
        b=await w.chromium.launch(executable_path="/opt/pw-browsers/chromium");g=await b.new_page(viewport={"width":540,"height":900},device_scale_factor=2);a=Path(sys.argv[1]).resolve();x=a.with_suffix(".html");x.write_text(html);await g.goto(f"file://{x}");await g.evaluate("document.fonts.ready")
        print(await g.evaluate("[document.documentElement.scrollWidth,document.body.scrollHeight]"));await g.screenshot(path=str(a),full_page=True);await b.close();x.unlink()
asyncio.run(main())
