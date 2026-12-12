# Remo · Auditoría de comprensión familiar y propuesta de continuidad
12 dic 2026 · fase-4 · referencia de implementación c686415 · revisión independiente, sin acreditaciones nuevas

## Decisión recomendada

Conservar la captura rápida. Antes de abrir la vista previa V8-5, resolver por S-10 cómo distingue Remo entre pedir, preguntar y contar algo que ya pasó. El criterio de éxito es que la familia vea la acción correcta, con el destinatario correcto y sin duplicados. Una transcripción impecable puede producir el resultado equivocado.

## Qué se ha entregado

- El objetivo del maestro es descargar la memoria familiar, también entre dos casas, sin juzgar personas. El README aún describe norka en fase 1 y AGENTS remite a fase 3. Para el estado operativo usar AHORA, FASE-4 y ENCARGO-IA-V8 en fase-4. Recomiendo sustituir los estados duplicados por un índice corto y conservar las actas históricas.
- 43/100 ponderados = 3 + 10 × 4. Son 11/30 hitos (36,7 % por conteo), quedan 19 con peso 57. No mide precisión ni avance global. Fases 0–3 aprobadas según el registro. Reparto 4.0 cerrado. V8-0 a V8-3 cerradas (4/12). Migraciones 0021 y 0022 registradas como aplicadas. V8-4 integrada, no acreditada. Ver [arnés](https://github.com/valdivix-coder/norka/actions/runs/49012037944) y [navegador](https://github.com/valdivix-coder/norka/actions/runs/49012037964). El registro informa 935/935. No repetí esa suite.
- [Continuación V6](INFORME-CONTINUACION-V6-2026-12-10.md) informa 47/50 principales normalizados y 46/50 brutos. No equivale a comprender todos los campos ni a dictado real. En tests/navegador/captura.py se simula SpeechRecognition. Separar dictado del navegador, interpretación del texto y resultado guardado. No hay evidencia aquí de importación de audios de mensajería.
- Alcance de esta revisión dirigida del maestro y sus adendas, estado, núcleo, acción de servidor, adaptador y pruebas de captura. Sin acceso a datos familiares, Gemini, producción ni pruebas de penetración. No certifica todo el repositorio, políticas SQL desplegadas, dependencias o dispositivos.

## S-10 propuesta · errores reproducidos en entenderLocal

Node 24.22.3, fecha civil sábado 12 de diciembre, datos ficticios. Son observaciones de salida del núcleo, no evidencia de escrituras o envíos reales. Los casos son diagnósticos públicos para el equipo y se excluyen del examen humano.

| Entrada | Resultado observado | Decisión propuesta |
|---|---|---|
| ¿Quién lleva a Sofía al dentista mañana? | Tarea de Salud para el 13, sin revisión | Consulta o pregunta breve antes de crear |
| Ya llevé a Sofía al dentista ayer | Tarea del 11 sin revisión | Ofrecer registrar como realizado o guardar nota. No crear pendiente vencido automáticamente |
| Pedro, lleva a Sofía al dentista mañana / Pedro lleva… | Ambas tareas sin destinatario ni revisión | Ofrecer «¿Se lo propones a Pedro?». No depender de la coma del dictado |
| Pedro no, Juan lleva a Sofía al dentista mañana | Tarea sin destinatario ni revisión | Confirmar Juan, nunca enviar a Pedro |
| Que Pedro lleve a Sofía al dentista mañana | Propuesta a Pedro | Conservar como control positivo. Sofía es la beneficiaria, Pedro el destinatario, aceptar es otra acción |
| No llevar… / Cancelar la cita… | Tareas por revisar sin persona ni ámbito | Distinguir negación de cancelación. Mostrar el objeto y confirmar antes de modificar |
| Todos los domingos llevar a Sofía al dentista a las 16:00 | Responsabilidad con plazo_hora nulo | Verificar cómo se conserva la hora en título, ficha y aviso antes de prometer recordatorio |
| Mañana Sofía tiene dentista a las cuatro | 16:00 | Mostrar la hora inferida y permitir corregirla |
| Dentista mañana y comprar útiles el viernes | Dos tareas, Sofía 13 y Tomás 18 | Conservar separación y verificar corrección independiente |
| Pagar 35 lucas del colegio de Tomás mañana | 35000, Pagos y finanzas | Conservar monto como propuesta. No implica pago realizado |

El núcleo distingue tarea, responsabilidad y propuesta. No basta con completar persona y ámbito para saber si había una orden. En src/app/familia/entender-acciones.ts, entenderCapturaAccion vuelve a interpretar el texto original, aplica ajustes y llama al adaptador. Por eso la barrera ante dudas de intención debe existir antes de aplicar, también al sincronizar. No modificar el motor congelado sin dictamen. Si se aprueba, introducir primero pruebas contrastadas con y sin puntuación, después una decisión explícita de confirmar o continuar. Mantener la vía rápida en frases inequívocas.

## Riesgos y comprobaciones de aceptación

| Prioridad | Evidencia o incertidumbre | Acción y condición de cierre |
|---|---|---|
| Alta · correcciones | aplicarAjustesPrevios en comprension.ts devuelve el plan original si cambian títulos o cantidad. La acción continúa. Riesgo futuro de perder una corrección en V8-5 | Si hubo ajustes y cambia la interpretación, devolver vista actualizada y pedir confirmación sin aplicar. Probar cambio de día, dos títulos iguales y cambio de apodo |
| Alta · familia | comprension-supabase.ts filtra y comprueba familia_id. La acción comprueba cuenta y autor. No se ha verificado aquí la autorización transaccional | En entorno de prueba verificar que un cambio de membresía o de familia entre vista y envío no deja objetos ni avisos fuera de su destino |
| Alta · privacidad | El motor local procesa texto. El destino del audio depende del reconocimiento disponible. La seudonimización de nombres no elimina detalles médicos o escolares | Explicar el recorrido antes del micrófono. Alternativa escrita. Revisar con ejemplos ficticios lo que sale del servidor. Sin texto, audio, apodos ni identificadores familiares en telemetría. Al retirar consentimiento, volver a local |
| Alta · reintentos | Guardar y entender son pasos distintos. Existen estados interpretada y ya_aplicada | Interrumpir entre pasos en laboratorio, reanudar dos veces y verificar una captura, un único conjunto de objetos y ningún aviso duplicado. Distinguir pendiente, aplicada y fallo recuperable |
| Media · aprendizaje | El adaptador limita pistas a 500 y apodos a 200 | Verificar límites reales por familia, orden estable y comportamiento al saturar. Una coincidencia incompleta pide aclaración. Olvidar debe invalidar también la vista local |
| Media · experiencia | V8-4 prevé autocierre de voz a los 5 s salvo interacción | Probar lector de pantalla, foco, dictado largo y recuperación desde Por revisar. Proponer conservar visible si hay duda crítica |

Son riesgos de diseño y cobertura. No se ha demostrado filtración ni acceso indebido.

## Secuencia y uso de recursos

1. **Ahora, propietaria y auditor.** Probar la vista previa en teléfono claro y oscuro. Familia → desplazarse al cargar → Agregar desde plantillas con un toque. Enviar dictado, ajustar, editar, deshacer y comprobar «Todos los domingos». Registrar por tema y dispositivo si pasó, sin datos reales. Separar el resultado visual del dictamen semántico S-10. No acreditar por anticipado.
2. **V8-5 a V8-7, ejecutor.** Vista previa y una aclaración sobre el campo de mayor impacto. Mostrar destinatario, beneficiario y fecha absoluta. Corregir una acción sin repetir las demás. Después apodos y olvido, luego recuperación sin red. Probar que cambiar de cuenta descarta contexto anterior. No bloquear captura manual por caída del proveedor.
3. **V8-8, dos personas.** Reservar ahora la disponibilidad sin abrir el examen. Al llegar, 20 frases cotidianas, 15 dictadas con errores originales y 15 de dos casas según encargo. Sellar antes de ajustar. La planilla descrita omite destinatario y recurrencia aunque son críticos. Solicitar adenda antes del sellado para anotar ambos, intención y todas las acciones esperadas. Conservar comparabilidad con V6.
4. **V8-9.** Sin gasto externo hasta G-1. Disponer pruebas locales por cada cambio. Con permiso, 30 de desarrollo, revisión S-1, G-2 para examen pareado V6/V8. Mantener simultáneamente 50/50 válidas, principal ≥90 %, cero invenciones confirmadas, ningún caso peor que V6, entrada ≤1,15× y mediana ≤1,3× V6. No repetir para mejorar nota. Registrar también errores por campo, omisiones y acciones sobrantes.
5. **V8-10 y 11.** Solo tras revisión, G-3, S-4, consentimiento y credencial de piloto. Una familia. Medir proporción de capturas completas correctas al primer intento, correcciones por captura, destinatarios erróneos, duplicados, latencia mediana y p95 desde fin de voz hasta ficha y llamadas por captura. Separar errores de dictado comparando texto oído con transcripción en pruebas consentidas. Ante envío equivocado, exposición o duplicación, detener piloto, mantener captura manual y reconciliar pendientes. No ampliar por una media favorable.
6. **Reparto.** Respetar el orden aprobado entre pistas. Para 4.1 inventariar propuestas y avisos antes de añadir tablas. Corregir la referencia antigua a 0021, comprobar siguiente número libre. 4.2 contador, 4.3 teléfono real, 4.4 carga, 4.5 Equilibrio, 4.6 traspaso aceptado explícitamente, 4.7 comprensión con cinco personas y aprobación. Resolver pendientes B5 de contacto antes de acreditar comunicación real.
7. **Fases 5–10.** En 5 reutilizar calendario y supresión de avisos duplicados. En 6 confirmar tratamientos sin inferir dosis. En 7 separar obligación, monto y pago confirmado. En 8 asegurar visibilidad entre hogares. En 9 probar accesibilidad, zona horaria chilena, red intermitente, iPhone, Google, proceso diario y Push reales. En 10 beta gradual con salida manual, revisión de privacidad y reversión ensayada. Ninguna fase queda abierta por esta propuesta.

Para acortar esperas, preparar las sesiones humanas y la tabla de decisión mientras se revisa S-10. Reutilizar las mismas frases sintéticas en núcleo y navegador. Medir por separado transcripción, carga de contexto, interpretación y escritura antes de introducir caché o más llamadas. No sustituir el arnés obligatorio por pruebas rápidas.

## Reproducción

Desde la raíz con Node 24 y Bash. Solo se añaden extensiones a importaciones en copias temporales. Las columnas son tipo, beneficiario, ámbito, destinatario, fecha, hora, dudas, revisión y monto.

```bash
set -eu
tmp=$(mktemp -d)
for nombre in entender-cl validar-interpretacion-v7 calendario-captura; do
  sed -E 's@from "(\./[^"]+)"@from "\1.ts"@g' "src/core/usecases/$nombre.ts" > "$tmp/$nombre.ts"
done
cat > "$tmp/casos.mjs" <<'CASOS'
import {entenderLocal} from './entender-cl.ts'
const ctx={hoy:"2026-12-12",autorId:"Ana",personas:["Sofía","Tomás"].map(nombre=>({nombre,id:nombre,tipo:"hija_hijo",apodos:[]})),integrantes:["Ana","Pedro","Juan"].map(nombre=>({nombre,id:nombre,apodos:[]})),ambitos:["Salud","Colegio","Pagos y finanzas","Compras","Hogar","Crianza diaria"].map(nombre=>({nombre,nombre_base:nombre,id:nombre,exige_plazo:false})),pistas:[]}
for(const texto of ["No llevar a Sofía al dentista mañana","Pedro lleva a Sofía al dentista mañana","Pedro, lleva a Sofía al dentista mañana","Que Pedro lleve a Sofía al dentista mañana","Pedro no, Juan lleva a Sofía al dentista mañana","Mañana Sofía tiene dentista a las cuatro","Mañana llevar a Sofía al dentista y el viernes comprar útiles para Tomás","¿Quién lleva a Sofía al dentista mañana?","Ya llevé a Sofía al dentista ayer","Todos los domingos llevar a Sofía al dentista a las 16:00","Pagar 35 lucas del colegio de Tomás mañana","Cancelar la cita de Sofía al dentista mañana"]){
console.log(texto,entenderLocal({...ctx,texto}).elementos.map(e=>[e.tipo,e.persona_a_cargo_id,e.ambito_id,e.dirigida_a_id,e.plazo_fecha,e.plazo_hora,e.dudas.join(),e.por_revisar,e.monto].join('|')).join(';'))}
CASOS
node "$tmp/casos.mjs"
```

Reversión de esta propuesta documental mediante revertir el cambio de documentación. No modifica esquema, código, corpus, solicitudes ni interruptores.