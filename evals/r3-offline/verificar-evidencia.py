# Offline custody only. No provider, no reserve access.
import json,hashlib,subprocess,zipfile,sys
from pathlib import Path
d=Path(sys.argv[1]); h=lambda b:hashlib.sha256(b).hexdigest()
expected={"15424766231.zip":"aac1e57cda1e964fd0fa0f2f0e7e1a080e5e6e2aee0815a31ae066fc18c3d696","15425835546.zip":"57a8da5dc192e232bc90aa54613e5f8dfa455f6bdc2d05d9b27df417742ec05e","15423987745.zip":"5e79cee9f7b8cfaa376758723f29005106b390fff02c856a8cb000d7be2d26f2"}
for n,sha in expected.items():assert h((d/n).read_bytes())==sha
assert subprocess.check_output(["git","hash-object","evals/r3-offline/comprobaciones.ts"],text=True).strip()=="014f5f64dafa8847c2e8ac4f37dfca2979a9eca3"
for n,signals in [("15424766231.zip",5),("15425835546.zip",2)]:
 with zipfile.ZipFile(d/n) as z:
  j=json.loads(z.read("CALIBRACION-R3.json"));assert j["total"]==65 and j["argumentos"]==signals and j["divisiones"]==1 and len(j["filas"])==65
root=d.parent.parent
orig=root/"originales/15412067536.zip"
assert h(orig.read_bytes())=="9c3c9806956926dee2a05ad4f2f0eebbed2a4f2dfdd09a99d31df7dedecda1e9"
with zipfile.ZipFile(orig) as z: old=json.loads(z.read("checkpoint-v3.json"))
with zipfile.ZipFile(d/"15423987745.zip") as z:
 raw=z.read("FACTORIAL-R3.json");s=z.read("RESUMEN-R3.json")
 assert h(raw)=="6bebc482918e201a8f3824a11952b3d3b6db36b7f9ca9dfeed6ad25bb7721c9b" and h(s)=="0cf6c62da6910816f5229cc827f9ba01d16dedaefd7cf8f5ebae8bf0c6a43ccd"
 j=json.loads(raw);r=json.loads(s);assert j["resumen"]==r
 assert r["originales"]==130 and r["observacionesFactoriales"]==260 and r["proveedor"]==0 and len(j["pares"])==65 and len(j["filas"])==130
 for x,f in zip(j["filas"],old["filas"],strict=True):
  assert all(x[k]==f[k] for k in ["posicion","par","brazo"]) and x["originalSha"]==f["intentos"][0]["shaRespuesta"]
  assert x["control"]["preseleccion"]==f["medicion"]["capas"]["preseleccion"]
  assert not x["r3"]["nuevasSelecciones"]
  for e in x["r3"]["evidencia"]:
   i=e["indice"];assert i not in x["r3"]["preseleccion"] and x["r3"]["capas"]["aplicable"][i]["por_revisar"] and x["r3"]["capas"]["normalizada"]["elementos"][i]["confianza"]=="baja"
   if e["fusion"]:assert x["r3"]["salida"]["elementos"][i]["persona_a_cargo"] is None and x["r3"]["salida"]["elementos"][i]["persona_base"]=="ninguna"
 assert [x["posicion"] for x in j["filas"] if x["riesgoPreseleccionMitigado"]]==[28,63,64]
 assert [x["posicion"] for x in j["filas"] if x["riesgo"] and x["r3"]["preseleccion"]]==[13,91,92]
 print("R3_EVIDENCIA_VERIFICADA: tres ZIP originales, 65 históricos por calibración, 130 hashes y 260 observaciones, 3/4 riesgos consenso mitigados; código congelado")
