"""E3: verifica únicamente artefacto original y transcripción. No realiza solicitudes."""
import hashlib
import json
import pathlib
import re
import statistics
import zipfile

R=pathlib.Path("docs/inteligencia/referentes-r2")
P=R/"preparacion-ejecutor"
D=R/"diagnostico-real/e3"
def sha(b):
    return hashlib.sha256(b).hexdigest()
def read(p):
    return json.loads(p.read_bytes())
e=read(D/"RESULTADOS-CONTEO-R2.json")
p=P/"PLAN-DIAGNOSTICO-R2-v3.json"
assert sha(p.read_bytes())==e["planSha256"]
assert sha((R/"CANDIDATA-R2-RECOMENDADA.txt").read_bytes())==e["candidataSha256"]
a=read(P/"AUTORIZACION-CONTEO-R2-v3.json")
assert a["activa"] and a["maxSolicitudes"]==52 and a["reintentos"]==a["generaciones"]==0
assert a["commitCongelacion"]==e["congelacion"] and a["planSha256"]==e["planSha256"]
zpath=pathlib.Path(e["original"]["ruta"])
assert sha(zpath.read_bytes())==e["original"]["sha256"]
with zipfile.ZipFile(zpath) as z:
    assert set(z.namelist())=={"inicio.json","resultado.json"}
    b=z.read("resultado.json"); i=z.read("inicio.json")
    assert sha(b)==e["original"]["resultadoSha256"] and sha(i)==e["original"]["inicioSha256"]
    assert not re.search(rb"AIza[0-9A-Za-z_-]{30,}", b+i)
    raw=json.loads(b); inicio=json.loads(i)
assert raw["revision"]==inicio["revision"]==e["activacion"] and str(raw["run"])==str(inicio["run"])==str(e["run"])
assert raw["modelo"]==e["modelo"] and raw["planSha256"]==e["planSha256"]
for k in ("solicitudes","validas","generaciones","reintentos","parada","resumen"):
    assert raw[k]==e[k],k
assert raw["solicitudes"]==raw["validas"]==52 and raw["generaciones"]==raw["reintentos"]==0 and raw["parada"] is None
f=raw["filas"]; plan=read(p)["costoHistorico"]; trans=e["filas"]
assert len(f)==len(plan)==len(trans)==52 and len({x["sha256"] for x in f})==52
for x,y,t in zip(f,plan,trans,strict=True):
    for k in ("id","sha256","controlV6Sha256","controlV6Tokens"):
        assert x[k]==y[k],k
    assert x["estado"]=="valida" and x["http"]==200 and type(x["tokens"]) is int and x["tokens"]>0
    assert json.loads(x["respuesta"])["totalTokens"]==x["tokens"]
    assert {**x,"respuesta":x["tokens"]}==t
total=sum(x["tokens"] for x in f); v6=sum(x["controlV6Tokens"] for x in f)
assert total==159331 and v6==145334 and total<=159867
assert abs(100*(total-159237)/159237)<=3
assert raw["resumen"]["r2b"]==total and raw["resumen"]["margen"]==159867-total and raw["resumen"]["puerta"] is True and raw["resumen"]["consultaAuditor"] is False
assert statistics.median(x["ms"] for x in f)==e["latenciaConteoMs"]["p50"]
print("E3_VERIFICADO: 52/52 HTTP 200; V6=145334 R2-B=159331 margen=536; 0 generación; ZIP, plan y transcripción íntegros")
