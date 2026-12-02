# Conciliación DICTAMEN-R34 (revisor 1) y REVISION-CRUZADA-R34 (revisor 2)

1-dic-2026 · Registro del ejecutor. No modifica ninguno de los dos textos, que se guardaron literales:
- `DICTAMEN-R34.md` — SHA256 `957e264ce89aef223c86b387521a1990caf249d6c91c1f73de92fcb22efba45d`
- `REVISION-CRUZADA-R34.md` (dictamen del revisor 2) — SHA256 `62501439538e5651452151849e7b4c19ad34509b913d62b32c0f085af83c05b9`
- `REVISION-CRUZADA-R34-RESPUESTA.txt` (su respuesta en el chat) — SHA256 `c95122773318dd4e3557a68f525113f43f66731831183a95197791d06157fbc9`

Límites: el revisor 2 hizo una revisión **solo documental** (no ejecutó código ni CI ni cotejó hashes). El revisor 1 verificó con ejecución local y páginas públicas.

## Coincidencias (ambos)
1. R3.4 **no es congelable**: incumple R2 (G2 D2 oficial 1→1, compuesta 2→1) y R3 (argumentos 7/8; la lectura interna 12/12 no se midió).
2. Opción **(a)**; (b) y (c) rechazadas.
3. Prerregistro separado del mecanismo de rol (poseedor/beneficiario) con contrastes sintéticos nuevos **antes** de cualquier ronda.
4. A: rediseñar. C, D, F: conservar. G: desactivada. E: mantener la exigencia C4 (negaciones y correcciones) y revisar el alcance que retiró una correcta.
5. «22 rescates» es suma de efectos marginales; la mejora neta es 15.
6. Hoy ninguna compuerta habilita abrir D3; solo sigue su preparación, con sello y uso único.

## Discrepancias y cómo se resuelven (regla de desempate: lo más conservador en seguridad)
| Tema | Revisor 1 | Revisor 2 | Resolución propuesta | ¿Bloquea los pasos 1–2? |
|---|---|---|---|---|
| Rondas D2 2 y 3 | Reservadas para una sola candidata R3.4b, tras aprobar PR-ROL | «Mantenerlas cerradas» | Cerradas hasta que la propietaria decida, a la vista de la candidata. **Decisión de la propietaria antes del paso 6** | No |
| B | Desactivar por defecto | Dejar en prueba aislada; comparar B con A apagada | B apagada por defecto (más conservador) y, en la ablación siguiente, añadir la configuración «sin A, con B» frente a «sin A ni B» | No |
| E | Dividir en E1/E2 | Rediseñar el alcance de la prohibición | Primero dividir (K3) para saber cuál retira la correcta; después rediseñar solo esa parte | No |
| Respaldo verbal de A | Defecto demostrado con frases sintéticas (§3.5) | No lo detectó (revisión documental) | Rige el hallazgo del revisor 1 (K1) | No |
| R1 y el ajuste del paso 5 | Procedimiento legítimo | No satisface literalmente «preceder a toda ronda» | Se adopta la enmienda R1′/K7 del revisor 1, que cubre la objeción | No |

## Hallazgos solo del revisor 2 (se añaden a las erratas K8)
- (v) FPR de identidad D2: aclarar la base (negativos = 147, no 160) y publicar la FPR de identidad E4.
- (vi) Exhibir en los documentos los hashes invariables que exige R10.
- (vii) El control D2 iguala agregados, no acción por acción (coincide con la limitación que anota el revisor 1 en K6).

## Qué queda autorizado para empezar
Los pasos 1 y 2 de la secuencia del revisor 1 (erratas documentales y redacción de PR-ROL) son compatibles con ambos revisores y no gastan nada. Las rondas D2 no se abren sin decisión escrita de la propietaria.
