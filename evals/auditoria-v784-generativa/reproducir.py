"""Reproduce únicamente comprobaciones offline. No contiene cliente ni acceso a proveedor.
Ejecutar desde raíz: python3 evals/auditoria-v784-generativa/reproducir.py
Requiere dependencias ya instaladas (npm ci según lockfile) y Python/Node.
"""
import hashlib
import json
import pathlib
import subprocess
import zipfile

RAIZ = pathlib.Path('docs/inteligencia/auditoria-v784-generativa')
SALIDA = pathlib.Path('/tmp/auditoria-v784-generativa')
SALIDA.mkdir(parents=True, exist_ok=True)
FUENTES = [
 (15194768714, 'replay-v73', '34fa416cb303c1925c4b3ceabb0e954c917da51fbfef88f9993b8c5385df3cdd'),
 (15215444062, 'replay-v74', '9c62c975eafb197a06b4faa7bdf5630fbe7a393d3b6215a27705cf6e7407a3ad'),
 (15217727699, 'replay-v75', 'a29242d8a79d4796a9177604143d09e2b808d1c1461b9ac6e0349eed496a81f1'),
 (15218619188, 'replay-resistencia', '61a1a7154d09981a5c797acceadc813e84dc0317ee9d70d5d4f4426836b052dc'),
 (15241391443, 'replay-b77', 'b4c17c1eb720d48d2b7e08a98351d589e9ec351be9595c56e75b3c4d0718dd72'),
 (15280701730, 'medicion-compacta', 'b6ad971ffa4ca503ba50a1cad4613696cf6fb2aeb64dfa2a7054bdd49e833167'),
 (15306190671, 'b-anterior', 'e726622a6731c486c2837ae84113bb38b2d98414be30d1fcf1add400128990e5'),
 (15307010200, 'b-continuada', 'adb7ccb1db510859023abbfb9d7faaa175f357176a598d6e9ea78aa54f774631'),
 (15310109629, 'focal-original', 'b6caf604a8b782dbf5bcd08d3884ce484365cd1205774097fc342cbef97f8fce'),
]
inventario=[]
for identificador, destino, huella in FUENTES:
 archivo=RAIZ/'evidencias/originales'/f'{identificador}.zip'
 assert hashlib.sha256(archivo.read_bytes()).hexdigest()==huella, f'HUELLA_INVALIDA:{identificador}'
 directorio=pathlib.Path('/tmp')/destino
 with zipfile.ZipFile(archivo) as z:
  for nombre in z.namelist():
   assert not pathlib.PurePosixPath(nombre).is_absolute() and '..' not in pathlib.PurePosixPath(nombre).parts
  z.extractall(directorio)
  inventario.append({'artefacto':identificador,'sha256zip':huella,'archivos':[{'nombre':n,'sha256':hashlib.sha256(z.read(n)).hexdigest()} for n in z.namelist() if not n.endswith('/')]})
(SALIDA/'fuentes.json').write_text(json.dumps(inventario,indent=2)+'\n')
comandos=[('arnes',['npm','run','arnes'])]+[(s,['node','node_modules/vitest/vitest.mjs','run','--config',f'evals/vitest.{s}.mts']) for s in ['congelacion-v7-8-3','preflight-b-compacta','auditoria-v7-8-3','continuacion-offline','v784-focal','auditoria-v784-generativa']]
resultados=[]
for nombre,cmd in comandos:
 with (SALIDA/f'{nombre}.log').open('w') as f:
  r=subprocess.run(cmd,stdout=f,stderr=subprocess.STDOUT,check=False)
 resultados.append({'suite':nombre,'comando':cmd,'exit':r.returncode})
 print(nombre,r.returncode,flush=True)
(SALIDA/'ejecucion.json').write_text(json.dumps({'node':subprocess.check_output(['node','--version'],text=True).strip(),'npm':subprocess.check_output(['npm','--version'],text=True).strip(),'git':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'suites':resultados,'generaciones':0,'conteosNuevos':0},indent=2)+'\n')
raise SystemExit(0 if all(r['exit']==0 for r in resultados) else 1)
