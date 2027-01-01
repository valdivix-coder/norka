# Fase 5 · Anticipación

Empezó el 1-ene-2027, con la [fase 4 aprobada](ACTA-PUERTA-FASE-4.md). Orden y hallazgos: [PREPARACION-FASE-5](PREPARACION-FASE-5.md).

## 1-ene-2027 UTC · Bloque A · Las fechas · construido y probado; `0035` sin aplicar

Nada se ve todavía en el teléfono. Es la base de «Se viene».

- **5.1 · Datos.** Migración `0035`: `fechas_clave`, `guiones`, `guion_pasos` y `sugerencias`, con las 8 celebraciones, los 3 períodos escolares y los 13 guiones de §6.9. Cada familia nueva nace con ellos; las que existen los reciben al aplicar. Cada persona trae su cumpleaños; el día y el mes siguen guardados en un solo lugar, la persona.
- **5.2 · Fechas.** `src/core/usecases/fechas-clave.ts`: domingo N, Pascua y 29 de febrero.
- **5.3 · Motor.** `src/core/usecases/anticipacion.ts`: reglas R1, R2 y R3, «Ahora no», «No sugerir esto» y tres a la vista. Función pura, sin IA.

**Evidencia**
- Año simulado: las 20 sugerencias de la lista escrita a mano antes del motor, en su día exacto. Sin duplicados y nunca más de 3 a la vez.
- El catálogo de la migración se compara con las tablas del prompt maestro, paso por paso.
- SQL aislado: 54 verificaciones, con aislamiento entre familias y clave única.
- `0035` sobre una base que ya tenía familias inventadas: las filas existentes quedaron idénticas.

**Decisiones**
- P-1, P-2, P-3, P-4, P-7 y P-8 como estaban propuestas.
- **P-4.** `titular_desde` en `responsabilidades`. Lo que ya existe parte el día en que se aplica: no se inventa una fecha anterior.
- **P-9.** La pregunta del colegio se retira a los 45 días sin respuesta. Evita preguntar en abril qué día entran a clases. La fecha siempre se podrá ingresar en «Fechas clave» (5.5).
- Pascua, Día del Niño y Halloween se activan con la primera hija o hijo, salvo que la familia ya los haya tocado.
- Ámbito de cada paso: lo que se compra va en Compras; todo el inicio de clases y el traje, en Colegio; el resto, en Hogar.

**Límites**
- `0035` no está en la base real. Aplicarla agrega filas nuevas y una columna; necesita autorización de la propietaria.
- El proceso diario de las 06:00 llega con la 5.4, cuando exista algo que mostrar.
- Pendiente para 5.4: la ficha de una persona nacida un 29 de febrero cuenta los días hasta el próximo 29 real; §6.9 dice que se celebra el 28.

**Vuelta atrás.** Antes de aplicar: `git revert`. Después: una migración que quite los disparadores, devuelva `inicializar_familia` a `0017` y borre las 4 tablas y la columna.
