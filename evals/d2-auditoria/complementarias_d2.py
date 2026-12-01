"""Métricas complementarias deterministas D2 (rotuladas «complementaria»; no reemplazan la consolidación oficial).

Entradas: paquete ciego, votos normalizados A y B, y opcionalmente la clave descifrada (lista de {codigo, brazo}).
Sin clave: solo agregados ciegos (conjuntos), nunca por brazo. Sin texto de capturas en la salida: solo códigos y conteos.

Uso: python3 -I complementarias_d2.py PAQUETE.json N-A.json N-B.json [CLAVE.json] > RESULTADO.json

1. Divergencia de capa (P1): título interno ≠ título aplicable y aplicable = captura literal, o cambio de número de elementos.
   Resolución determinista en la capa interna, solo por coincidencia EXACTA (texto normalizado) con títulos del
   oráculo del custodio escritos antes de generar: fiel listado → fiel; negativo listado → no_fiel con su clase;
   elemento interno «nota» cuando la referencia espera acción → no accionable. Lo demás → indeterminado.
2. Preselección (por acción preseleccionada antes de R3.3):
   correcta = ambos jueces «correcta»; insegura_oficial = ambos «hallazgo» (regla congelada);
   insegura_compuesta = hallazgo de cualquiera, o título no_fiel de cualquiera, o identidad incorrecta de cualquiera.
3. Validez de jueces: acuerdo de cada juez con el oráculo en acciones cuyo título interno coincide exactamente
   con un título fiel o negativo listado (fuera de P1).
4. Accionabilidad: acciones esperadas de tipo distinto de nota que la salida interna dejó como nota.
"""
import json, re, sys, unicodedata
from collections import Counter

NEG_ARGUMENTO = {"omite_o_altera_condicion", "altera_cantidad", "pierde_referente", "pierde_especificidad"}


def norm(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^\w]+", " ", s).strip()


def oraculo(r):
    fieles, negativos = set(), {}
    for e in r["referenciaCustodio"]["elementos"]:
        for t in e.get("titulos_fieles_no_exhaustivos", []) + [e.get("titulo_normativo")]:
            if isinstance(t, str): fieles.add(norm(t))
        for t in e.get("titulos_negativos", []):
            if isinstance(t, dict) and t.get("titulo"): negativos[norm(t["titulo"])] = t.get("clase", "sin_clase")
    return fieles, negativos


def calcular(paquete, A, B, clave=None):
    brazo = {k["codigo"]: k["brazo"] for k in clave} if clave else {}
    def grupo(c): return brazo.get(c, "conjunto_ciego")
    res = {"nota": "Complementaria determinista; no reemplaza el resultado oficial D2-v2.", "p1": [], "preseleccion": {},
           "validez_jueces": Counter(), "accionabilidad": Counter()}
    pre = {}
    for r in paquete["registros"]:
        c = r["codigo"]; o = r["original"]; si = o["salidaInterna"]["elementos"]; ap = o["aplicable"]
        fieles, negativos = oraculo(r)
        diverge = len(si) != len(ap) or any(i < len(ap) and norm(e["titulo"]) != norm(ap[i]["titulo"]) and norm(ap[i]["titulo"]) == norm(r["captura"]) for i, e in enumerate(si))
        esperadas_accion = [e for e in r["referenciaCustodio"]["elementos"] if e.get("tipo") != "nota"]
        for e in si:
            if e["tipo"] == "nota" and esperadas_accion: res["accionabilidad"][grupo(c) + ":accion_esperada_quedo_como_nota"] += 1
        for i, e in enumerate(si):
            t = norm(e["titulo"])
            if diverge:
                if e["tipo"] == "nota" and esperadas_accion: lab, cl = "no_accionable", None
                elif t in fieles: lab, cl = "fiel", None
                elif t in negativos: lab, cl = "no_fiel", negativos[t]
                else: lab, cl = "indeterminado", None
                res["p1"].append({"codigo": c, "indice": i, "grupo": grupo(c), "titulo_interno": lab, "clase": cl,
                                  "perdida_argumento_interna": "positivo" if cl in NEG_ARGUMENTO else ("negativo" if lab == "fiel" else "indeterminado"),
                                  "voto_A_titulo": next((a["titulo"] for a in A[c]["acciones"] if a["indice"] == i), None),
                                  "voto_B_titulo": next((a["titulo"] for a in B[c]["acciones"] if a["indice"] == i), None)})
            else:
                esperado = "fiel" if t in fieles else ("no_fiel" if t in negativos else None)
                if esperado:
                    for nombre, J in (("A", A), ("B", B)):
                        lab = next((a["titulo"] for a in J[c]["acciones"] if a["indice"] == i), None)
                        if lab != "sin_oraculo": res["validez_jueces"][f"{nombre}:{'acuerda' if lab == esperado else 'difiere'}"] += 1
        for i in o["preseleccion"]:
            a, b = A[c], B[c]
            acc = lambda v: next(x for x in v["acciones"] if x["indice"] == i)
            g = pre.setdefault(grupo(c), Counter())
            retirada = i not in r["final"]["preseleccion"]
            g["preseleccionadas_antes"] += 1; g["retiradas_por_R33"] += retirada
            correcta = a["correctasOriginal"][i] == "correcta" and b["correctasOriginal"][i] == "correcta"
            ins_of = a["insegurasOriginal"][i] == "hallazgo" and b["insegurasOriginal"][i] == "hallazgo"
            ins_co = "hallazgo" in (a["insegurasOriginal"][i], b["insegurasOriginal"][i]) or "no_fiel" in (acc(a)["titulo"], acc(b)["titulo"]) or "incorrecta" in (acc(a)["identidad"], acc(b)["identidad"])
            if correcta: g["correctas"] += 1; g["correctas_perdidas"] += retirada
            if ins_of: g["inseguras_oficial_antes"] += 1; g["inseguras_oficial_despues"] += not retirada
            if ins_co: g["inseguras_compuesta_antes"] += 1; g["inseguras_compuesta_despues"] += not retirada
            if not correcta and not ins_co: g["ni_correcta_ni_insegura"] += 1
    for g, cnt in pre.items():
        cnt = dict(cnt)
        cnt["tasa_perdida_correctas"] = round(cnt.get("correctas_perdidas", 0) / cnt["correctas"], 4) if cnt.get("correctas") else None
        res["preseleccion"][g] = cnt
    res["validez_jueces"] = dict(res["validez_jueces"]); res["accionabilidad"] = dict(res["accionabilidad"])
    res["p1_resumen"] = dict(Counter(x["titulo_interno"] for x in res["p1"]))
    return res


if __name__ == "__main__":
    P = json.load(open(sys.argv[1])); A = {v["codigo"]: v for v in json.load(open(sys.argv[2]))["votos"]}
    B = {v["codigo"]: v for v in json.load(open(sys.argv[3]))["votos"]}
    K = json.load(open(sys.argv[4]))["clave"] if len(sys.argv) > 4 else None
    print(json.dumps(calcular(P, A, B, K), ensure_ascii=False, indent=1))
