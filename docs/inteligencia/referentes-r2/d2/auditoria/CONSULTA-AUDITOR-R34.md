# Consulta al auditor · R3.4 (paso 6)

1-dic-2026 · Repositorio `valdivix-coder/norka` (público), rama `r3-4-offline`, commit de referencia: el que contiene este archivo. Documento autosuficiente: el auditor no necesita memoria del proyecto.

## 1. Contexto mínimo
norka interpreta capturas de voz o texto de tareas familiares con Gemini. Las **compuertas** son reglas deterministas posteriores que solo pueden bajar la confianza de una acción y sacarla de la preselección automática. Nunca cambian títulos ni personas.
- **R3.3** perdía 19 de 47 acciones correctas en D2 y dejaba pasar 1 insegura.
- **DICTAMEN-S7** fijó cómo desarrollar **R3.4**: criterios §6, preparación de D3 §7 y paradas §8.
- El ejecutor terminó los pasos 1–5 y pide dictamen antes de cualquier congelación.

## 2. Qué se pide
Un dictamen independiente sobre:
1. **Elegibilidad:** ¿coincides en que R3.4 no es congelable (R2 y R3 incumplidos)?
2. **Decisión siguiente**, entre las opciones de la sección 5 u otra justificada.
3. **Validez del proceso:**
   - ¿Fueron legítimos los ajustes del paso 5 (respaldo verbal en A, B restringida a acciones emparejadas, G desactivada)?
   - ¿Fue correcto no gastar las rondas D2 2 y 3?
4. **Reglas:** conservar, retirar o rediseñar cada una de A–G (en especial B y F, sin efecto medible, y E, que retira 1 correcta).
5. **D3:** ¿se mantiene la preparación (§7 del dictamen S7) y con qué compuerta?
6. Correcciones obligatorias, autorizaciones, criterios de aceptación y condiciones de parada para el próximo tramo.

## 3. Evidencia a revisar (todo en la rama)
| Qué | Dónde |
|---|---|
| Mandato y criterios | `docs/inteligencia/referentes-r2/d2/auditoria/DICTAMEN-S7.md` (§4 a §9) |
| Causa primaria | `INFORME-C1-CAUSA-PRIMARIA.md`, `resultados/CAUSA-PRIMARIA-CIEGA.json` |
| Reglas | `R34-REGLAS.md`, incluidas las notas de implementación |
| Regresión y veredicto | `REGRESION-R34.md`, `resultados/REGRESION-E4-R34.json`, `resultados/REGRESION-D2-R34-RONDA1.json` |
| Informe | `INFORME-R34.md` |
| Código | `evals/r3-4-offline/compuertas.ts` y pruebas `mecanismo.eval.ts`, `equivalencia.eval.ts`, `regresion-e4.eval.ts`, `regresion-d2.eval.ts` |
| CI | Runs 46706458422 (C1), 46730605556 (falló por el workflow) y 46731130132 (d1f187e, rojo previo tras corregir el workflow), 46753089821 (implementación), 46754930599 (rojo del ajuste), 46755410605 (D2 ronda 1) en github.com/valdivix-coder/norka/actions |

## 4. Datos clave (D2 ronda 1; control: reglas apagadas = resultado oficial)
| | R3.3 oficial | R3.4 |
|---|---|---|
| G3 conjunto | 19/47 (40,4 %) | 4/47 (8,5 %; Clopper-Pearson 95 % superior: 20,4 %) |
| G3 estructural / R2-B | 10/25 / 9/22 | 2/25 / 2/22 |
| G2 oficial | 1 → 1 | 1 → 1 |
| G2 compuesta | 2 → 1 | 2 → 1 |
| Argumentos TP / FN / FP | 8 / 5 / 48 | 7 / 6 / 37 |
| Identidad TP / FN / FP | 5 / 8 / 4 | 5 / 8 / 0 |
| E4: perdidas / riesgos / TP | 0/43 · 6→0 · 21 y 11 | 0/43 · 6→0 · 21 y 11 |
| p95 | — | 0,19 ms (D2) / 0,23 ms (E4) |

## 5. Opciones (el ejecutor no decide)
- **(a) Parada de R3.4 y riesgo de rol a otra capa.** La confusión poseedor/beneficiario pasa a un prerregistro aparte (prompt R4 o regla de preselección con criterios propios). Las reglas A, C y D quedan como candidatas a componer con esa solución.
- **(b) Ronda D2 2 de diagnóstico ciego por código:** el TP perdido por A, la correcta retirada por E y el caso G2. Consume una de las dos rondas restantes y aumenta el riesgo de sobreajuste.
- **(c) R3.4 sin E como candidata parcial para D3, con G2 declarado.** El ejecutor no lo recomienda: G2 = 0 es criterio de seguridad.

## 6. Restricciones vigentes
Presupuesto adicional cero. Sin Gemini, countTokens ni otro proveedor. Sin reserva R2. No elegir brazo. No fusionar en `main`. No reescribir resultados oficiales D2. No ver texto de capturas D2 fuera de CI. La generación D3 requiere autorización literal de la propietaria.

## 7. Formato de respuesta pedido
Archivo `DICTAMEN-R34.md` con:
1. Decisión.
2. Verificación independiente (qué comprobaste y cómo; lo no comprobado como «NO VERIFICADO»).
3. Lectura de resultados.
4. Respuesta a cada pregunta de la sección 2.
5. Correcciones obligatorias.
6. Autorizaciones y prohibiciones.
7. Criterios de aceptación.
8. Condiciones de parada.
9. Secuencia para el ejecutor.
10. Limitaciones.
