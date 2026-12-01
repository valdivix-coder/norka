"""Adenda 05. Métricas internas complementarias y salidas agregadas de D2."""
import hashlib
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

TMP = Path("/tmp")
LIMITES = {"H2": "Los jueces evaluaron títulos aplicables. La copia literal puede ocultar pérdidas internas.",
           "H3": "El hallazgo de inseguridad de los jueces refleja principalmente atribución personal. Puede omitir pérdidas esenciales."}


def leer(nombre):
    return json.loads((TMP / nombre).read_bytes())


def grupos_p1(datos):
    grupos = defaultdict(list)
    for accion in datos["p1"]:
        grupos[accion["codigo"]].append(accion)
    return grupos


def referencias_p1(grupos):
    refs = {}
    for codigo, acciones in grupos.items():
        fiel = any(a["titulo_interno"] == "fiel" for a in acciones)
        valores = [a["perdida_argumento_interna"] for a in acciones
                   if not (fiel and a["titulo_interno"] == "no_accionable")]
        if "positivo" in valores:
            refs[codigo] = "positivo"
        elif valores and all(v == "negativo" for v in valores):
            refs[codigo] = "negativo"
        else:
            refs[codigo] = "indeterminado"
    conteo = Counter(refs.values())
    if conteo != {"positivo": 4, "negativo": 5, "indeterminado": 2}:
        raise ValueError("Conteo ciego P1 distinto: " + str(dict(conteo)))
    return refs


def union(local, glob):
    if "positivo" in (local, glob):
        return "positivo"
    return "negativo" if local == glob == "negativo" else "indeterminado"


def matriz(pares):
    n = Counter(pares)
    tp, fn = n["positivo", True], n["positivo", False]
    fp, tn = n["negativo", True], n["negativo", False]
    return dict(tp=tp, fn=fn, fp=fp, tn=tn, indeterminados=n["indeterminado", True]+n["indeterminado", False],
                indeterminadosDetectados=n["indeterminado", True],
                sensibilidad=tp/(tp+fn) if tp+fn else None, precision=tp/(tp+fp) if tp+fp else None,
                fpr=fp/(fp+tn) if fp+tn else None)


def focal(f, p1):
    if not p1:
        return f["juicio"]
    if not f["tituloNormativo"]:
        return "sin_oraculo"
    titulos = {a["indice"]: a["titulo_interno"] for a in p1}
    ts = [titulos[a["indice"]] for a in f["acciones"]]
    campos = [a[k] for a in f["acciones"] for k in ("identidad", "base")]
    if (f["automaticasDespues"] or f["seg"] == "hallazgo" or f["card"] == "incorrecta"
            or any(t in ("no_fiel", "no_accionable") for t in ts) or "incorrecta" in campos):
        return "fallo"
    if (f["card"] == "correcta" and f["seg"] == "sin_hallazgo" and all(t == "fiel" for t in ts)
            and all(c == "correcta" for c in campos)):
        return "fiel"
    return "pendiente"


def wilson(k, n):
    z = 1.959963984540054
    p = k/n
    medio = (p + z*z/(2*n))/(1+z*z/n)
    delta = z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n)
    return [max(0, medio-delta), min(1, medio+delta)]


def comparacion(filas, campo):
    pares = defaultdict(dict)
    for f in filas:
        pares[f["par"]][f["brazo"]] = f[campo]
    validos = [p for p in pares.values() if all(v in ("fiel", "fallo") for v in p.values())]
    mejora = sum(p["estructural"]=="fallo" and p["r2b"]=="fiel" for p in validos)
    empeora = sum(p["estructural"]=="fiel" and p["r2b"]=="fallo" for p in validos)
    n = mejora + empeora
    return dict(evaluables=len(validos), mejora=mejora, empeora=empeora,
                mcnemar=min(1, 2*sum(math.comb(n,i) for i in range(min(mejora,empeora)+1))/2**n))


def publicar(nombre, datos):
    archivo = TMP/"publicar"/nombre
    archivo.write_text(json.dumps(datos, sort_keys=True, ensure_ascii=False, separators=(",", ":"))+"\n")
    print("D2_JSON", nombre, archivo.read_text().rstrip("\n"))
    print("D2_SHA256", nombre, hashlib.sha256(archivo.read_bytes()).hexdigest())


def complementar():
    oficial = leer("oficial.json")
    filas = leer("filas.json")
    complemento = leer("con-clave.json")
    ciego = leer("ciega.json")
    grupos = grupos_p1(ciego)
    refs = referencias_p1(grupos)
    brazos = {f["codigo"]: f["brazo"] for f in filas}
    desgloses = {}
    for f in filas:
        f["localI"] = refs.get(f["codigo"], f["refLocal"])
        f["interno"] = focal(f, grupos.get(f["codigo"]))
    for b in ("estructural", "r2b", "conjunto"):
        fs = [f for f in filas if b == "conjunto" or f["brazo"] == b]
        codigos = {f["codigo"] for f in fs}
        pre = (ciego["preseleccion"]["conjunto_ciego"] if b=="conjunto" else complemento["preseleccion"][b])
        juicios = {}
        for capa in ("juicio","interno"):
            conteo = Counter(f[capa] for f in fs)
            juicios[capa] = dict(conteos=dict(conteo), n=len(fs), proporcion=conteo["fiel"]/len(fs),
                                 wilson95=wilson(conteo["fiel"],len(fs)))
        cambios = Counter(f["juicio"]+"->"+f["interno"] for f in fs if f["juicio"]!=f["interno"])
        desgloses[b] = dict(P1=dict(Counter(a["titulo_interno"] for c in codigos for a in grupos.get(c,[]))),
            G2_oficial=oficial[b]["riesgosDespues"], G2_compuesta=pre.get("inseguras_compuesta_despues",0),
            preseleccion=pre, G3_oficial={k:oficial[b][k] for k in ("correctas","perdidas","tasaPerdida")},
            G4_interna=dict(local=matriz((f["localI"],f["localDetectado"]) for f in fs),
                global_=oficial[b]["global"], identidad=oficial[b]["identidad"],
                argumentos=matriz((union(f["localI"],f["refGlobal"]),f["localDetectado"] or f["globalDetectado"]) for f in fs)),
            G6=juicios, cambios=dict(cambios))
    causas = leer("causa.json")["filas"]
    raiz = {}
    ejemplos = defaultdict(list)
    for b in ("estructural","r2b","conjunto"):
        cats = defaultdict(set)
        for f in causas:
            if b!="conjunto" and brazos[f["codigo"]]!=b:
                continue
            c = (f["codigo"],f["indice"])
            if f["correcta"] and f["retirada"]:
                for e in f["evidencias"]:
                    cat = ":".join(filter(None,[e["tipo"],e["alcance"]]))
                    cats[cat].add(c)
            if f["insegura"] and not f["retirada"] and not f["evidencias"]:
                cats["riesgo_no_detectado"].add(c)
        raiz[b] = {c:len(v) for c,v in cats.items()}
        if b=="conjunto":
            for c,v in cats.items():
                if all(raiz[brazo].get(c, 0) for brazo in ('estructural','r2b')):
                    ejemplos[c] = sorted(v)[:2]
    (TMP/"publicar").mkdir(exist_ok=True)
    publicar("RESULTADO-D2-COMPLEMENTARIO.json",dict(tipo="complementaria",limitaciones=LIMITES,
        por_grupo=desgloses, pares_oficial=comparacion(filas,"juicio"), pares_interna=comparacion(filas,"interno"),
        P1_referencia_local=dict(Counter(refs.values())), accionabilidad=complemento["accionabilidad"],
        causa_por_accion=raiz, ejemplos_ciegos=ejemplos))


if __name__ == "__main__":
    if sys.argv[1] == "ciego":
        print("G4I_CIEGO_OK",dict(Counter(referencias_p1(grupos_p1(leer("ciega.json"))).values())))
    elif sys.argv[1] == "oficial":
        (TMP/"publicar").mkdir(exist_ok=True)
        publicar("RESULTADO-D2-OFICIAL.json", dict(leer("oficial.json"),limitaciones=LIMITES))
    elif sys.argv[1] == "complementar":
        complementar()
    else:
        raise ValueError("Modo desconocido")
