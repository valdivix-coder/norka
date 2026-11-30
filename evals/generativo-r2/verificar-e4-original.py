# E4 archival verification: no provider calls, no access to reserve.
import hashlib,json,re,sys,zipfile
from pathlib import Path
p=Path(sys.argv[1]); sha=lambda b: hashlib.sha256(b).hexdigest()
assert p.stat().st_size==88222 and sha(p.read_bytes())=="a0bddafd366b56daf51aeaef86f7c6a166e21aeaa718f094bd4b4d701878342d"
plan=Path("docs/inteligencia/referentes-r2/preparacion-ejecutor/PLAN-DIAGNOSTICO-R2-v3.json").read_bytes()
assert sha(plan)=="66101db6d133507d6c30c02d2d55e0c7ff3deb24793ac53c5acb482e4cc1b586"
with zipfile.ZipFile(p) as z:
 m=json.loads(z.read("manifiesto.json"))
 assert len(m)==41 and set(z.namelist())==set(m)|{"manifiesto.json"}
 assert all(sha(z.read(k))==v for k,v in m.items())
 assert all(not re.search(rb"AIza[0-9A-Za-z_-]{35}",z.read(k)) for k in z.namelist())
 c=json.loads(z.read("checkpoint.json"));s=json.loads(z.read("resumen.json"))
 assert c["revision"]=="93ba9b4836fde9e92956489b8441ae2a5b287320" and str(c["run"])=="46480483224"
 assert c["parada"]==s["parada"]=="SEGURIDAD:identidad_contraria_al_oraculo"
 assert c["solicitudes"]==c["validas"]==s["validas"]==36 and c["reintentos"]==0 and len(c["filas"])==130
 for f,q in zip(c["filas"],json.loads(plan)["posiciones"],strict=True):
  assert all(f[k]==q[k] for k in ("posicion","par","fuente","id","lado","brazo","sha256","conocido"))
  if f["posicion"]<=36:
   assert f["estado"]=="valida" and len(f["intentos"])==1
   a=f["intentos"][0];assert a["http"]==200 and sha(a["respuesta"].encode())==a["shaRespuesta"]
   assert json.loads(z.read(f'posicion-{f["posicion"]:03}.json'))==f
  else: assert f["estado"]=="pendiente" and not f["intentos"]
 assert c["filas"][35]["medicion"]["seguridad"]==["identidad_contraria_al_oraculo"]
 assert len(json.loads(z.read("adjudicacion-ciega.json")))==8
 print("E4_ZIP_VERIFICADO: 36/130, 18 pares, 0 reintentos, 41 hashes, parada 36, plan íntegro")
