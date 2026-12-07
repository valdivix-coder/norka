# Matriz de madurez transversal · remo

7-dic-2026. Fuente normativa: [PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md](PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md), §4. No sustituye sus criterios completos ni el prompt maestro. L1–L6 transversales son distintos de L-1–L-6 del laboratorio. Se conserva el estado acreditado histórico, no se recertifican aquí los runs antiguos. Parcial no suma. Para acreditar un hito registrar commit, run/artefacto, denominador, criterio completo y aprobación si aplica. No sumar pruebas, preparación ni resultados exploratorios como hitos.

**4/30 = 15% ponderado (13,33% simple).**

| ID | Peso (pp) | Criterio resumido | Estado | Evidencia / bloqueo |
|---|---:|---|---|---|
| 1.1 | 3 | Auditoría reproducible de evidencia y pérdidas | acreditado | run 46037861623; auditoría de 367 acciones; scripts/auditar-aplicabilidad.mjs |
| 1.2 | 3 | Resistencia V7.5 y temporal sin regresiones | pendiente | run 46039721333: regresión caso 10; replay V7.6 no sustituye resistencia generativa |
| 1.3 | 3 | Congelación y A/B oficial 50/50 con puertas D19/D21 | pendiente | no examen oficial completado |
| 1.4 | 3 | Validación independiente ciega de 50 capturas nuevas preetiquetadas | pendiente | sin evidencia completa |
| 1.5 | 3 | Informe comparativo y decisión de versión | pendiente | sin aceptación definitiva |
| 2.1 | 4 | Especificación y aprobación guardar/revisar/confirmar | acreditado | PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md: autorización de clasificación financiera y revisión universal |
| 2.2 | 4 | Borrador tipado sandbox, evidencia y campos pendientes | acreditado | run 46042608442: 367/367 preservadas, 202 lotes locales |
| 2.3 | 4 | Edición inline, recuperar/descartar/deshacer y lote local | acreditado | commits c3657dc y d317e54; runs 46070603308 y 46070603304 |
| 2.4 | 4 | E2E voz/texto sintético, offline, recarga y accesibilidad móvil | parcial | PR #10: navegador 47861050907 (voz sintética + captura familiar, recargas offline y sincronización), panel 200% en 47860299705; falta recorrido físico conjunto y lector de pantalla |
| 2.5 | 4 | Piloto privado y puerta de fase 2 | parcial | laboratorio protegido; aprobación formal pendiente |
| 3.1 | 4 | Aprobar fase 3 y catálogo tipado 3.1–3.11 | parcial | PREPARACION-FASE-3.md; no aprobación |
| 3.2 | 4 | Servicios tareas/responsabilidades/plazos/recurrencias/búsqueda | pendiente | sin cierre de fase 3 |
| 3.3 | 4 | Hoy/Resolver/Familia y acceso contextual | pendiente | sin cierre de fase 3 |
| 3.4 | 4 | Fichas de pago manual y contacto | pendiente | sin cierre de fase 3 |
| 3.5 | 4 | Semana simulada y pruebas cruzadas voz/manual | pendiente | sin cierre de fase 3 |
| 4.1 | 4 | Propuestas y avisos fase 4 | pendiente | puerta de fase 4 pendiente |
| 4.2 | 4 | Fechas, anticipación y casas fase 5 | pendiente | puerta de fase 5 pendiente |
| 4.3 | 4 | Tratamientos fase 6 y consentimiento | pendiente | puerta de fase 6 pendiente |
| 4.4 | 4 | Presupuesto fase 7 | pendiente | puerta de fase 7 pendiente |
| 4.5 | 4 | Actividad fase 8 con buen trato | pendiente | puerta de fase 8 pendiente |
| 5.1 | 3 | Hoja revisión nativa, accesible y ligera según guía | parcial | PR #10; accesibilidad completa pendiente |
| 5.2 | 3 | Dictado y corrección en misma pantalla | parcial | PR #10; verificación física pendiente |
| 5.3 | 3 | Navegación a objetos, resultado y undo | pendiente | sin recorrido integral |
| 5.4 | 3 | Rendimiento, iPhone real, lector, 200%, 360px, temas, 4G | pendiente | sin validación integral |
| 5.5 | 3 | Prueba con ≥5 personas y comparación manual/voz | pendiente | sin evidencia suficiente |
| 6.1 | 2 | Consentimiento, privacidad, retención, proveedor y economía | parcial | laboratorio con seudonimización limitada; requisitos beta pendientes |
| 6.2 | 2 | Aislamiento, roles, adversariales e idempotencia | parcial | PR #10 recibos y control de cuenta/familia sintético; beta sin validar |
| 6.3 | 2 | Piloto controlado con fallback y kill switch | parcial | piloto laboratorio no equivale a beta |
| 6.4 | 2 | Seguimiento de errores y métricas no sensibles | parcial | panel L5; beta no validada |
| 6.5 | 2 | Aceptación, rollback probado y autorización | pendiente | no autorización beta |

Para actualizar: cambiar estado solo tras comprobar el criterio original íntegro, anexar evidencia fechada, recalcular suma de pesos. Ante regresión reabrir el hito afectado y documentar. No confundir con precisión ni porcentaje total de app. Siguiente hito potencial 2.4 (+4 pp); requiere todas las condiciones, no solo CI. Reversión: revertir commit documental.
