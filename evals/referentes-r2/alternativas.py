"""Construcción determinista de las alternativas R2 desde la base estructural.

Solo texto: no contiene cliente, endpoint, claves ni llamadas a proveedor.
Ejecutar desde la raíz:  python3 evals/referentes-r2/alternativas.py [--escribir]
Sin --escribir solo verifica que los archivos publicados coinciden con la construcción.
"""
import hashlib
import json
import pathlib
import sys

BASE = pathlib.Path("docs/inteligencia/auditoria-v784-generativa/CANDIDATA-PROMPT.txt")
P0 = pathlib.Path("docs/inteligencia/referentes-r2/CANDIDATA-R2-P0.txt")
SALIDA = pathlib.Path("docs/inteligencia/referentes-r2/auditoria")
BASE_SHA = "6276100b88a569c1ed743dc35d03b5301220c37c658efd61ff144d73e4c64732"
P0_SHA = "063cedad8b248ee703cb8a2200ba0ffe05aa45b264121e320eed59bbe010fe97"
TOPE = 9864  # longitud JS de V7.8.3 compacta, cuyo coste real (159227) quedó bajo 159867.

# Factor T (título): sustituye la regla 3 completa y traslada «conserva nombre en título» desde la regla 4.
R3_BASE = ("3 TÍTULO autónomo (repite objeto elíptico), fiel, en infinitivo salvo nota; conserva literal toda "
           "condición («si…»), montos y cantidades como se escribieron («25 lucas», «$15.000»); nada ajeno al texto.")
R3_T = ("3 TÍTULO autónomo (repite objeto elíptico), fiel, en infinitivo salvo nota: objeto y a qué pertenece o "
        "sirve, con igual relación; el clítico puede ser cosa y la persona no la sustituye. Poseedor o beneficiario "
        "fuera de persona_a_cargo va al título. Conserva literal toda condición («si…»), montos y cantidades como "
        "se escribieron («25 lucas», «$15.000»); nada ajeno al texto.")
T = [
    ("T1", R3_BASE, R3_T),
    ("T2", "Fuera de catálogo: conserva nombre en título, persona null, baja;", "Fuera de catálogo: persona null, baja;"),
]
# Factor R (rol): persona_base expresa respaldo representable en el catálogo.
R = [
    ("R1", "referida: antecedente único nombrado", "referida: antecedente único del catálogo nombrado"),
    ("R2", "persona null, baja; no sustituyas.", "ninguna, persona null, baja; no sustituyas."),
    ("R3", "Dos beneficiarios o referencia ambigua: null, baja.", "Dos beneficiarios o referencia ambigua: ninguna, null, baja."),
]
ALTERNATIVAS = {"A": ["T"], "B": ["T", "R"], "C": ["R"]}
NOMBRES = {"A": "R2-A título solo (brazo de ablación)", "B": "R2-B título + rol (recomendada para diagnóstico)", "C": "R2-C rol solo (brazo de ablación)"}


def largo_js(s: str) -> int:
    return len(s.encode("utf-16-le")) // 2


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def construir(base: str, factores: list) -> str:
    t = base
    for f in factores:
        for _id, a, b in {"T": T, "R": R}[f]:
            assert t.count(a) == 1, (f, _id, a)
            t = t.replace(a, b)
    return t


def main() -> None:
    braw = BASE.read_bytes()
    assert sha(braw) == BASE_SHA, "BASE_ALTERADA"
    assert sha(P0.read_bytes()) == P0_SHA, "P0_ALTERADA"
    base = braw.decode("utf-8")
    escribir = "--escribir" in sys.argv
    resumen = {"base": {"ruta": str(BASE), "sha256": BASE_SHA, "caracteresJS": largo_js(base)}, "tope": TOPE, "alternativas": {}}
    for k, factores in ALTERNATIVAS.items():
        texto = construir(base, factores)
        n = largo_js(texto)
        assert n <= TOPE, (k, n)
        lb, lt = base.split("\n"), texto.split("\n")
        assert len(lb) == len(lt), "ORDEN_O_LINEAS_ALTERADOS"
        cambiadas = [i for i, (x, y) in enumerate(zip(lb, lt)) if x != y]
        assert all(lb[i].split()[0] == lt[i].split()[0] for i in cambiadas)
        assert {lb[i].split()[0] for i in cambiadas} <= {"3", "4"}, "SOLO_REGLAS_3_Y_4"
        ruta = SALIDA / f"ALTERNATIVA-R2-{k}.txt"
        if escribir:
            ruta.parent.mkdir(parents=True, exist_ok=True)
            ruta.write_bytes(texto.encode("utf-8"))
        assert ruta.read_bytes() == texto.encode("utf-8"), "ARCHIVO_DISTINTO:" + str(ruta)
        resumen["alternativas"][k] = {
            "nombre": NOMBRES[k], "ruta": str(ruta), "sha256": sha(texto.encode("utf-8")), "caracteresJS": n,
            "delta": n - largo_js(base), "margenTope": TOPE - n, "factores": factores,
            "ediciones": [e[0] for f in factores for e in {"T": T, "R": R}[f]],
            "reglasModificadas": sorted({lb[i].split()[0] for i in cambiadas}, reverse=True),
            "lineasIdenticas": len(lb) - len(cambiadas), "lineasTotales": len(lb),
        }
    rec = SALIDA.parent / "CANDIDATA-R2-RECOMENDADA.txt"
    b = (SALIDA / "ALTERNATIVA-R2-B.txt").read_bytes()
    if escribir:
        rec.write_bytes(b)
    assert rec.read_bytes() == b, "RECOMENDADA_DISTINTA_DE_B"
    resumen["recomendada"] = {"ruta": str(rec), "igualA": "B", "sha256": sha(b)}
    p0 = P0.read_text(encoding="utf-8")
    resumen["p0"] = {"ruta": str(P0), "sha256": P0_SHA, "caracteresJS": largo_js(p0)}
    print(json.dumps(resumen, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
