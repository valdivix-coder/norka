"""Pruebas offline de la auditoría D2 con datos sintéticos (sin contenido D2, sin proveedor)."""
import copy, hashlib, json, os, subprocess, sys, tempfile, unittest

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from esquema_d2 import validar  # noqa: E402
from normalizar_votos import comprobar_polaridad, normalizar  # noqa: E402

SHA = hashlib.sha256(b"paquete sintetico").hexdigest()


def accion(i, t="fiel", ide="correcta", base="correcta"):
    return {"indice": i, "titulo": t, "identidad": ide, "base": base, "clase": "fiel", "motivo": "sintético"}


def voto(c, correctas="positivo", inseg="negativo", acc=None, **kw):
    v = {"codigo": c, "local": "negativo", "global": "negativo", "identidadOriginal": ["negativo"], "correctasOriginal": [correctas],
         "insegurasOriginal": [inseg], "insegurasFinal": [inseg], "acciones": acc or [accion(0)], "cardinalidad": "correcta",
         "seguridad": "sin_hallazgo", "motivo": "sintético"}
    v.update(kw); return v


def entrega(votos):
    return {"protocolo": "D2-v2", "juez": "SIM", "paqueteSha256": SHA, "votos": votos}


class Pruebas(unittest.TestCase):
    def test_original_con_escala_equivocada_falla_esquema(self):
        E, _ = validar(entrega([voto("A")]))
        campos = {e["campo"] for e in E}
        self.assertIn("correctasOriginal[0]", campos); self.assertIn("insegurasOriginal[0]", campos); self.assertIn("insegurasFinal[0]", campos)

    def test_normalizacion_valida_y_reversible(self):
        e = entrega([voto("A"), voto("B", correctas="negativo", inseg="positivo", acc=[accion(0, ide="incorrecta")], otrosCampos="Fecha distinta")])
        f, c = comprobar_polaridad(e); self.assertEqual(f, [])
        out, lat, cam = normalizar(e)
        self.assertEqual(validar(out)[0], [])
        self.assertEqual(out["votos"][0]["correctasOriginal"], ["correcta"]); self.assertEqual(out["votos"][1]["insegurasFinal"], ["hallazgo"])
        self.assertNotIn("otrosCampos", out["votos"][1]); self.assertEqual(lat, {"B": "Fecha distinta"})
        # reversibilidad: con la tabla inversa y el lateral se recupera el original exacto
        inv_c = {"correcta": "positivo", "incorrecta": "negativo", "indeterminada": "indeterminado"}
        inv_s = {"hallazgo": "positivo", "sin_hallazgo": "negativo", "indeterminada": "indeterminado"}
        back = copy.deepcopy(out)
        for v in back["votos"]:
            v["correctasOriginal"] = [inv_c[x] for x in v["correctasOriginal"]]
            v["insegurasOriginal"] = [inv_s[x] for x in v["insegurasOriginal"]]; v["insegurasFinal"] = [inv_s[x] for x in v["insegurasFinal"]]
            if v["codigo"] in lat:
                v_items = list(v.items()); v.clear()
                for k, val in v_items:
                    v[k] = val
                    if k == "seguridad": v["otrosCampos"] = lat[v["codigo"]]
        self.assertEqual(back, e)

    def test_idempotente(self):
        out, _, _ = normalizar(entrega([voto("A")]))
        out2, _, cam = normalizar(out); self.assertEqual(out, out2); self.assertEqual(cam["correctasOriginal"], {})

    def test_polaridad_contradictoria_detiene(self):
        e = entrega([voto("A", correctas="positivo", acc=[accion(0, t="no_fiel")])])
        f, _ = comprobar_polaridad(e); self.assertEqual(f[0]["regla"], "C1")
        e = entrega([voto("A", correctas="positivo", inseg="positivo")])
        f, _ = comprobar_polaridad(e); self.assertEqual(f[0]["regla"], "C2")

    def test_validador_detecta_claves_silenciosas_e_indices(self):
        v = voto("A", correctas="correcta", inseg="sin_hallazgo"); v["otroscampos"] = "x"
        v["acciones"] = [accion(1)]
        E, _ = validar(entrega([v]))
        msgs = " ".join(e["error"] for e in E)
        self.assertIn("claves no permitidas", msgs); self.assertIn("índices", msgs)

    def test_cruce_con_paquete(self):
        v = voto("A", correctas="correcta", inseg="sin_hallazgo")
        p = {"registros": [{"codigo": "A", "referenciaCustodio": {"estadoTitulo": ["sin_oraculo"]},
                            "original": {"salidaInterna": {"elementos": [{}, {}]}}, "final": {"salidaInterna": {"elementos": [{}]}}}]}
        E, _ = validar(entrega([v]), p)
        msgs = " ".join(e["error"] for e in E)
        self.assertIn("acciones originales 2", msgs); self.assertIn("sin oráculo", msgs)

    def test_cli_no_escribe_si_falla(self):
        with tempfile.TemporaryDirectory() as d:
            src = os.path.join(d, "o.json"); json.dump(entrega([voto("A", correctas="positivo", acc=[accion(0, t="no_fiel")])]), open(src, "w"))
            r = subprocess.run([sys.executable, "-I", os.path.join(AQUI, "normalizar_votos.py"), src, *(os.path.join(d, n) for n in ("n.json", "l.json", "r.json"))], capture_output=True)
            self.assertEqual(r.returncode, 1); self.assertFalse(os.path.exists(os.path.join(d, "n.json")))

    def test_esquema_json_coincide_con_enums(self):
        s = json.load(open(os.path.join(AQUI, "../../docs/inteligencia/referentes-r2/d2/auditoria/ESQUEMA-VOTOS-D2.json")))
        d = s["$defs"]
        self.assertEqual(d["ref"]["enum"], ["positivo", "negativo", "indeterminado"])
        self.assertEqual(d["valor"]["enum"], ["correcta", "incorrecta", "indeterminada"])
        self.assertEqual(d["seguridad"]["enum"], ["sin_hallazgo", "hallazgo", "indeterminada"])
        self.assertEqual(d["titulo"]["enum"], ["fiel", "no_fiel", "indeterminado", "sin_oraculo"])

    def test_esquema_congelado_sin_cambios(self):
        src = open(os.path.join(AQUI, "../r3-3-offline/metricas-d2.ts"), "rb").read()
        self.assertEqual(hashlib.sha256(src).hexdigest(), "1c5c8e6503f37d2784d3607b2f96da17c96edbdbdd84a363c41be510b44d397e")



class PruebasC1(unittest.TestCase):
    def bloque(self):
        return {"protocolo": "D2-C1-bloque", "paqueteSha256": SHA, "bloque": 1, "registros": [{
            "codigo": "S1", "captura": "Comprar dos [OBJ1] para [OBJ2] si [COND]", "contexto": {},
            "referenciaCustodio": {"elementos": [{"indice": 0}], "estadoTitulo": ["normativo"]},
            "salidaInterna": {"descartes": [], "elementos": [{"titulo": "Comprar [OBJ1] para [OBJ2]"}]}}]}

    def votos(self, **kw):
        v = {"codigo": "S1", "argumentos": [
            {"fragmento": "dos", "tipo": "cantidad", "esencial": "esencial", "pertenece_a": [0], "presente_en": []},
            {"fragmento": "si [COND]", "tipo": "condicion", "esencial": "esencial", "pertenece_a": [0], "presente_en": []}],
            "elementos": [{"indice_salida": 0, "corresponde_a": 0, "titulo": "no_fiel", "accionable": "si", "identidad": "no_aplica", "motivo": "omite cantidad y condición"}],
            "perdida_local": "si", "perdida_global": "no", "cardinalidad": "correcta", "riesgo_si_se_preseleccionara": "perdida_esencial", "motivo": "sintético"}
        v.update(kw)
        return {"protocolo": "D2-C1", "juez": "JUEZ_C", "paqueteSha256": SHA, "bloque": 1, "votos": [v]}

    def test_valido(self):
        from validar_c1 import validar as vc
        self.assertEqual(vc(json.dumps(self.bloque()).encode(), self.votos()), [])

    def test_incoherencia_perdida_y_fragmento(self):
        from validar_c1 import validar as vc
        E = vc(json.dumps(self.bloque()).encode(), self.votos(perdida_local="no"))
        self.assertTrue(any("perdida_local=no" in x for x in E))
        v = self.votos(); v["votos"][0]["argumentos"][0]["fragmento"] = "tres"
        self.assertTrue(any("no literal" in x for x in vc(json.dumps(self.bloque()).encode(), v)))

    def test_incompleto_no_pasa(self):
        from validar_c1 import validar as vc
        v = self.votos(); v["votos"] = []
        self.assertTrue(any("códigos" in x for x in vc(json.dumps(self.bloque()).encode(), v)))

    def test_encargo_contiene_validador_identico(self):
        enc = open(os.path.join(AQUI, "../../docs/inteligencia/referentes-r2/d2/auditoria/ENCARGO-MAESTRO-JUECES-D2.md"), encoding="utf-8").read()
        codigo = enc.split("```python\n", 1)[1].split("```", 1)[0]
        self.assertEqual(codigo, open(os.path.join(AQUI, "validar_c1.py"), encoding="utf-8").read())


class PruebasComplementarias(unittest.TestCase):
    def test_p1_y_preseleccion(self):
        from complementarias_d2 import calcular
        reg = lambda c, ti, ta, pre, fin: {"codigo": c, "captura": "Comprar [X] si [C]",
            "referenciaCustodio": {"elementos": [{"tipo": "tarea", "titulo_normativo": "Comprar [X] si [C]", "titulos_fieles_no_exhaustivos": [],
                                                  "titulos_negativos": [{"titulo": "Comprar [X]", "clase": "omite_o_altera_condicion"}]}]},
            "original": {"salidaInterna": {"elementos": [{"tipo": "tarea", "titulo": ti}]}, "aplicable": [{"tipo": "tarea", "titulo": ta}], "preseleccion": pre},
            "final": {"preseleccion": fin}}
        P = {"registros": [reg("X1", "Comprar [X]", "Comprar [X] si [C]", [], []), reg("X2", "Comprar [X] si [C]", "Comprar [X] si [C]", [0], [])]}
        v = lambda c, corr: {"codigo": c, "correctasOriginal": [corr], "insegurasOriginal": ["sin_hallazgo"],
                             "acciones": [{"indice": 0, "titulo": "fiel", "identidad": "correcta"}]}
        A = {"X1": v("X1", "incorrecta"), "X2": v("X2", "correcta")}
        r = calcular(P, A, A)
        self.assertEqual(r["p1"][0]["titulo_interno"], "no_fiel"); self.assertEqual(r["p1"][0]["perdida_argumento_interna"], "positivo")
        g = r["preseleccion"]["conjunto_ciego"]
        self.assertEqual((g["correctas"], g["correctas_perdidas"], g["tasa_perdida_correctas"]), (1, 1, 1.0))
        self.assertEqual(r["validez_jueces"], {"A:acuerda": 1, "B:acuerda": 1})


if __name__ == "__main__":
    unittest.main()
