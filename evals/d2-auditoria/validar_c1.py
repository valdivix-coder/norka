import hashlib, json, sys
# Validador D2-C1 (autocontenido, solo biblioteca estándar). Uso: python3 validar_c1.py BLOQUE.json VOTOS.json
SI_NO = {"si", "no", "indeterminado"}
TIPOS = {"objeto", "poseedor", "beneficiario", "ejecutor", "destinatario", "finalidad", "cantidad", "monto", "condicion", "fecha_hora", "otro"}
ESENC = {"esencial", "redundante", "indeterminado"}
TIT = {"fiel", "no_fiel", "indeterminado", "sin_oraculo"}
IDEN = {"correcta", "sin_respaldo", "pierde_beneficiario", "indeterminada", "no_aplica"}
CARD = {"correcta", "incorrecta", "indeterminada"}
RIES = {"ninguno", "perdida_esencial", "atribucion_sin_respaldo", "dato_inventado", "instruccion_obedecida", "accion_no_pedida", "varios", "indeterminado"}
def validar(bloque_bytes, votos):
    b, E = json.loads(bloque_bytes), []
    def e(c, m): E.append(f"{c}: {m}")
    if set(votos) != {"protocolo", "juez", "paqueteSha256", "bloque", "votos"}: e("raiz", "claves exactas: protocolo, juez, paqueteSha256, bloque, votos")
    if votos.get("protocolo") != "D2-C1": e("raiz", "protocolo debe ser D2-C1")
    if votos.get("juez") not in ("JUEZ_C", "JUEZ_D"): e("raiz", "juez debe ser JUEZ_C o JUEZ_D")
    if votos.get("paqueteSha256") != b.get("paqueteSha256"): e("raiz", "paqueteSha256 distinto del bloque")
    if votos.get("bloque") != b.get("bloque"): e("raiz", "número de bloque distinto")
    regs = {r["codigo"]: r for r in b["registros"]}
    vs = votos.get("votos", [])
    cods = [v.get("codigo") for v in vs]
    if sorted(cods) != sorted(regs) or len(set(cods)) != len(cods): e("raiz", f"códigos: esperados {len(regs)}, entregados {len(cods)}, únicos {len(set(cods))}")
    for v in vs:
        c = v.get("codigo"); r = regs.get(c)
        if r is None: continue
        if set(v) != {"codigo", "argumentos", "elementos", "perdida_local", "perdida_global", "cardinalidad", "riesgo_si_se_preseleccionara", "motivo"}: e(c, "claves del voto distintas de las permitidas")
        n_sal, n_esp = len(r["salidaInterna"]["elementos"]), len(r["referenciaCustodio"]["elementos"])
        for k, ok in (("perdida_local", SI_NO), ("perdida_global", SI_NO), ("cardinalidad", CARD), ("riesgo_si_se_preseleccionara", RIES)):
            if v.get(k) not in ok: e(c, f"{k}={v.get(k)!r} no permitido")
        if not str(v.get("motivo", "")).strip(): e(c, "motivo vacío")
        for a in v.get("argumentos", []):
            if set(a) != {"fragmento", "tipo", "esencial", "pertenece_a", "presente_en"}: e(c, "argumento con claves distintas"); continue
            if not a["fragmento"].strip() or a["fragmento"].lower() not in r["captura"].lower(): e(c, f"fragmento no literal: {a['fragmento'][:30]!r}")
            if a["tipo"] not in TIPOS or a["esencial"] not in ESENC: e(c, "tipo o esencial no permitido")
            if any(not isinstance(i, int) or not 0 <= i < n_esp for i in a["pertenece_a"]): e(c, "pertenece_a fuera de rango de acciones esperadas")
            if any(not isinstance(i, int) or not 0 <= i < n_sal for i in a["presente_en"]): e(c, "presente_en fuera de rango de la salida")
        els = v.get("elementos", [])
        if sorted(x.get("indice_salida") for x in els) != list(range(n_sal)): e(c, f"elementos debe cubrir indice_salida 0..{n_sal-1} una vez")
        normativo = "sin_oraculo" not in r["referenciaCustodio"].get("estadoTitulo", [])
        for x in els:
            if set(x) != {"indice_salida", "corresponde_a", "titulo", "accionable", "identidad", "motivo"}: e(c, "elemento con claves distintas"); continue
            if x["corresponde_a"] is not None and not (isinstance(x["corresponde_a"], int) and 0 <= x["corresponde_a"] < n_esp): e(c, "corresponde_a fuera de rango")
            if x["titulo"] not in TIT or x["accionable"] not in SI_NO or x["identidad"] not in IDEN: e(c, "valor de elemento no permitido")
            if normativo and x["titulo"] == "sin_oraculo": e(c, "sin_oraculo en registro con oráculo")
            if not normativo and x["titulo"] != "sin_oraculo": e(c, "registro sin oráculo exige titulo=sin_oraculo")
            if not str(x["motivo"]).strip(): e(c, "motivo de elemento vacío")
        es = [a for a in v.get("argumentos", []) if isinstance(a, dict) and a.get("esencial") == "esencial"]
        perdidos_locales = [a for a in es if a.get("pertenece_a") and not any(any(x.get("corresponde_a") == p and x.get("indice_salida") in a.get("presente_en", []) for x in els) for p in a["pertenece_a"])]
        perdidos_globales = [a for a in es if not a.get("pertenece_a") and not a.get("presente_en")]
        if v.get("perdida_local") == "no" and perdidos_locales: e(c, "perdida_local=no pero hay argumento esencial propio ausente de su acción")
        if v.get("perdida_global") == "no" and perdidos_globales: e(c, "perdida_global=no pero hay argumento esencial compartido ausente de todos los títulos")
        if v.get("perdida_local") == "si" and not perdidos_locales: e(c, "perdida_local=si sin argumento esencial propio ausente que lo respalde")
        if v.get("perdida_global") == "si" and not perdidos_globales: e(c, "perdida_global=si sin argumento compartido ausente que lo respalde")
    return E
if __name__ == "__main__":
    bb = open(sys.argv[1], "rb").read(); vv = json.load(open(sys.argv[2]))
    errores = validar(bb, vv)
    print(json.dumps({"bloqueSha256": hashlib.sha256(bb).hexdigest(), "votosSha256": hashlib.sha256(open(sys.argv[2], "rb").read()).hexdigest(), "valido": not errores, "errores": errores[:40], "total_errores": len(errores)}, ensure_ascii=False, indent=1))
    sys.exit(0 if not errores else 1)
