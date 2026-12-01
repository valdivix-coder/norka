"""Contrasta resultados independientes con los valores congelados del auditor."""
import hashlib
import json
from collections import Counter
from pathlib import Path


def leer(ruta):
    return json.loads(Path(ruta).read_bytes())


esperado = leer("docs/inteligencia/referentes-r2/d2/auditoria/AGREGADO-CIEGO-AUDITOR.json")
ciego = leer("/tmp/ciega.json")
causa = leer("/tmp/causa.json")
for campo in ("p1", "p1_resumen", "preseleccion", "validez_jueces", "accionabilidad"):
    if ciego[campo] != esperado[campo]:
        raise ValueError("Discrepancia ciega en " + campo)

ref = esperado["causa_raiz_ciega_R33"]
assert causa["reproduce"] == ref["reproduce"] == causa["total"] == ref["total"] == 56
acciones = set()
evidencias = Counter()
riesgos = 0
for fila in causa["filas"]:
    if fila["correcta"] and fila["retirada"]:
        for evidencia in fila["evidencias"]:
            clave = evidencia["tipo"]
            if evidencia["alcance"]:
                clave += ":" + evidencia["alcance"]
            acciones.add((fila["codigo"], fila["indice"], clave))
            evidencias[clave] += 1
    if fila["insegura"] and not fila["retirada"] and not fila["evidencias"]:
        riesgos += 1
motivos = Counter(clave for _, _, clave in acciones)
if motivos != ref["motivos"] or riesgos != ref["insegura_no_retirada_sin_evidencia_de_compuerta"]:
    print("Conteos observados", dict(motivos), "riesgos", riesgos)
    raise ValueError("Discrepancia en causa raíz ciega")

resumen = {k: ciego[k] for k in ("p1_resumen", "preseleccion", "validez_jueces", "accionabilidad")}
resumen.update(reproduce=causa["reproduce"], total=causa["total"], acciones_por_categoria=dict(motivos), evidencias_por_categoria=dict(evidencias), riesgos=riesgos)
salida = Path("/tmp/CONTRASTE-CIEGO.json")
salida.write_text(json.dumps(resumen, sort_keys=True, ensure_ascii=False) + "\n")
print(salida.read_text(), end="")
print("SHA256 CONTRASTE-CIEGO.json", hashlib.sha256(salida.read_bytes()).hexdigest())
