# D2 · Estrategia de subsanación

**Decisión: E, híbrida.** Conserva las 320 evaluaciones, corrige solo lo sintáctico y somete a juicio independiente únicamente lo que es semántico.

## 1. Evaluación de alternativas

| Alternativa | Ventajas | Riesgos y costo | Veredicto |
|---|---|---|---|
| A. Normalización determinista | Sin pérdida de independencia ni costo; reversible | Solo vale para lo sintáctico; no resuelve H2 a H4 | **Sí, como paso 1** (polaridad verificada) |
| B. Reemisión de formato por los jueces originales | Ratifica la escala | Las sesiones pueden haberse cerrado (chats temporales); reemitir 160 votos invita a rejuzgar y a cambiar votos sin control; explicar la escala puede sesgar | **Solo ratificación opcional de una línea**, no bloqueante |
| C. Adjudicación focalizada | Corrige H2 a H4 donde importan; costo acotado | Requiere dos sesiones nuevas | **Sí, como paso 5** |
| D. Readjudicación completa | Instrumento limpio | Descarta evidencia válida; costo ×3; no justificada | **Solo si la calibración de C es < 80 %** |

## 2. Clasificación de cada corrección

| Elemento | Clase | Operación |
|---|---|---|
| correctasOriginal positivo/negativo/indeterminado | Sintáctica, polaridad verificada (C1 y C2 con 0 contradicciones) | correcta/incorrecta/indeterminada |
| insegurasOriginal / insegurasFinal | Sintáctica: la escala del problema es la misma que en identidadOriginal | hallazgo/sin_hallazgo/indeterminada |
| otrosCampos con texto | Sintáctica: el campo es opcional y no decide métricas | Retirar del voto y guardar el texto íntegro en un archivo lateral. Sin inferir categoría |
| Capa del título, local/global interno, accionabilidad, tipo de riesgo | Juicio | D2-C1 (paso 5) |
| Disensos (20 registros) | Juicio | Oficial: quedan pendientes, como dice el protocolo. D2-C1 los rejuzga solo como sensibilidad |

## 3. Secuencia (orden obligatorio)

1. **Normalizar** con `evals/d2-auditoria/normalizar_votos.py`. Hashes esperados: A `dc42dc0b…14b3a6`, B `50ba58cf…afa357`. Validar con `esquema_d2.py --paquete`.
2. **Ratificación opcional**: solo si las sesiones originales siguen abiertas, enviar el mensaje de una línea del HANDOFF. La falta de respuesta no bloquea.
3. **Construir y sellar el paquete D2-C1 antes de abrir la clave**:
   - P1, divergencia de capa (regla determinista sobre el paquete): un registro entra si alguna acción original tiene título interno distinto del título aplicable (comparación de texto normalizado), si una acción interna de tipo distinto de nota aparece como nota en la capa aplicable, o si cambia el número de elementos entre las capas interna y aplicable.
   - P2: los 20 registros con algún disenso entre A y B.
   - P3, calibración: 24 registros del resto, los primeros por SHA256(paqueteSha256 + ":" + código) en orden ascendente.
   - Bloques de 20 como máximo, en orden por código. Contenido por registro: código, captura, contexto, referencia del custodio y **solo la salida interna original**. Sin normalizada, aplicable, final, preselección ni señales de compuerta.
4. **Consolidación oficial única** (`medirD2`, congelado) con los votos normalizados y la clave. Publicar como «D2-v2 oficial», con las limitaciones H2 a H4 escritas en el mismo informe.
5. **Adjudicación D2-C1**: JUEZ_C y JUEZ_D, sesiones nuevas en modo temporal o incógnito, con `ENCARGO-MAESTRO-JUECES-D2.md`. Validación con `PROTOCOLO-VALIDACION-JUECES.md`.
6. **Métricas complementarias** (rotuladas «complementaria D2-C1»; no reemplazan lo oficial):
   - **Calibración**: acuerdo C/D frente a A/B en P3 sobre pérdida local/global y título (%, κ).
   - **G4c**: referencia en la capa interna. P1 usa C∩D; el resto usa A∩B solo si la calibración es ≥ 90 %. Disenso C/D = indeterminado.
   - **G2c**: preseleccionadas antes o después con hallazgo de seguridad de cualquiera de A o B, o título no_fiel de cualquiera de A o B (capa aplicable), o identidad incorrecta de cualquiera, o alerta automática. En P1, se suma `riesgo_si_se_preseleccionara ≠ ninguno` de C o D.
   - **G3c**: la oficial, más los disensos que reducen el denominador.
   - **G6i** (fidelidad de la capa interna): P1 con C∩D y el resto con la oficial; McNemar exacto e intervalo de Wilson.
   - **Accionabilidad**: tasa de acciones esperadas que quedaron como nota, por brazo (descriptiva).

## 4. Reglas de decisión (fijadas antes de abrir la clave)

- Nada oficial se sobrescribe.
- **G2**: debe cumplirse con la oficial **y** con G2c. Siempre rige la lectura más estricta.
- **G4**: decide G4c, con los mismos umbrales (sensibilidad ≥ 90 %, identidad 100 %, FPR ≤ 10 %). Si la calibración da entre 80 y 90 %, G4c se calcula solo con P1+P2+P3 y se informa como provisional, con CONSULTA-AUDITOR. Si da menos de 80 %: alternativa D.
- **G6**: decide la regla prerregistrada oficial. Si la oficial y G6i eligen brazos distintos, o la diferencia está dentro del intervalo de 95 %, se hace CONSULTA-AUDITOR, sin elección automática.
- **G3**: igual que la oficial (≤ 10 %), y se informa el denominador perdido por disensos.

## 5. Costo

Cero API. Dos sesiones nuevas de la propietaria. Unos 45 a 70 registros por juez (P1+P2+P3, a confirmar al construir el paquete), en bloques de 20.

## 6. Vuelta atrás

Originales intactos y custodiados. Normalizados y lateral con hashes. El paquete C se sella antes de la clave. Cualquier paso puede repetirse desde los originales.
