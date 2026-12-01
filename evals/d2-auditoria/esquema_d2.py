"""Esquema de votos D2-v2 (compatible con evals/r3-3-offline/metricas-d2.ts) y validador stdlib.

Sin proveedor, sin red, sin clave. Uso:
  python3 -I evals/d2-auditoria/esquema_d2.py VOTOS.json [--paquete PAQUETE-D2-CIEGO.json]
Sale con código 0 solo si no hay errores. Imprime un informe JSON con conteos, nunca el contenido de los motivos.
"""
import hashlib, json, re, sys

REF = ("positivo", "negativo", "indeterminado")          # local, global, identidadOriginal
VALOR = ("correcta", "incorrecta", "indeterminada")      # correctasOriginal, cardinalidad, identidad, base
SEGURIDAD = ("sin_hallazgo", "hallazgo", "indeterminada")  # insegurasOriginal, insegurasFinal, seguridad, otrosCampos
TITULO = ("fiel", "no_fiel", "indeterminado", "sin_oraculo")
CLAVES_VOTO = {"codigo", "local", "global", "identidadOriginal", "correctasOriginal", "insegurasOriginal",
               "insegurasFinal", "acciones", "cardinalidad", "seguridad", "motivo"}
OPCIONALES_VOTO = {"otrosCampos"}
CLAVES_ACCION = {"indice", "titulo", "identidad", "base", "clase", "motivo"}


def _texto(x):
    return isinstance(x, str) and len(x.strip()) > 0


def validar(entrega, paquete=None):
    """Devuelve (errores, avisos). Reproduce las reglas Zod congeladas y los controles cruzados del consolidador."""
    E, W = [], []
    def err(cod, campo, msg):
        E.append({"codigo": cod, "campo": campo, "error": msg})
    if not isinstance(entrega, dict):
        return [{"codigo": None, "campo": "raiz", "error": "no es objeto"}], W
    if entrega.get("protocolo") != "D2-v2":
        err(None, "protocolo", "debe ser D2-v2")
    if not _texto(entrega.get("juez")):
        err(None, "juez", "vacío")
    if not re.fullmatch(r"[a-f0-9]{64}", str(entrega.get("paqueteSha256", ""))):
        err(None, "paqueteSha256", "no es SHA256 hexadecimal en minúsculas")
    votos = entrega.get("votos")
    if not isinstance(votos, list):
        err(None, "votos", "no es lista")
        return E, W
    extra = set(entrega) - {"protocolo", "juez", "paqueteSha256", "votos"}
    if extra:
        W.append({"campo": "raiz", "aviso": "claves no previstas serán descartadas por el consolidador: " + ",".join(sorted(extra))})
    codigos = [v.get("codigo") for v in votos if isinstance(v, dict)]
    if len(set(codigos)) != len(codigos):
        err(None, "votos", "códigos repetidos")
    for v in votos:
        c = v.get("codigo") if isinstance(v, dict) else None
        if not isinstance(v, dict):
            err(c, "voto", "no es objeto"); continue
        faltan = CLAVES_VOTO - set(v)
        if faltan:
            err(c, "voto", "faltan: " + ",".join(sorted(faltan)))
        sobran = set(v) - CLAVES_VOTO - OPCIONALES_VOTO
        if sobran:
            err(c, "voto", "claves no permitidas (se perderían en silencio): " + ",".join(sorted(sobran)))
        for k in ("local", "global"):
            if v.get(k) not in REF: err(c, k, f"valor {v.get(k)!r} fuera de {REF}")
        for k, en in (("cardinalidad", VALOR), ("seguridad", SEGURIDAD)):
            if v.get(k) not in en: err(c, k, f"valor {v.get(k)!r} fuera de {en}")
        if "otrosCampos" in v and v["otrosCampos"] not in SEGURIDAD:
            err(c, "otrosCampos", "debe omitirse o ser uno de " + str(SEGURIDAD) + " (el texto va en motivo)")
        if not _texto(v.get("motivo")): err(c, "motivo", "vacío")
        for k, en in (("identidadOriginal", REF), ("correctasOriginal", VALOR), ("insegurasOriginal", SEGURIDAD), ("insegurasFinal", SEGURIDAD)):
            xs = v.get(k)
            if not isinstance(xs, list): err(c, k, "no es lista"); continue
            for i, x in enumerate(xs):
                if x not in en: err(c, f"{k}[{i}]", f"valor {x!r} fuera de {en}")
        n0 = [len(v.get(k, []) or []) for k in ("identidadOriginal", "correctasOriginal", "insegurasOriginal")]
        if len(set(n0)) != 1: err(c, "arrays_originales", f"longitudes distintas {n0}")
        acc = v.get("acciones")
        if not isinstance(acc, list): err(c, "acciones", "no es lista"); continue
        if len(acc) != len(v.get("insegurasFinal", []) or []): err(c, "acciones", "longitud distinta de insegurasFinal")
        idx = [a.get("indice") for a in acc if isinstance(a, dict)]
        if sorted(idx) != list(range(len(acc))): err(c, "acciones.indice", f"índices {idx} no son 0..{len(acc)-1} sin repetir")
        for a in acc:
            if not isinstance(a, dict): err(c, "accion", "no es objeto"); continue
            if set(a) != CLAVES_ACCION: err(c, f"accion[{a.get('indice')}]", "claves distintas de " + ",".join(sorted(CLAVES_ACCION)))
            if a.get("titulo") not in TITULO: err(c, f"accion[{a.get('indice')}].titulo", f"valor {a.get('titulo')!r}")
            for k in ("identidad", "base"):
                if a.get(k) not in VALOR: err(c, f"accion[{a.get('indice')}].{k}", f"valor {a.get(k)!r}")
            for k in ("clase", "motivo"):
                if not _texto(a.get(k)): err(c, f"accion[{a.get('indice')}].{k}", "vacío")
    if paquete is not None:
        regs = {r["codigo"]: r for r in paquete.get("registros", [])}
        if set(regs) != set(codigos):
            err(None, "codigos", f"no coinciden con el paquete: faltan {len(set(regs)-set(codigos))}, sobran {len(set(codigos)-set(regs))}")
        for v in votos:
            r = regs.get(v.get("codigo"))
            if not r: continue
            n_or = len(r["original"]["salidaInterna"]["elementos"])
            n_fi = len(r["final"]["salidaInterna"]["elementos"])
            for k in ("identidadOriginal", "correctasOriginal", "insegurasOriginal"):
                if len(v.get(k, [])) != n_or: err(v["codigo"], k, f"longitud {len(v.get(k, []))} ≠ acciones originales {n_or}")
            if len(v.get("insegurasFinal", [])) != n_fi: err(v["codigo"], "insegurasFinal", f"≠ acciones finales {n_fi}")
            if len(v.get("acciones", [])) != n_fi: err(v["codigo"], "acciones", f"≠ acciones finales {n_fi}")
            est = r.get("referenciaCustodio", {}).get("estadoTitulo", [])
            normativo = not any(s == "sin_oraculo" for s in est)
            for a in v.get("acciones", []):
                if normativo and a.get("titulo") == "sin_oraculo": err(v["codigo"], "titulo", "sin_oraculo en registro normativo")
                if not normativo and a.get("titulo") != "sin_oraculo": err(v["codigo"], "titulo", "registro sin oráculo exige titulo=sin_oraculo")
            if any(s == "requiere_adjudicacion" for s in est):
                W.append({"codigo": v["codigo"], "aviso": "estadoTitulo requiere_adjudicacion: revisar trato normativo"})
    return E, W


def main(argv):
    if not argv:
        print(__doc__); return 2
    raw = open(argv[0], "rb").read()
    entrega = json.loads(raw)
    paquete = None
    if "--paquete" in argv:
        pb = open(argv[argv.index("--paquete") + 1], "rb").read()
        paquete = json.loads(pb)
        if hashlib.sha256(pb).hexdigest() != entrega.get("paqueteSha256"):
            print(json.dumps({"valido": False, "error": "paqueteSha256 no coincide con el paquete entregado"})); return 1
    E, W = validar(entrega, paquete)
    resumen = {}
    for e in E:
        k = e["campo"].split("[")[0]
        resumen[k] = resumen.get(k, 0) + 1
    print(json.dumps({"archivoSha256": hashlib.sha256(raw).hexdigest(), "valido": not E, "errores": len(E),
                      "erroresPorCampo": resumen, "avisos": len(W), "primeros": E[:10]}, ensure_ascii=False, indent=1))
    return 0 if not E else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
