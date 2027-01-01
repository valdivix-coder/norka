# Revisión de cierre de la fase 4 · 24-dic-2026

**No es la aprobación de la fase ni acredita hitos.** Contrasta §13.4, §6.6, §6.15, §7.1 y §7.2 con lo publicado en `664470a`, leyendo el código, las pruebas y las decisiones. El avance oficial no cambia: 43 %.

| Tarea | Resultado | Evidencia |
|---|---|---|
| 4.1 Propuestas | Conforme | `0026`, `propuestas.test.ts`, `0026_prueba.sql` |
| 4.2 Avisos | Conforme, con la diferencia D-1 | `avisos.py` |
| 4.3 Avisos al teléfono | Una falla, H-1, corregida | `avisos-telefono.test.ts`, `avisos-telefono.py`, `0027` y `0031` |
| 4.4 Fórmula | Conforme; reproduce Ana 70 % y Pablo 30 % | `carga.test.ts` |
| 4.5 Equilibrio y «Cambiar lo acordado» | Conforme. La barra tiene alternativa al arrastre: tocar, flechas o escribir | `equilibrio.test.ts`, `acuerdo.test.ts`, `equilibrio.py` |
| 4.6 Sugerencia de traspaso | Conforme | `equilibrio.test.ts`, `equilibrio.py` |
| 4.7 Prueba con 5 personas | Material entregado; prueba NO hecha | `DECISION-4-7-PRUEBA-EQUILIBRIO.md` |

## H-1 · Un aviso que no abría su tarea

§6.15 exige que cada aviso abra su objeto. Un pago avisa tres días antes y Hoy solo cargaba la semana en curso: si vencía entre lunes y miércoles, el aviso de viernes a domingo abría Hoy sin la tarea.

- **Corrección.** De viernes a domingo, Hoy recibe también mis tareas abiertas de los días que un aviso ya pudo anunciar. No las lista ni las cuenta en el avance. Si esa lectura falla, Hoy se muestra igual.
- **Si la tarea ya no está** (se cerró o cambió), Hoy lo dice; antes no respondía nada.
- **Prueba.** Todos los recordatorios de 14 días, por ámbito, caben en lo que Hoy carga; y un viernes simulado en el navegador.
- Sin cambios en la base. Vuelta atrás: `git revert`.

## D-1 · Recordatorios dentro de Avisos

§6.6 y la guía 4.0 (inventario de pantallas) incluyen los recordatorios entre las tarjetas de Avisos. Hoy se ven solo en la pantalla Hoy. **Está pendiente de construir**, no es una decisión tomada antes. Recomendación: agregarlos antes de cerrar la fase; requiere autorización porque puede necesitar un cambio en la base.

**Actualización, 24-dic-2026.** Construido en `claude/recordatorios-avisos` y publicado en `cf411e0`; la migración `0032` está aplicada en la base real.

4.8, agregada el 25-dic-2026, está publicada en `4238930` y `0033`, aplicada.

## Falta para la puerta

- 4.7 con 5 personas.
- Aviso al teléfono recibido en un equipo real, y «Cambiar lo acordado» entre dos teléfonos.
- «apruebo la fase 4», con las palabras de la propietaria.

NO VERIFICADO: vibración de la barra en iPhone, lectura con la voz del teléfono y consumo del proceso de cada minuto tras 24 horas (medible desde el 24-dic-2026 14:30 UTC).

## Actualización · 27-dic-2026

- Lo publicado sigue siendo `4238930`. Sin errores en el servidor en los últimos tres días.
- **Publicado el 30-dic-2026, con `0034` aplicada el 1-ene-2027:** la franja «Saltar» de Plantillas ya no tapa el resplandor ni deja asomar la lista, y un reparto declinado descansa 30 días (`0034`). Ver [DECISION-4-8](DECISION-4-8-PROPUESTAS-SIN-CONFLICTO.md).
- **Al recibir «apruebo la fase 4»:** se registra el acta con las palabras de la propietaria, los resultados de 4.7 y la prueba entre dos teléfonos; y la fase 5 empieza por el bloque A de [PREPARACION-FASE-5](PREPARACION-FASE-5.md).
