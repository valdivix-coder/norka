"""Verificación offline del original D2 y checkpoint de continuación. Sin proveedor ni D2 claro."""
import sys,json,zipfile,hashlib,re,collections,statistics
from pathlib import Path
h=lambda b:hashlib.sha256(b).hexdigest()
def verificar(zip_path,plan_path):
    b=Path(zip_path).read_bytes()
    assert h(b)=="00f1ace1ebb361c912c8bc3a2c40a383114fea398d0fce7d209b396318d4cbe6","ZIP"
    pbytes=Path(plan_path).read_bytes()
    assert h(pbytes)=="40840b9598bed4fd28d50e5005fe40d2ea88904920f4b600876551885a86f7b6","PLAN_ARCHIVO"
    p=json.loads(pbytes);plan=p["posiciones"]
    assert len(plan)==160 and len({q["sha256"] for q in plan})==160
    assert h(json.dumps(plan,ensure_ascii=False,separators=(",",":")).encode())==p["planSha256"]
    with zipfile.ZipFile(zip_path) as z:
        m=json.loads(z.read("manifiesto.json"))
        assert len(z.namelist())==35 and len(m)==34 and set(m)==set(z.namelist())-{"manifiesto.json"}
        assert all(h(z.read(k))==v for k,v in m.items()),"MANIFIESTO"
        c=json.loads(z.read("checkpoint.json"));s=json.loads(z.read("resumen.json"))
        assert h(z.read("checkpoint.json"))=="d685758c8be2b6e7d386d89e6de246dbe7389ff94103493a2d1c28898aae7e09"
        assert c["planSha256"]==p["planSha256"]==s["planSha256"]
        assert c["revision"]==s["revision"]=="f75ef915baee12fdda9d94f2e3b814b5722f3356"
        assert c["run"]==s["run"]=="46560672283" and c["solicitudes"]==s["solicitudes"]==31
        assert c["parada"]==s["parada"]=="HTTP_503" and s["validas"]==30 and s["reintentos"]==s["countTokens"]==0
        assert len(c["intentos"])==31
        for i,f in enumerate(c["intentos"]):
            q=plan[i]
            assert f["posicion"]==q["posicion"]==i+1 and f["id"]==q["id"] and f["brazo"]==q["brazo"] and f["shaEntrada"]==q["sha256"]
            assert f==json.loads(z.read(f"posicion-{i+1:03}.json"))
            assert h(f["respuesta"].encode())==f["shaRespuesta"]
            assert not re.search(r"AIza[0-9A-Za-z_-]{35}",f["respuesta"])
            j=json.loads(f["respuesta"])
            if i<30:
                assert f["estado"]=="valida" and f["http"]==200
                raw=json.loads("".join(x.get("text","") for x in j["candidates"][0]["content"]["parts"] if not x.get("thought")))
                assert raw==f["medicion"]["raw"] and j["modelVersion"]==f["medicion"]["modelo"]=="gemini-3.5-flash-lite"
                assert set(f["medicion"]["post"]["seleccionOriginal"])<=set(f["medicion"]["baseline"]["preseleccion"])
            else:
                assert f["estado"]=="fallida" and f["http"]==503 and f["medicion"] is None and j["error"]["status"]=="UNAVAILABLE"
        return {"version":"D2-checkpoint-continuacion-inactivo","activacion":False,"runOriginal":46560672283,"artefactoOriginal":15446160773,"shaZip":h(b),"shaCheckpoint":h(z.read("checkpoint.json")),"shaManifiesto":h(z.read("manifiesto.json")),"planSha256":p["planSha256"],"solicitudesHistoricas":31,"validasHistoricas":30,"parada":"HTTP_503","posicionFallida":31,"siguienteNoIntentada":32,"posicionesNoIntentadas":129,"paresCompletos":15,"posicionesProtegidas":[{"posicion":f["posicion"],"shaEntrada":f["shaEntrada"],"shaRespuesta":f["shaRespuesta"],"estado":f["estado"]} for f in c["intentos"]],"pendientes":[{"posicion":q["posicion"],"brazo":q["brazo"],"sha256":q["sha256"]} for q in plan[31:]],"reintentos":0,"countTokens":0,"nota":"No autoriza transporte; posición 31 no repetible sin dictamen y nueva autorización explícita. Consolidador congelado requiere 160 registros y no admite un par faltante."}
if __name__=="__main__":
    result=verificar(sys.argv[1],sys.argv[2])
    Path(sys.argv[3]).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print("D2_ORIGINAL_VERIFICADO",result["solicitudesHistoricas"],result["validasHistoricas"],result["posicionesNoIntentadas"])
