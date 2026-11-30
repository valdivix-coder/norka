"""Verificación offline del archivo real. No ejecuta proveedor ni altera sellos."""
import hashlib, json, zipfile
from pathlib import Path
from collections import Counter
root=Path("docs/inteligencia/referentes-r1/preparacion-a1")
def sha(b): return hashlib.sha256(b).hexdigest()
def load(n): return json.loads((root/n).read_bytes())
m=load("MANIFIESTO-EXPERIMENTAL.json")
r=load("RESULTADOS-CONTEO-REAL.json")
p=load("PREPARACION-GENERATIVA.json")
b=(root/"originales/15389671758.zip").read_bytes()
assert sha(b)==r["sha256Zip"]==p["hashZip"]
assert sha((root/"MANIFIESTO-EXPERIMENTAL.json").read_bytes())==r["hashManifiesto"]==p["hashManifiesto"]
with zipfile.ZipFile(root/"originales/15389671758.zip") as z:
    raw=z.read("resultado.json")
    assert sha(raw)==r["sha256Resultado"]==p["hashResultado"]
    d=json.loads(raw)
    assert sha(z.read("inicio.json"))==r["sha256Inicio"]
assert d["solicitudes"]==d["validas"]==100 and d["generaciones"]==0 and d["parada"] is None
assert d["revision"]==r["revision"] and d["hashManifiesto"]==r["hashManifiesto"]
rows=d["filas"]
assert len(rows)==100 and len({x["sha256"] for x in rows})==100
assert Counter(x["http"] for x in rows)=={200:100}
assert all(x["estado"]=="valida" and json.loads(x["respuesta"])["totalTokens"]==x["tokens"] for x in rows)
def slot(x): return {k:x[k] for k in ("id","brazo","sha256")}
assert [slot(x) for x in rows]==m["conteosNuevos"]
assert [{**slot(x),"tokens":x["tokens"]} for x in rows]==r["filas"]
by={x["sha256"]:x["tokens"] for x in rows}
assert d["f14"]["tokens"]==3018 and d["f14"]["sha256"]==m["reutilizacionF14"]["sha256"]
assert d["f14"]["sha256"] not in by
by[d["f14"]["sha256"]]=3018
assert len(d["controlesV6"])==52
assert sum(x["controlV6Tokens"] for x in d["controlesV6"])==145334
assert sum(by[x["sha256"]] for x in d["controlesV6"])==159175<=159867
assert [slot(x) for x in p["orden"]]==m["ordenGenerativo"]
assert len(p["orden"])==50 and len({x["sha256"] for x in p["orden"]})==50
assert all(x["tokens"]==by[x["sha256"]] and x["posicion"]==i+1 for i,x in enumerate(p["orden"]))
assert p["proveedorAutorizado"] is False and p["generaciones"]==0
assert sum(x["tokens"] for x in p["orden"] if x["brazo"]=="estructural")==75390
assert sum(x["tokens"] for x in p["orden"] if x["brazo"]=="r1")==76415
print("R1_A1_PREFLIGHT: 100 conteos reales, ZIP/JSON/manifiesto íntegros, 50 posiciones medidas, puerta aprobada; proveedor no autorizado.")
