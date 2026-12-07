# Ruta al 19 %, al 23 % y a la fase 3 · remo

> **Actualización 7-dic-2026:** el paso 1 (19 %) está cumplido: prueba física 8/8 y hito 2.4 acreditado. Falta el paso 2 (examen oficial y «apruebo la fase 2»).

> **Actualización 7-dic (tarde):** la propietaria autorizó integrar `claude/ruta-fase3` en fase-2. Publicado por avance rápido; versión visible **remo v1.1 · 7 dic 2026**. Las mejoras de la sección «Qué optimicé» ya están en el piloto. Próximo paso: la prueba física ([guía paso a paso](../fases/PRUEBA-FISICA-IPHONE-PASO-A-PASO.md)). El ejecutor sigue [ENCARGO-EJECUTOR-RUTA-23.md](ENCARGO-EJECUTOR-RUTA-23.md).

7-dic-2026. Complementa [AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md](AUDITORIA-ESTRATEGICA-CLAUDE-L5-L6.md). Usa los pesos de [MATRIZ-30-HITOS.md](MATRIZ-30-HITOS.md) y las puertas del prompt maestro (§12, §13.2 y §13.3). No es un calendario prometido: cada paso se cuenta solo con evidencia.

## Dónde estamos

- **Integración publicada:** la propietaria autorizó integrar el PR #10 en fase-2. Publicada por avance rápido: fase-2 = `b32a85d`, sin reescribir historia.
  - Vercel: despliegue `dpl_96wKQqFB7B4pp9gJ8se515AvVhwF` READY. El alias `norka-git-fase-2-neuralia1.vercel.app` apunta a `b32a85d`.
  - GitHub marcó el PR #10 como fusionado.
  - La discrepancia anterior (alias en `d54445d`) quedó resuelta.
- **Acreditado:** 4/30 hitos, 15 % ponderado (1.1, 2.1, 2.2 y 2.3).
- **Fase 3:** 0/11. Fase 2 abierta.

## Paso 1 · 19 %: hito 2.4 (+4 pp)

**Qué falta:** solo la prueba física F1–F8 en el iPhone, sobre el alias, con frases inventadas y sin pulsar «Interpretar». Protocolo en `docs/fases/ACEPTACION-FISICA-L24.md`.

**Qué hago yo cuando me devuelvas la línea de resultados:**
1. Registrar la revisión `b32a85d`, el despliegue, la fecha, el iPhone/iOS y Safari o PWA.
2. Si los 8 controles dan OK, marcar 2.4 como acreditado en la matriz y recalcular: **19 %**.
3. Si algo falla, corregir el código en una rama y pedirte repetir **solo** el control fallado.

**Valor doble:** F1 (texto) y F2 (voz) son también la medición de §12 que exige la puerta de fase 2 (texto ≤ 5 s, voz ≤ 8 s). Mide con cronómetro desde abrir o presionar hasta el recibo del servidor, y anótalo aunque no cumpla.

## Paso 2 · 23 %: hito 2.5 (+4 pp)

**Criterio 2.5:** piloto privado protegido **y** aprobación de la puerta de fase 2 con los requisitos vigentes. La puerta de fase 2 (§13.2) exige:

| Requisito | Estado | Quién |
| --- | --- | --- |
| Captura por texto ≤ 5 s (§12) | Se mide en F1 | Propietaria |
| Captura por voz ≤ 8 s con frase de 5 s (§12) | Se mide en F2 | Propietaria |
| Sin IA y sin conexión, capturar funciona (§12) | CI verde; se confirma en F4–F6 | Propietaria |
| Interpretación correcta ≥ 90 % de las 50 frases, y 0 datos inventados (§12) | **Pendiente: examen oficial** | Autorización + ejecutor |
| Piloto privado protegido | Laboratorio con invitados: funciona | Ya existe |
| «apruebo la fase 2» | Pendiente | Propietaria |

### Examen oficial

**Preparado en esta intervención:** faltaba `docs/inteligencia/CONGELACION-V7.5.json`. Sin ese archivo, el paso de huellas del flujo `evaluacion-v7-5.yml` fallaba antes de empezar. Ya está creado y verificado (rama `claude/ruta-fase3`): huellas idénticas, corpus oficial `8a1add2d…` y prompt V6 `865b9191…` intactos.

**Costo:**
- unas 100 solicitudes a Gemini (50 frases × 2 brazos, V6 y V7.5), más hasta 2 repeticiones por regresión (D-19);
- ritmo de 4,5 s;
- en la cuota gratuita;
- 429 detiene;
- 0 gasto.

**Requiere dos decisiones tuyas:**

1. **Autorizar el examen oficial.** Se lanza al cambiar `evals/solicitud-v7-5.json` a `modo: "aceptacion"`, `corpus: "oficial"` en fase-2.
2. **Interpretar la puerta automática.** `evals/ab-v7-5.eval.ts` exige, además de ≥ 45/50 y cero omisiones, **cero campos discrepantes** en las 50 frases (`camposBrutosDiscrepantes`, `porAccion`). Un solo error de fecha bastaría para reprobar, aunque el resultado fuera 49/50.
   - Es más estricto que §12 («≥ 90 %» y «0 datos inventados»).
   - Contradice `PROTOCOLO-EVALUACION.md`: «no equiparar discrepancia con invención confirmada; revisar a mano».
   - **Recomendación:** mantener ≥ 45/50 en bruto y normalizado, cero omisiones y extras, y cero regresiones. Tratar los contadores de discrepancia como **alertas que obligan a la revisión manual**: una invención confirmada a mano reprueba.
   - Si no decides, se corre con la puerta tal como está.

**Riesgos declarados:**
- V7.5 nunca corrió el examen oficial individual. V6 tiene 48/50, pero agrupado: no equivale a individual.
- En la corrida B del 27-nov, una salida bruta inventó una beneficiaria a partir de la demostración del jardín del prompt 7.5 (F14). El validador la anuló, pero cuenta como alerta.
- Probabilidad de aprobar: NO VERIFICADO.

### Hito 1.3 junto con 2.5

Si el examen aprueba con sus puertas (D-19, D-21), también se acredita **1.3** («Congelación y A/B oficial»; +3 pp). Después:

| Paso | Total |
| --- | --- |
| 2.4 | 19 % |
| 1.3 | 22 % |
| 2.5 | 26 % |
| 1.5 (informe comparativo y decisión de versión, documental) | 29 % |

## Paso 3 · Partir la fase 3 (centro de control)

**Puerta (§13.2):** metas de captura e interpretación de §12 cumplidas y tu frase «apruebo la fase 2». Es el mismo evento que el paso 2.

Lo que trae la fase 3 (§13.3, 11 tareas). Cada una es una entrega con evidencia:

| Tarea | Tipo | Comentario |
| --- | --- | --- |
| 3.1 Catálogo de 60 plantillas | Datos y pantallas | Base de la activación de una familia |
| 3.2 Recurrencia a 14 días y proceso diario | Núcleo puro | Incluye fin de mes, bisiesto y la hora en las recurrencias (pendiente D-34) |
| 3.3 Plazos y recordatorios | Núcleo + pantallas | Sin avisos al teléfono (eso es 4.3) |
| 3.4 Cálculo de avance (§6.8) | Núcleo puro | Prueba de cuadratura y ejemplo Emilia |
| 3.5 Hoy | Pantalla principal | Gestos y deshacer (§8.1), guía §7.2, §7.3 y §7.36 |
| 3.6 Modo Resolver | Pantalla | Guía §7.29 |
| 3.7 Familia y ficha | Pantallas | Anillos por ámbito, edición contextual |
| 3.8 Fichas de pago | **Migración** | Requiere autorización expresa |
| 3.9 Buscar | Extensión | Ya existe la base de personas |
| 3.10 Contacto | Pantalla + prueba de enlaces | Teléfonos nunca a la IA |
| 3.11 Semana simulada | Recorrido automático | Puerta de fase 3 |

En la matriz:
- 3.1 (+4) se acredita con tu aprobación de la fase 3 y el catálogo tipado.
- 3.2 a 3.5 (+16) se acreditan al cerrar la fase 3.

Al terminar la fase 3: **49 %** (29 % de los pasos 1 y 2 más 20 pp de L3). Llega a **55 %** si además se cierran 1.2 (resistencia generativa) y 1.4 (contraste ciego independiente).

### Preparación que adelanta la fase 3 sin iniciarla

- Diseño ya hecho: [PREPARACION-FASE-3.md](../fases/PREPARACION-FASE-3.md) y el catálogo de operaciones 0.2 de la auditoría del 27-nov.
- La guía 4.0 §7.33 define la ficha «Titular» en la captura. Conviene decidir **antes** de la fase 3 cómo propone la IA al responsable: el contrato de interpretación hoy no tiene ese campo, y el uso real muestra que es lo que más se corrige.
- No se escribe código de fase 3 hasta tu «apruebo la fase 2».

## Qué optimicé en esta intervención (rama `claude/ruta-fase3`, para integrar después de tu prueba física)

1. **Fidelidad sin sesgo:** «Por definir» y «Dejar pendiente» ya no cuentan como error de comprensión. La medida estricta se conserva.
2. **Nivel por versión del intérprete**, como dice la especificación, sumando los modelos de respaldo.
3. **Un toque real:** botón «Confirmar las N (simulado)» cuando todas las propuestas están completas. Es el único principal (guía §7.1) y hace medible el nivel 4 en capturas con varias acciones.
4. **«¿Faltó alguna acción?»** con dos opciones de un toque (§7.10), como pide la especificación. El comentario queda opcional.
5. **Gravedad de un toque**, obligatoria solo si hubo cambios. Antes quedaba «sin evaluar» por defecto (2 de 7 registradas) y bloqueaba para siempre el nivel 2.
6. **Congelación V7.5** para que el examen oficial pueda correr cuando lo autorices.
7. **Grabadora por voz como en WhatsApp**, según la guía 4.0 (§7.13, §9.2 y §9.5):
   - el botón queda a la derecha;
   - la onda real avanza hacia la izquierda;
   - se cancela deslizando a la izquierda;
   - el botón late mientras graba;
   - vibra al iniciar, al terminar y al cruzar el umbral de cancelar.

**Recomendación:** integrar esta rama en fase-2 **antes** de la prueba física. Los controles F2 y F3 prueban justamente la grabación; si se prueban con la versión anterior, habría que repetirlos.

Evidencia: commit `84a9b14`, arnés local 408/408, CI arnés 47878379955 y navegador 47878384723 verdes. No los publiqué en fase-2 para no cambiar la aplicación mientras haces la prueba física. Al terminarla, te pido autorización para integrarlos: son cambios del laboratorio, sin migración, sin Gemini y con pruebas.

## Resumen de tiempos (sin promesas)

| Meta | Lo que falta | Quién decide o actúa |
| --- | --- | --- |
| **19 %** | Prueba física F1–F8 (unos 20 min) + mi registro | Propietaria → ejecutor |
| **23 % (26 % con 1.3)** | Autorizar el examen oficial + decisión sobre la puerta automática + que el examen apruebe + «apruebo la fase 2» | Propietaria (dos decisiones y la aprobación) → ejecutor (corrida unos 15 min en CI) |
| **Fase 3** | El mismo evento que el 23 % | Propietaria |
| **L5 nivel calculable** | 30 evaluaciones por versión (piloto L-6, propietaria y Belén) | Propietaria y Belén |
