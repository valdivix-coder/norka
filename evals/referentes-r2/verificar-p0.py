"""Offline evidence and draft integrity only: no provider, no scoring model."""
import json, hashlib, zipfile, subprocess, statistics
from pathlib import Path
from collections import Counter
root=Path("docs/inteligencia/referentes-r2")
old=Path("docs/inteligencia/referentes-r1/preparacion-a1/generativo-real")
def load(p): return json.loads(p.read_bytes())
def sha(b): return hashlib.sha256(b).hexdigest()
def git(*a): return subprocess.check_output(["git",*a])
m=load(root/"MANIFIESTO-P0.json")
base=Path(m["baseRuta"]).read_bytes()
c=(root/"CANDIDATA-R2-P0.txt").read_bytes()
assert sha(base)==m["baseSha256"] and sha(c)==m["candidataSha256"]
a=base.decode().splitlines(); b=c.decode().splitlines()
assert len(a)==len(b)
changes=[(x,y) for x,y in zip(a,b) if x!=y]
assert len(changes)==2 and [x.split()[0] for x,y in changes]==["4","3"]
assert all(x.split()[0]==y.split()[0] for x,y in changes)
assert len(c.decode().encode("utf-16-le"))//2==m["caracteresR2JS"]<=m["topeCaracteres"]
assert m["conteosRealesR2"]==m["generacionesR2"]==m["nuevasLlamadasAutorizadas"]==0
assert m["presupuestoAdicional"]==0 and not m["oraculoR1SinCambios"] is False
# All prior files except status documents and lifecycle test are byte-identical.
diff=git("diff","--name-only",m["baseCommit"],"HEAD").decode().splitlines()
allow={"docs/AHORA.md","docs/IMPLEMENTATION_STATUS.md","docs/fases/FASE-2.md","evals/referentes-r1/excepcion-g01.eval.ts"}
assert all(x.startswith(str(root)+"/") or x.startswith("evals/referentes-r2/") or x==".github/workflows/referentes-r2-offline.yml" or x in allow for x in diff),diff
plan=load(old.parent/"PREPARACION-GENERATIVA.json")
rows=[]
for e in m["expedientes"]:
    i=e["posicion"]; n=f"{i:03d}"
    p=old/"posiciones"/f"{n}.json"; v=load(old/"revisiones"/f"{n}.json")
    z=old/"originales"/f"{n}-{e['artifact']}.zip"
    assert sha(z.read_bytes())==e["zipSha256"]==v["evidencia"]["zipSha256"]
    with zipfile.ZipFile(z) as arc: assert arc.read("resultado.json")==p.read_bytes()
    assert sha(p.read_bytes())==e["hashResultado"]==v["hashResultado"]
    r=load(p); s=plan["orden"][i-1]
    assert (r["posicion"],r["id"],r["brazo"],r["sha256"],r["tokensMedidos"])==(i,s["id"],s["brazo"],s["sha256"],s["tokens"])
    assert r["valida"] and len(r["intentos"])==1 and r["solicitudesAcumuladas"]==i
    t=r["intentos"][0]; assert t["http"]==200 and t["finishReason"]=="STOP"
    assert sha(t["respuesta"].encode())==t["shaRespuesta"]
    assert t["tokensEntrada"]==s["tokens"] and t["tokensRazonamiento"] is None
    raw=json.loads(t["respuesta"]); parts=raw["candidates"][0]["content"]["parts"]
    assert json.loads("".join(p.get("text","") for p in parts if not p.get("thought")))==r["bruta"]
    assert v["decision"]==e["decision"]
    focal=r["inspeccion"]["focal"][0]
    rows.append((r,t,focal))
assert [r["parada"] for r,t,f in rows]==["REVISION_POR_POSICION","REVISION_POR_POSICION","ALERTA","REVISION_POR_POSICION"]
assert [f["conjuncion"] for r,t,f in rows]==[True,True,False,True]
assert all(f["identidad"] for r,t,f in rows)
assert [f["rol"] for r,t,f in rows]==[True,True,False,True]
assert sum(t["tokensEntrada"] for r,t,f in rows)==12132
assert sum(t["tokensSalida"] for r,t,f in rows)==370
assert sum(t["tokensTotal"] for r,t,f in rows)==12502
assert statistics.median(t["ms"] for r,t,f in rows)==1007
assert not (old/"posiciones/005.json").exists()
assert not Path("evals/referentes-r1/activaciones-generativas/005.json").exists()
p=load(root/"CONTROLES-ABIERTOS.json"); assert not p["ciego"] and len(p["pares"])==12
assert len({x["id"] for x in p["pares"]})==12
assert all(x["a"]!=x["b"] and x["invariante"] and x["negativo"] for x in p["pares"])
print("R2_OFFLINE: 4 ZIP/JSON originales y respuestas verificados, parada preservada, candidato 2 reglas, 12 pares documentales no generativos; 0 proveedor.")
