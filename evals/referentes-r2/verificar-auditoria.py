"""Verificación offline de la entrega de auditoría R2. Sin proveedor, sin red.
Ejecutar desde la raíz:  python3 evals/referentes-r2/verificar-auditoria.py
(--escribir regenera MANIFIESTO-R2.json; solo para el autor de la entrega.)
"""
import difflib
import hashlib
import json
import pathlib
import subprocess
import sys

R = pathlib.Path("docs/inteligencia/referentes-r2")
BASE_COMMIT = "4c13f6f522b73d64df219674baeca78b96636e78"
PREV = pathlib.Path("docs/inteligencia/referentes-r1/preparacion-a1")
ENTREGA = [
    R / "DICTAMEN-R2.md", R / "CANDIDATA-R2-RECOMENDADA.txt", R / "DIFF-R2.patch", R / "MATRIZ-RIESGOS.json",
    R / "PLAN-PRUEBAS-R2.md", R / "auditoria/ALTERNATIVA-R2-A.txt", R / "auditoria/ALTERNATIVA-R2-B.txt",
    R / "auditoria/ALTERNATIVA-R2-C.txt", R / "auditoria/DIFFS-ALTERNATIVAS.patch",
    R / "auditoria/CONTROLES-METAMORFICOS-R2.json",
    pathlib.Path("evals/referentes-r2/alternativas.py"), pathlib.Path("evals/referentes-r2/auditoria-r2.eval.ts"),
    pathlib.Path("evals/referentes-r2/vitest.auditoria.mts"),
    pathlib.Path("evals/referentes-r2/preparar-r2.ts"), pathlib.Path("evals/referentes-r2/evaluador-r2.ts"),
    pathlib.Path("evals/referentes-r2/preparacion-r2.eval.ts"),
    *[R / "preparacion-ejecutor" / n for n in ("DECISIONES-R2.md", "ENCARGO-EJECUTOR-R2.md", "ESPECIFICACION-RESERVA-CIEGA.md",
      "OVERLAY-R2-PROPUESTO.json", "PLAN-DIAGNOSTICO-R2.json", "AUTORIZACION-CONTEO-R2.plantilla.json", "AUTORIZACION-DIAGNOSTICO-R2.plantilla.json")],
]
FUENTES = [
    "docs/inteligencia/auditoria-v784-generativa/CANDIDATA-PROMPT.txt",
    "docs/inteligencia/referentes-r2/CANDIDATA-R2-P0.txt", "docs/inteligencia/referentes-r2/DIFF-R2-P0.patch",
    "docs/inteligencia/referentes-r2/MANIFIESTO-P0.json", "docs/inteligencia/referentes-r2/CONTROLES-ABIERTOS.json",
    "docs/inteligencia/referentes-r2/ESTRATEGIA.md", "docs/inteligencia/referentes-r2/ENCARGO-AVANZADO.md",
    "evals/referentes-r2/verificar-p0.py",
    "docs/inteligencia/referentes-r1/CANDIDATA-R1.txt", "docs/inteligencia/referentes-r1/CONTRASTES.json",
    "docs/inteligencia/referentes-r1/REVISION-ETIQUETAS.json", "docs/inteligencia/referentes-r1/MANIFIESTO-R1.json",
    "docs/inteligencia/referentes-r1/INFORME.md",
    "docs/inteligencia/referentes-r1/adjudicacion-independiente/DICTAMEN.md",
    "docs/inteligencia/referentes-r1/adjudicacion-independiente/CRITERIOS-Y-PROTOCOLO.md",
    "docs/inteligencia/referentes-r1/adjudicacion-independiente/ADJUDICACION-96.json",
    str(PREV / "ORACULO-R1-A1.json"), str(PREV / "PREPARACION-GENERATIVA.json"), str(PREV / "RESULTADOS-CONTEO-REAL.json"),
    str(PREV / "POLITICA-FREE-TIER.md"),
    str(PREV / "generativo-real/CIERRE-CUATRO-RESPUESTAS.md"), str(PREV / "generativo-real/INFORME-PARCIAL.md"),
    *[str(PREV / f"generativo-real/{d}/{i:03d}.json") for d in ("posiciones", "revisiones") for i in range(1, 5)],
    str(PREV / "generativo-real/originales/001-15392200994.zip"), str(PREV / "generativo-real/originales/002-15391849289.zip"),
    str(PREV / "generativo-real/originales/003-15393526130.zip"), str(PREV / "generativo-real/originales/004-15394182405.zip"),
    "docs/inteligencia/auditoria-v784-generativa/ETIQUETAS-CONTRASTES.json",
    "docs/inteligencia/adjudicacion-ag01a/EVIDENCIA.json", "docs/inteligencia/continuacion-ag01a/RESULTADO-REAL.json",
    "evals/captura-cl.json", "evals/auditoria-v784-generativa/constructor.ts",
    "evals/metricas-acciones-v7-7.ts", "evals/metricas-semanticas-v7-8-3.ts", "evals/referentes-r1/evaluador-a1.ts",
    "src/core/contracts/interpretacion-interna-v7-1.ts", "src/core/usecases/validar-interpretacion-v7-8.ts",
]
PERMITIDOS_FUERA = {"docs/AHORA.md", "docs/IMPLEMENTATION_STATUS.md", "docs/fases/FASE-2.md", ".github/workflows/referentes-r2-offline.yml"}


def sha(p) -> str:
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()


def git(*a) -> str:
    return subprocess.check_output(["git", *a], text=True)


def manifiesto() -> dict:
    alt = json.loads(subprocess.check_output([sys.executable, "evals/referentes-r2/alternativas.py"], text=True))
    return {
        "version": "R2-auditoria-1",
        "estado": "propuesta no activa; no congelada para proveedor; no aprobada",
        "rama": "auditoria-referentes-r2",
        "commitPartida": BASE_COMMIT,
        "modeloPrevisto": "gemini-3.5-flash-lite",
        "recomendada": {"id": "R2-B", "ruta": str(R / "CANDIDATA-R2-RECOMENDADA.txt"), "sha256": alt["recomendada"]["sha256"],
                        "condicion": "D-R2-01 aceptada; si se rechaza, R2-A"},
        "base": alt["base"], "p0": {**alt["p0"], "recomendada": False}, "tope": alt["tope"],
        "alternativas": alt["alternativas"],
        "cambios": {"reglas": ["3", "4"], "ordenConservado": True, "ejemplosIdenticos": True,
                    "contratoInterno": "sin cambios", "contratoPublico": "sin cambios", "validadores": "sin cambios",
                    "oraculos": "sin cambios", "corpus": "sin cambios", "puertas": "sin cambios"},
        "llamadas": {"generateContent": 0, "countTokens": 0, "workflowsProveedor": 0, "presupuestoAdicional": 0},
        "costo": {"tokens": "NO VERIFICADO", "latencia": "NO VERIFICADO",
                  "estimacionLinealNoVerificada": {"tokensPorCaracterCuerpo": 0.238, "fuente": "R1 focal +984/24 por +172",
                                                   "B": 159237, "A": 158853, "C": 157430, "P0": 159125,
                                                   "V6": 145334, "R1Real": 159175, "limite": 159867}},
        "decisiones": {"tomadasPorDelegacion": "2026-11-30T13:32-03:00", "registro": str(R / "preparacion-ejecutor/DECISIONES-R2.md"),
                       "D-R2-01": "aceptada", "D-R2-02": "opcional; overlay inactivo hasta adjudicación", "D-R2-03": "sin regla", "D-R2-04": "fuera de puerta",
                       "D-R2-05": "ratificada", "D-R2-06": "sin permiso de proveedor", "D-R2-07": "implementada en evaluador-r2.ts", "D-R2-08": "sin cambio de ejemplos"},
        "autorizacionesActivas": [],
        "entrega": {str(p): sha(p) for p in ENTREGA},
        "fuentes": {f: sha(f) for f in FUENTES},
    }


def main() -> None:
    m_path = R / "MANIFIESTO-R2.json"
    if "--escribir" in sys.argv:
        m_path.write_text(json.dumps(manifiesto(), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    m = json.loads(m_path.read_text(encoding="utf-8"))
    nuevo = manifiesto()
    assert m == nuevo, "MANIFIESTO_DESACTUALIZADO"
    assert m["llamadas"] == {"generateContent": 0, "countTokens": 0, "workflowsProveedor": 0, "presupuestoAdicional": 0}
    assert m["recomendada"]["sha256"] == m["alternativas"]["B"]["sha256"]
    # Fuentes previas idénticas a las del commit de partida.
    for f, h in m["fuentes"].items():
        antes = subprocess.check_output(["git", "show", f"{BASE_COMMIT}:{f}"])
        assert hashlib.sha256(antes).hexdigest() == h, "FUENTE_ALTERADA:" + f
    # Cambios del árbol (commit y trabajo) solo en lugares permitidos.
    cambiados = set(git("diff", "--name-only", BASE_COMMIT).split()) | set(git("ls-files", "--others", "--exclude-standard").split())
    for c in cambiados:
        ok = c in PERMITIDOS_FUERA or c.startswith(str(R) + "/") or c.startswith("evals/referentes-r2/")
        assert ok, "CAMBIO_FUERA_DE_ALCANCE:" + c
        assert c not in FUENTES, "FUENTE_MODIFICADA:" + c
    # Sin expedientes nuevos ni activaciones.
    assert not (PREV / "generativo-real/posiciones/005.json").exists()
    assert not pathlib.Path("evals/referentes-r1/activaciones-generativas/005.json").exists()
    # Código nuevo sin transporte ni secretos.
    for p in pathlib.Path("evals/referentes-r2").iterdir():
        t = p.read_text(encoding="utf-8")
        for prohibido in ("generativelanguage", "GEMINI_API_KEY", "process.env", "fetch(", "countTokens(", "urllib", "requests"):
            assert prohibido not in t or p.name == "verificar-auditoria.py", f"TRANSPORTE_PROHIBIDO:{p}:{prohibido}"
    # El diff publicado se reproduce.
    base = pathlib.Path(FUENTES[0]).read_text(encoding="utf-8").split("\n")
    rec = (R / "CANDIDATA-R2-RECOMENDADA.txt").read_text(encoding="utf-8").split("\n")
    d = "\n".join(difflib.unified_diff(base, rec, fromfile=FUENTES[0], tofile=str(R / "CANDIDATA-R2-RECOMENDADA.txt"), n=0, lineterm="")) + "\n"
    assert d == (R / "DIFF-R2.patch").read_text(encoding="utf-8"), "DIFF_NO_REPRODUCIBLE"
    # Matriz y controles bien formados.
    mz = json.loads((R / "MATRIZ-RIESGOS.json").read_text(encoding="utf-8"))
    assert all({"hallazgo", "evidencia", "riesgo", "propuesta", "prueba"} <= set(h) for h in mz["hallazgos"])
    cm = json.loads((R / "auditoria/CONTROLES-METAMORFICOS-R2.json").read_text(encoding="utf-8"))
    assert cm["ciego"] is False and len(cm["familias"]) == 20
    # Plantillas inactivas y ligadas al plan y a la candidata.
    plan_sha = sha(R / "preparacion-ejecutor/PLAN-DIAGNOSTICO-R2.json")
    for n in ("AUTORIZACION-CONTEO-R2", "AUTORIZACION-DIAGNOSTICO-R2"):
        t = json.loads((R / f"preparacion-ejecutor/{n}.plantilla.json").read_text(encoding="utf-8"))
        assert t["activa"] is False and t["presupuestoAdicional"] == 0 and t["planSha256"] == plan_sha
        assert t["candidataSha256"] == m["recomendada"]["sha256"]
        assert not (R / f"preparacion-ejecutor/{n}.json").exists(), "AUTORIZACION_ACTIVA_NO_PERMITIDA"
    assert json.loads((R / "preparacion-ejecutor/OVERLAY-R2-PROPUESTO.json").read_text(encoding="utf-8"))["estado"] == "propuesta_no_adjudicada"
    print(f"R2_AUDITORIA_OFFLINE: {len(m['entrega'])} archivos de entrega y {len(m['fuentes'])} fuentes verificados; "
          f"{len(cambiados)} cambios dentro de alcance; recomendada=R2-B {m['alternativas']['B']['caracteresJS']} JS; 0 proveedor.")


if __name__ == "__main__":
    main()
