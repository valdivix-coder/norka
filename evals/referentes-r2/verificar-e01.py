"""Verificación local E0.1. No modifica archivos; no abre la reserva."""
import hashlib
import json
import pathlib
import subprocess

R = pathlib.Path("docs/inteligencia/referentes-r2")
P = R / "preparacion-ejecutor"
M = R / "revision-r2/MANIFIESTO-E0.1.json"
BASE = "8fe437aad0c9500c9a2fa033d342d4c553b0f4b2"

def read(p):
    return json.loads(pathlib.Path(p).read_text(encoding="utf8"))

def sha(p):
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()

def main():
    m = read(M)
    assert m["base"] == BASE and m["llamadas"] == {"generaciones": 0, "conteos": 0, "presupuestoAdicional": 0}
    actual = set(subprocess.check_output(["git", "diff", "--name-only", BASE, "HEAD"], text=True).splitlines())
    assert actual == set(m["archivos"]) | {str(M)}, ("ALCANCE", actual ^ (set(m["archivos"]) | {str(M)}))
    for path, info in m["archivos"].items():
        assert info["justificacion"] and sha(path) == info["sha256"], ("HUELLA", path)
    assert sha("docs/PROMPT-MAESTRO.md") == m["promptMaestroSha256"]
    assert sha(R / "MANIFIESTO-R2.json") == m["manifiestoHistoricoSha256"]
    old = read(P / "PLAN-DIAGNOSTICO-R2.json")
    new = read(P / "PLAN-DIAGNOSTICO-R2-v2.json")
    assert new["planOriginalSha256"] == sha(P / "PLAN-DIAGNOSTICO-R2.json")
    assert new["semilla"] == old["semilla"] == 20261130
    assert len(new["posiciones"]) == 130 and len(new["costoHistorico"]) == 52
    assert [{k:v for k,v in x.items() if k != "bytesUtf8"} for x in new["posiciones"]] == old["posiciones"]
    assert new["costoHistorico"] == old["costoHistorico"]
    assert sum(x["brazo"] == "estructural" for x in new["posiciones"][::2]) == 33
    assert all(x["bytesUtf8"] >= x["bytes"] for x in new["posiciones"])
    diag = read(P / "AUTORIZACION-DIAGNOSTICO-R2-v2.plantilla.json")
    conteo = read(P / "AUTORIZACION-CONTEO-R2-v2.plantilla.json")
    for k in ("maxPosiciones", "maxSolicitudes", "maxReintentos", "reintentos", "reintentoSemantico"):
        assert diag[k] == new["limites"][k]
    assert (diag["maxPosiciones"], diag["maxSolicitudes"], diag["maxReintentos"]) == (130, 143, 13)
    for t in (diag, conteo):
        assert not t["activa"] and t["presupuestoAdicional"] == 0
        assert t["planSha256"] == sha(P / "PLAN-DIAGNOSTICO-R2-v2.json")
        assert t["candidataSha256"] == read(R / "MANIFIESTO-R2.json")["recomendada"]["sha256"]
    assert conteo["maxSolicitudes"] == 52 and conteo["reintentos"] == 0 and conteo["generaciones"] == 0
    assert conteo["puerta"] == read(P / "AUTORIZACION-CONTEO-R2.plantilla.json")["puerta"]
    rutas = read(P / "RUTAS-E1-v2.json")
    assert rutas["estado"] == "no_adjudicado"
    assert not pathlib.Path(rutas["overlayAdjudicado"]).exists()
    assert not pathlib.Path(rutas["controlesVersionados"]).exists()
    for nombre in ("AUTORIZACION-CONTEO-R2-v2", "AUTORIZACION-DIAGNOSTICO-R2-v2"):
        assert not (P / (nombre + ".json")).exists()
    print("E0.1_INTEGRIDAD_OK:", len(m["archivos"]), "archivos, 130 posiciones y 52 cuerpos preservados; 0 proveedor")

if __name__ == "__main__":
    main()
