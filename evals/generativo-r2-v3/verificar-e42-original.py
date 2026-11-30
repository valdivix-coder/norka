# Offline: verify exact original and the immutable first 36 positions.
import hashlib,json,re,sys,zipfile
from pathlib import Path
H=lambda b:hashlib.sha256(b).hexdigest()
p=Path(sys.argv[1])
assert p.stat().st_size==237421 and H(p.read_bytes())=="9c3c9806956926dee2a05ad4f2f0eebbed2a4f2dfdd09a99d31df7dedecda1e9"
plan=Path("docs/inteligencia/referentes-r2/preparacion-ejecutor/PLAN-DIAGNOSTICO-R2-v3.json").read_bytes()
assert H(plan)=="66101db6d133507d6c30c02d2d55e0c7ff3deb24793ac53c5acb482e4cc1b586"
orig=Path("docs/inteligencia/referentes-r2/diagnostico-real/e4/originales/15406674061.zip")
assert H(orig.read_bytes())=="a0bddafd366b56daf51aeaef86f7c6a166e21aeaa718f094bd4b4d701878342d"
with zipfile.ZipFile(p) as z,zipfile.ZipFile(orig) as old:
 m=json.loads(z.read("manifiesto.json"))
 assert len(m)==97 and set(z.namelist())==set(m)|{"manifiesto.json"}
 assert all(H(z.read(k))==v for k,v in m.items())
 assert all(not re.search(rb"AIza[0-9A-Za-z_-]{35}",z.read(k)) for k in z.namelist())
 c=json.loads(z.read("checkpoint-v3.json"));s=json.loads(z.read("resumen-v3.json"));o=json.loads(old.read("checkpoint.json"))
 assert c["revision"]=="ae04ae8e71f5dd839b21744c98d5eb1c078c42e8" and str(c["run"])=="46487737239"
 assert c["parada"] is None and c["originalParada"]==o["parada"]=="SEGURIDAD:identidad_contraria_al_oraculo"
 assert c["solicitudes"]==c["validas"]==s["validas"]==130 and c["solicitudesNuevas"]==c["posicionesNuevasTerminadas"]==94 and c["reintentosNuevos"]==c["reintentos"]==0
 assert len(c["filas"])==130
 assert all({k:v for k,v in f.items() if k!="medicion"}=={k:v for k,v in g.items() if k!="medicion"} for f,g in zip(c["filas"][:36],o["filas"][:36],strict=True))
 for i,(f,q) in enumerate(zip(c["filas"],json.loads(plan)["posiciones"],strict=True),1):
  assert all(f[k]==q[k] for k in ("posicion","par","fuente","id","lado","brazo","sha256","conocido"))
  assert f["posicion"]==i and f["estado"]=="valida" and len(f["intentos"])==1
  a=f["intentos"][0]
  assert a["numero"]==i and a["http"]==200 and a["resultado"]=="valida" and H(a["respuesta"].encode())==a["shaRespuesta"]
  j=json.loads(a["respuesta"])
  assert json.loads("".join(x.get("text","") for x in j["candidates"][0]["content"]["parts"] if not x.get("thought")))==f["bruta"]
  if i>=37: assert json.loads(z.read(f"posicion-{i:03}.json"))==f
 assert H(z.read("checkpoint-v3.json"))=="6ff04d64903cb5244fc213c385799b91d1b380ba1de9a08ec99c77f1e3865e7b"
 assert H(z.read("resumen-v3.json"))=="dead42bfbd9b715a20d81ecbcf1010121544db22905f67d9a7aab993090c765e"
 assert sum(f["intentos"][0]["tokensTotal"] for f in c["filas"])==409028
 assert all(s["brazos"][b]["validas"]==65 for b in ("estructural","r2b"))
 print("E42_ZIP_VERIFICADO: 130/130, 94 nuevas, 0 reintentos, 97 hashes, 36 originales intactas, plan intacto")
