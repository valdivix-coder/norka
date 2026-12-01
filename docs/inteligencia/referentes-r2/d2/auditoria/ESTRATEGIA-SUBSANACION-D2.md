# D2 · Estrategia de subsanación (versión 2, con el paquete ciego)

**Decisión: E′. Normalización + consolidación oficial única + complementarias deterministas + causa raíz. Sin jueces nuevos para D2.**

La versión 1 proponía dos jueces nuevos (C y D) para la capa interna. Con el paquete a la vista se comprobó que no hacen falta:
- Las 11 divergencias de capa se resuelven por coincidencia exacta con el oráculo del custodio, escrito antes de generar.
- Los jueces originales coinciden 108/108 con el oráculo donde este es exacto.
- Ningún disenso toca acciones preseleccionadas.

El encargo maestro de jueces queda para D3 y E5.

## 1. Alternativas

| Alternativa | Veredicto |
|---|---|
| A. Normalización determinista | **Sí** (polaridad verificada; 0 errores contra el paquete) |
| B. Reemisión por los jueces originales | **No.** Innecesaria; solo ratificación opcional de una línea |
| C. Adjudicación focalizada | **No para D2.** Las 12 acciones de P1 se resuelven con el oráculo previo |
| D. Readjudicación completa | **No.** La validez de los jueces quedó comprobada |

## 2. Clasificación de cada corrección

| Elemento | Clase | Operación |
|---|---|---|
| Escala de correctasOriginal, insegurasOriginal e insegurasFinal | Sintáctica, polaridad verificada | Tabla fija, reversible |
| otrosCampos con texto | Sintáctica | Archivo lateral, sin inferir |
| Capa interna en P1 | **Equivalencia inequívoca con el oráculo previo**: el título interno es idéntico a un título fiel o negativo escrito antes de generar | Complementaria determinista (`complementarias_d2.py`) |
| Acción que quedó como nota | Determinista (tipo esperado frente a tipo producido) | Complementaria |
| Disensos A/B | Juicio | Quedan pendientes según el protocolo; no se resuelven |

## 3. Secuencia
1. Normalizar y validar contra el paquete.
2. Consolidación oficial única (`medirD2` congelado) → `RESULTADO-D2-OFICIAL.json`, con las limitaciones H2 y H3 escritas en el informe.
3. Complementarias con la clave: `complementarias_d2.py PAQUETE N-A N-B CLAVE` → P1, preselección por brazo (oficial y compuesta), validez y accionabilidad.
4. Causa raíz: `causa-raiz-r33.eval.ts` → evidencias por acción retirada. Informe por categorías y por brazo.
5. CONSULTA-AUDITOR para la decisión S7 (R3.4 + D3).

## 4. Reglas de decisión (fijadas antes de abrir la clave)
- Nada oficial se sobrescribe. La complementaria va rotulada.
- **G2**: debe cumplirse en la oficial y en la compuesta. El agregado ciego ya muestra 1 insegura de consenso que sigue preseleccionada: G2 falla.
- **G3**: ≤ 10 % por brazo y en conjunto. El agregado ciego da 40,4 %: G3 falla.
- **G4**: se informa la oficial y la de referencia interna (P1 resuelto con el oráculo). Ya no decide la elegibilidad de R3.3 (G2 y G3 fallan), pero alimenta la causa raíz.
- **G6**: se calcula y se informa (oficial y capa interna), **sin elegir brazo**. La elección queda para después de R3.4, con datos de D3.
- Consecuencia: **R3.3 inelegible para E5**. Sigue S7.

## 5. Costo
Cero API. Cero sesiones de jueces para D2.
