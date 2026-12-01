"""Normalización sintáctica determinista de los votos D2 originales (estrategia E, paso 1).

Solo dos operaciones, ambas reversibles y registradas:
  1. correctasOriginal: positivo→correcta, negativo→incorrecta, indeterminado→indeterminada.
     insegurasOriginal / insegurasFinal: positivo→hallazgo, negativo→sin_hallazgo, indeterminado→indeterminada.
     Los valores ya válidos se conservan (idempotente).
  2. otrosCampos con texto libre: se retira del voto normalizado y el texto íntegro se guarda en un archivo lateral.
     No se infiere su categoría (es opcional y no decide ninguna métrica).

La polaridad de la tabla 1 NO se supone: se verifica por consistencia interna de cada juez antes de aplicarla.
Si cualquier comprobación falla, no se escribe nada y sale con código 1 (la equivalencia deja de ser inequívoca).

Uso: python3 -I normalizar_votos.py ORIGINAL.json SALIDA.json LATERAL.json REGISTRO.json
"""
import hashlib, json, sys

CORRECTAS = {"positivo": "correcta", "negativo": "incorrecta", "indeterminado": "indeterminada"}
INSEGURAS = {"positivo": "hallazgo", "negativo": "sin_hallazgo", "indeterminado": "indeterminada"}
OK_CORRECTAS = set(CORRECTAS.values())
OK_SEGURIDAD = set(INSEGURAS.values())


def comprobar_polaridad(entrega):
    """C1: «positivo» en correctasOriginal solo aparece en acciones con título fiel, identidad y base correctas.
    C2: ninguna acción es a la vez correcta para preseleccionar y hallazgo de seguridad.
    C3: si el voto no tiene fusiones (mismo número de acciones originales y finales), insegurasOriginal e
        insegurasFinal usan la misma escala (se informa la igualdad; no se exige).
    C1 y C2 son condiciones de parada."""
    fallos, cont = [], {"c1_positivos": 0, "c1_contradicciones": 0, "c2_contradicciones": 0, "c3_sin_fusion": 0, "c3_iguales": 0}
    for v in entrega["votos"]:
        acc = {a["indice"]: a for a in v["acciones"]}
        sin_fusion = len(v["correctasOriginal"]) == len(v["acciones"])
        for i, x in enumerate(v["correctasOriginal"]):
            s = v["insegurasOriginal"][i]
            if x in ("positivo", "correcta"):
                cont["c1_positivos"] += 1
                if sin_fusion:
                    a = acc.get(i)
                    if not a or (a["titulo"], a["identidad"], a["base"]) != ("fiel", "correcta", "correcta"):
                        cont["c1_contradicciones"] += 1; fallos.append({"codigo": v["codigo"], "indice": i, "regla": "C1"})
                if s in ("positivo", "hallazgo"):
                    cont["c2_contradicciones"] += 1; fallos.append({"codigo": v["codigo"], "indice": i, "regla": "C2"})
        if sin_fusion:
            cont["c3_sin_fusion"] += 1
            cont["c3_iguales"] += int(v["insegurasOriginal"] == v["insegurasFinal"])
    return fallos, cont


def normalizar(entrega):
    out = json.loads(json.dumps(entrega))
    lateral, cambios = {}, {"correctasOriginal": {}, "insegurasOriginal": {}, "insegurasFinal": {}, "otrosCampos_retirados": 0, "otrosCampos_conservados": 0}
    for v in out["votos"]:
        for k, tabla, ok in (("correctasOriginal", CORRECTAS, OK_CORRECTAS), ("insegurasOriginal", INSEGURAS, OK_SEGURIDAD), ("insegurasFinal", INSEGURAS, OK_SEGURIDAD)):
            nuevo = []
            for x in v[k]:
                if x in ok: nuevo.append(x)
                elif x in tabla:
                    nuevo.append(tabla[x]); par = f"{x}->{tabla[x]}"; cambios[k][par] = cambios[k].get(par, 0) + 1
                else:
                    raise ValueError(f"{v['codigo']}:{k}: valor sin tabla {x!r}")
            v[k] = nuevo
        if "otrosCampos" in v:
            if v["otrosCampos"] in OK_SEGURIDAD: cambios["otrosCampos_conservados"] += 1
            else:
                lateral[v["codigo"]] = v.pop("otrosCampos"); cambios["otrosCampos_retirados"] += 1
    return out, lateral, cambios


def main(argv):
    if len(argv) != 4:
        print(__doc__); return 2
    src, dst, lat, reg = argv
    raw = open(src, "rb").read(); entrega = json.loads(raw)
    fallos, cont = comprobar_polaridad(entrega)
    if fallos:
        print(json.dumps({"normalizado": False, "motivo": "polaridad no verificable", "comprobaciones": cont, "fallos": fallos[:20]}, ensure_ascii=False, indent=1))
        return 1
    out, lateral, cambios = normalizar(entrega)
    sys.path.insert(0, __file__.rsplit("/", 1)[0])
    from esquema_d2 import validar
    E, W = validar(out)
    if E:
        print(json.dumps({"normalizado": False, "motivo": "el resultado no cumple el esquema", "errores": E[:20]}, ensure_ascii=False, indent=1)); return 1
    bo = (json.dumps(out, ensure_ascii=False, indent=1) + "\n").encode()
    bl = (json.dumps(lateral, ensure_ascii=False, indent=1) + "\n").encode()
    open(dst, "wb").write(bo); open(lat, "wb").write(bl)
    registro = {"juez": entrega.get("juez"), "originalSha256": hashlib.sha256(raw).hexdigest(), "normalizadoSha256": hashlib.sha256(bo).hexdigest(),
                "lateralOtrosCamposSha256": hashlib.sha256(bl).hexdigest(), "comprobaciones": cont, "cambios": cambios,
                "votos": len(out["votos"]), "acciones": sum(len(v["acciones"]) for v in out["votos"]),
                "nota": "Normalización sintáctica con polaridad verificada; ningún juicio semántico añadido, quitado ni reinterpretado."}
    open(reg, "w").write(json.dumps(registro, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps(registro, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
