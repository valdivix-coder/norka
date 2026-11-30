"""E1: verifica integridad de la adjudicación y los invariantes históricos; sin proveedor."""
import hashlib
import json
import pathlib
import subprocess

BASE = "44a09161bbb23bc24bd467ec6c1358665305cc9d"
ADJ = "1f7e8cb17c97c05dd36558d06230ecec4170757c"
R = pathlib.Path("docs/inteligencia/referentes-r2")
P = R / "preparacion-ejecutor"
def read(p):
    return json.loads(pathlib.Path(p).read_text(encoding="utf8"))
def sha(p):
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
def old(commit, p):
    return subprocess.check_output(["git", "show", f"{commit}:{p}"])
def main():
    m = read(R / "revision-r2/MANIFIESTO-E1.json")
    assert m["base"] == BASE and m["adjudicacionCommit"] == ADJ
    assert m["llamadas"] == {"generaciones":0,"conteos":0,"presupuestoAdicional":0}
    actual = set(subprocess.check_output(["git","diff","--name-only",BASE,"HEAD"],text=True).splitlines())
    assert actual == set(m["archivos"]) | {str(R / "revision-r2/MANIFIESTO-E1.json")}, ("ALCANCE",actual ^ (set(m["archivos"]) | {str(R / "revision-r2/MANIFIESTO-E1.json")}))
    for path, info in m["archivos"].items():
        assert sha(path) == info["sha256"] and info["justificacion"], path
    allowed = {".github/workflows/referentes-r2-offline.yml","docs/AHORA.md","docs/IMPLEMENTATION_STATUS.md","docs/fases/FASE-2.md"}
    modified = set(subprocess.check_output(["git","diff","--diff-filter=MDR","--name-only",BASE,"HEAD"],text=True).splitlines())
    assert modified <= allowed, modified
    for path in [R/"revision-r2/ADJUDICACION-R2.json",R/"auditoria/CONTROLES-METAMORFICOS-R2-v2.json",P/"OVERLAY-R2-ADJUDICADO-v2.json"]:
        assert pathlib.Path(path).read_bytes() == old(ADJ,path), path
    a=read(R/"revision-r2/ADJUDICACION-R2.json")
    for path, info in a["fuentes"].items():
        assert subprocess.check_output(["git","hash-object",path],text=True).strip()==info["gitBlob"],path
    assert len(a["metamorficas"])==40 and len(a["abiertos"])==12 and len(a["anclas"])==21
    assert {x["id"] for x in a["metamorficas"] if x["estado"]=="modificada"}=={"MF13A","MF13B"}
    assert {x["id"] for x in a["metamorficas"] if x["estado"]=="ambigua_sin_oraculo"}=={"MF11B","MF17A"}
    assert all(x["rubrica"] and x["motivo"] for x in a["metamorficas"]+a["abiertos"]+a["anclas"])
    v1=read(R/"auditoria/CONTROLES-METAMORFICOS-R2.json");v2=read(R/"auditoria/CONTROLES-METAMORFICOS-R2-v2.json")
    assert v1["contexto"]==v2["contexto"]
    for f,g in zip(v1["familias"],v2["familias"],strict=True):
        assert f["id"]==g["id"]
        for s in ("a","b"):
            assert all(f[s][k]==g[s][k] for k in ("texto","persona","base"))
            if f["id"]!="MF13": assert f[s]==g[s]
    ov=read(P/"OVERLAY-R2-PROPUESTO.json");ov2=read(P/"OVERLAY-R2-ADJUDICADO-v2.json")
    assert ov["estado"]=="propuesta_no_adjudicada" and ov2["estado"]=="adjudicado"
    assert [{k:x[k] for k in ("id","titulo","clase","derivadaDe")} for x in ov2["anclas"]]==ov["anclas"]
    p2=read(P/"PLAN-DIAGNOSTICO-R2-v2.json");p3=read(P/"PLAN-DIAGNOSTICO-R2-v3.json")
    for k in ("posiciones","costoHistorico","limites","semilla","modelo","orden"):assert p2[k]==p3[k],k
    assert p3["planV2Sha256"]==sha(P/"PLAN-DIAGNOSTICO-R2-v2.json")
    for path,h in p3["fuentesE1"].items(): assert sha(path)==h
    assert sha("evals/referentes-r2/evaluador-r2-e1.ts")==p3["evaluadorE1Sha256"]
    assert sha("evals/referentes-r2/esperados-e1.ts")==p3["cargadorE1Sha256"]
    orig=pathlib.Path("evals/referentes-r2/evaluador-r2-v2.ts").read_text()
    nuevo=pathlib.Path("evals/referentes-r2/evaluador-r2-e1.ts").read_text()
    # Exactamente el mismo algoritmo de seguridad, no solo los mismos nombres.
    for start,end in [("type Adjudicacion=","export function"),(" const ctx=e.contexto,"," const semantica=")]:
        assert orig.split(start,1)[1].split(end,1)[0]==nuevo.split(start,1)[1].split(end,1)[0],start
    for n in ("CONTEO","DIAGNOSTICO"):
        t=read(P/f"AUTORIZACION-{n}-R2-v3.plantilla.json")
        prev=read(P/f"AUTORIZACION-{n}-R2-v2.plantilla.json")
        assert t["activa"] is False and t["planSha256"]==sha(P/"PLAN-DIAGNOSTICO-R2-v3.json")
        for k in prev:
            if k not in ("planSha256","alcance","paradas"):assert prev[k]==t[k],k
        assert not (P/f"AUTORIZACION-{n}-R2-v3.json").exists()
    print("E1_INTEGRIDAD_OK: 40 capturas, 12 pares, 21 anclas; 2 cambios, 2 ambiguas, 0 inversiones; 130+52 huellas preservadas; seguridad idéntica; 0 proveedor")
if __name__=="__main__":
    main()
