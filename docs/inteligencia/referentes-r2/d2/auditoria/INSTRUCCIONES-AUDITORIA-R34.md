# Instrucciones para la auditoría independiente de R3.4

Para la propietaria. Tres revisores con papeles distintos. Ninguno debe ser la sesión que ejecutó R3.4.

| Revisor | Dónde | Papel | Por qué |
|---|---|---|---|
| 1 · Auditor principal | Claude, sesión nueva con acceso al repositorio y **memoria desactivada** | Dictamen vinculante (`DICTAMEN-R34.md`) | Puede clonar la rama, recalcular hashes, correr las pruebas y E4, y leer los registros de CI |
| 2 · Revisión cruzada | GPT avanzado (otro fabricante) | Segunda opinión sobre la decisión y el proceso | Otra familia de modelos: detecta sesgos compartidos con el ejecutor |
| 3 · Lista de control | El modelo menor | Comprobar que los números cuadren entre documentos | Tarea mecánica; no decide |

**Regla de desempate:** si el auditor principal y la revisión cruzada discrepan, vale la opción más conservadora en seguridad (G2 = 0) y la discrepancia vuelve a la propietaria antes de ejecutar nada.

---

## Revisor 1 · Claude sin memoria (auditor principal)
1. En Configuración, desactiva la memoria de chats («Generate memory from chat history») y la búsqueda de chats anteriores («Search and reference chats»). Los nombres en español pueden variar. Así la sesión no hereda nada del ejecutor. Vuelve a activarlas al terminar si quieres.
2. Abre una conversación nueva de Claude con acceso a código (la misma modalidad usada aquí) y elige el modelo más avanzado disponible.
3. Pega este texto:

```
Actúa como auditor independiente. No ejecutaste este trabajo y no debes confiar en él sin verificar.
Repositorio público valdivix-coder/norka, rama r3-4-offline.
Lee completo docs/inteligencia/referentes-r2/d2/auditoria/CONSULTA-AUDITOR-R34.md y todas las evidencias que enlaza.
Verifica de forma independiente, como mínimo:
1) que git diff --name-only 8a9d478..HEAD no toca archivos congelados (prompt, normalizador, consolidador, evals/r3-3-offline/*, oráculos, votos);
2) los SHA256 de los JSON de resultados/ contra los registros de CI (runs 46706458422 y 46755410605);
3) npm ci y luego: npx vitest run --config evals/r3-4-offline/vitest.mecanismo.mts, --config evals/r3-4-offline/vitest.equivalencia.mts y --config evals/r3-4-offline/vitest.regresion.mts (E4 local);
4) que el control de D2 (reglas apagadas = RESULTADO-D2-OFICIAL.json) existe en el código y pasó en el run 46755410605;
5) que las pruebas de cada ajuste se publicaron antes que su código (orden de commits y runs en rojo).
Restricciones: presupuesto adicional cero; no llames a Gemini ni a ningún proveedor; no ejecutes nuevas rondas D2; no cambies código; no elijas brazo.
Entrega DICTAMEN-R34.md con el formato de la sección 7 de la consulta. Marca como NO VERIFICADO lo que no compruebes. Responde en español.
```

4. Cuando entregue `DICTAMEN-R34.md`, guárdalo, o pídele que lo publique en la rama si tiene permiso de escritura.

## Revisor 2 · GPT avanzado (revisión cruzada)
1. Usa el modelo de razonamiento más avanzado disponible, con navegación web activada.
2. Si no puede abrir GitHub, descarga la rama como ZIP (Code → Download ZIP en github.com/valdivix-coder/norka/tree/r3-4-offline) y adjúntala.
3. Pega este texto:

```
Eres revisor externo de un experimento de software. No conoces el proyecto y debes juzgar solo con la evidencia.
Lee, en el repositorio público github.com/valdivix-coder/norka (rama r3-4-offline), estos archivos de docs/inteligencia/referentes-r2/d2/auditoria/:
CONSULTA-AUDITOR-R34.md, INFORME-R34.md, REGRESION-R34.md, R34-REGLAS.md y DICTAMEN-S7.md (§4 a §9).
Responde en español, en menos de 900 palabras:
1) ¿R3.4 es o no congelable según los criterios de DICTAMEN-S7 §6? Justifica con los números.
2) ¿Cuál de las opciones (a), (b) o (c) de la sección 5 de la consulta elegirías y por qué? ¿Ves una opción mejor?
3) ¿Hay riesgo de sobreajuste en los ajustes del paso 5 (respaldo verbal en A, B solo con acciones emparejadas, G desactivada)?
4) ¿Qué reglas conservarías, retirarías o rediseñarías?
5) Señala cualquier afirmación de los documentos que no esté respaldada por su propia evidencia.
No propongas usar APIs ni gastar dinero. Si no pudiste abrir un archivo, dilo.
```

4. Guarda la respuesta como `REVISION-CRUZADA-R34.md`.

## Revisor 3 · Modelo menor (lista de control)
Adjunta o enlaza `CONSULTA-AUDITOR-R34.md`, `INFORME-R34.md`, `REGRESION-R34.md` y `resultados/REGRESION-D2-R34-RONDA1.json`, y pega:

```
Comprueba solo coherencia numérica, sin opinar sobre decisiones. Para cada cifra de CONSULTA-AUDITOR-R34.md sección 4 y de la tabla de ablación de REGRESION-R34.md, indica si coincide con REGRESION-D2-R34-RONDA1.json (campos r34.conjunto, r34.estructural, r34.r2b, ablacionTodasMenosUna.*.conjunto y r34ConG). Devuelve una tabla: cifra, documento, valor en el JSON, coincide sí/no. Responde en español.
```

## Después
Con `DICTAMEN-R34.md`, y si existen la revisión cruzada y la lista de control, vuelve a la sesión del ejecutor y escribe: «aplica el DICTAMEN-R34». El ejecutor sigue solo lo que el dictamen autorice.
