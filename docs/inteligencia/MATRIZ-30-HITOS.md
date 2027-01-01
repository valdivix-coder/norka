# Matriz de madurez transversal · remo

7-dic-2026. Fuente normativa: [PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md](PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md), §4. No sustituye sus criterios completos ni el prompt maestro. L1–L6 transversales son distintos de L-1–L-6 del laboratorio. Se conserva el estado acreditado histórico, no se recertifican aquí los runs antiguos. Parcial no suma. Para acreditar un hito registrar commit, run/artefacto, denominador, criterio completo y aprobación si aplica. No sumar pruebas, preparación ni resultados exploratorios como hitos.

**12/30 = 47 % ponderado (40 % simple), al 1-ene-2027.** Se suma 4.1 (4 puntos) por la [puerta de la fase 4](../fases/ACTA-PUERTA-FASE-4.md).

Antes: **11/30 = 43 % ponderado (36,7 % simple), al 11-dic-2026.** Pesos acreditados: 1.1 = 3; 2.1–2.5 = 20; 3.1–3.5 = 5 × 4 = 20; total 43 de 100 puntos. Sincronizado el 12-dic-2026 por la adenda A4 de ENCARGO-IA-V8 con las acreditaciones ya registradas en docs/fases/FASE-3.md y en el acta de la puerta de fase 3; no acredita nada nuevo. Antes: 6/30 = 23 % (10-dic-2026).

| ID | Peso (pp) | Criterio resumido | Estado | Evidencia / bloqueo | Bloqueo |
|---|---:|---|---|---|---|
| 1.1 | 3 | Auditoría reproducible de evidencia y pérdidas | acreditado | run 46037861623; auditoría de 367 acciones; scripts/auditar-aplicabilidad.mjs | — |
| 1.2 | 3 | Resistencia V7.5 y temporal sin regresiones | pendiente | run 46039721333: regresión caso 10; replay V7.6 no sustituye resistencia generativa | A |
| 1.3 | 3 | Congelación y A/B oficial 50/50 con puertas D19/D21 | pendiente | examen oficial V7.5 iniciado el 7-dic-2026 (run 47947204660) y detenido por D-19 en el caso 18 (18/50 evaluados); no completado | A |
| 1.4 | 3 | Validación independiente ciega de 50 capturas nuevas preetiquetadas | pendiente | sin evidencia completa | H+A |
| 1.5 | 3 | Informe comparativo y decisión de versión | pendiente | sin aceptación definitiva | A |
| 2.1 | 4 | Especificación y aprobación guardar/revisar/confirmar | acreditado | PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md: autorización de clasificación financiera y revisión universal | — |
| 2.2 | 4 | Borrador tipado sandbox, evidencia y campos pendientes | acreditado | run 46042608442: 367/367 preservadas, 202 lotes locales | — |
| 2.3 | 4 | Edición inline, recuperar/descartar/deshacer y lote local | acreditado | commits c3657dc y d317e54; runs 46070603308 y 46070603304 | — |
| 2.4 | 4 | E2E voz/texto sintético, offline, recarga y accesibilidad móvil | acreditado | CI: navegador 47861050907 (voz sintética, captura familiar, recargas offline, sincronización sin duplicados), panel 200% 47860299705. Prueba física 7-dic-2026 en iPhone 13, app instalada, protocolo de 8 controles (PRUEBA-FISICA-IPHONE-PASO-A-PASO.md): F1–F8 OK según informe de la propietaria, incluido VoiceOver (F7). Versiones probadas v1.2 a v1.6; tiempos exactos de F1/F2 no informados (aprobados por la propietaria). Vibración en iPhone no se sintió (no es requisito, guía §9.5). | |
| 2.5 | 4 | Piloto privado y puerta de fase 2 | acreditado | 10-dic-2026: «apruebo la fase 2», commit aprobado 66435b1; [acta](../fases/ACTA-PUERTA-FASE-2.md), [dictamen](DICTAMEN-V6-2026-12-10.md); runs 48411639223 y 48458045341, combinado 50/50 válidas, 47/50 (94 %), 0 invenciones tras revisión humana. A1 consolidado con aceptaciones documentadas. E1 arnés 48547693041 success, Vercel READY | — |
| 3.1 | 4 | Aprobar fase 3 y catálogo tipado 3.1–3.11 | acreditado | [FASE-3.md](../fases/FASE-3.md), entrada «Tarea e hito 3.1 acreditados», 10-dic-2026: 27 %, 7/30 | — |
| 3.2 | 4 | Servicios tareas/responsabilidades/plazos/recurrencias/búsqueda | acreditado | [FASE-3.md](../fases/FASE-3.md), entrada «Tarea 3.9 CERRADA», 10-dic-2026: grupo 3.2+3.3+3.4+3.9, 31 %, 8/30 | — |
| 3.3 | 4 | Hoy/Resolver/Familia y acceso contextual | acreditado | [FASE-3.md](../fases/FASE-3.md), entrada «Grupo 3.5/3.6/3.7 completo», 11-dic-2026: 35 %, 9/30 | — |
| 3.4 | 4 | Fichas de pago manual y contacto | acreditado | [FASE-3.md](../fases/FASE-3.md), entrada «Hito 3.4 (3.8 + 3.10) acreditado», 11-dic-2026: 39 %, 10/30 | — |
| 3.5 | 4 | Semana simulada y pruebas cruzadas voz/manual | acreditado | [acta](../fases/ACTA-PUERTA-FASE-3.md), 11-dic-2026, «apruebo la fase 3»: 43 %, 11/30 | — |
| 4.1 | 4 | Propuestas y avisos fase 4 | acreditado | [acta](../fases/ACTA-PUERTA-FASE-4.md), 1-ene-2027, aprobada por la propietaria: 47 %, 12/30 | — |
| 4.2 | 4 | Fechas, anticipación y casas fase 5 | pendiente | puerta de fase 5 pendiente | F |
| 4.3 | 4 | Tratamientos fase 6 y consentimiento | pendiente | puerta de fase 6 pendiente | F |
| 4.4 | 4 | Presupuesto fase 7 | pendiente | puerta de fase 7 pendiente | F |
| 4.5 | 4 | Actividad fase 8 con buen trato | pendiente | puerta de fase 8 pendiente | F |
| 5.1 | 3 | Hoja revisión nativa, accesible y ligera según guía | parcial | PR #10; accesibilidad completa pendiente | H+D |
| 5.2 | 3 | Dictado y corrección en misma pantalla | parcial | PR #10; verificación física pendiente | H |
| 5.3 | 3 | Navegación a objetos, resultado y undo | pendiente | sin recorrido integral | F |
| 5.4 | 3 | Rendimiento, iPhone real, lector, 200%, 360px, temas, 4G | pendiente | sin validación integral | H |
| 5.5 | 3 | Prueba con ≥5 personas y comparación manual/voz | pendiente | sin evidencia suficiente | H |
| 6.1 | 2 | Consentimiento, privacidad, retención, proveedor y economía | parcial | laboratorio con seudonimización limitada; requisitos beta pendientes | A |
| 6.2 | 2 | Aislamiento, roles, adversariales e idempotencia | parcial | PR #10 recibos y control de cuenta/familia sintético; beta sin validar | F |
| 6.3 | 2 | Piloto controlado con fallback y kill switch | parcial | piloto laboratorio no equivale a beta | F |
| 6.4 | 2 | Seguimiento de errores y métricas no sensibles | parcial | panel L5; beta no validada | F |
| 6.5 | 2 | Aceptación, rollback probado y autorización | pendiente | no autorización beta | A |

Bloqueo (auditoría 7-dic): A = requiere autorización de la propietaria (Gemini, examen, fusión, fase); H = prueba humana o física; F = fase posterior; D = solo desarrollo. Ningún hito pendiente es solo D: planificar ciclos por bloqueo. Detalle en AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md.

Para actualizar: cambiar estado solo tras comprobar el criterio original íntegro, anexar evidencia fechada, recalcular suma de pesos. Ante regresión reabrir el hito afectado y documentar. No confundir con precisión ni porcentaje total de app. Totales vigentes: 12/30 acreditados, 47 % ponderado. El hito 2.5 ya está acreditado; los demás mantienen sus criterios y bloqueos, no se suman por esta aprobación. Reversión: revertir commit documental.
