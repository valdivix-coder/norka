# Decisión 4.8 · Propuestas sin conflicto

25-dic-2026 UTC. Fuentes: prompt maestro §6.6, §6.14, §6.19 y §7.2; guía 4.0 §7.12 y §11.3; [PLAN-ESTRATEGICO](../PLAN-ESTRATEGICO.md) §4. Base `e4ca5bf`.

**Estado: publicada** en `4238930` (`fase-4` y `main`, Vercel `dpl_3bYgiCGa6cEbb554Uv56MoC25eGj`), con arnés, recorrido y SQL en verde sobre esa versión. Después se aplicó `0033` en la base real; `0033_despues.sql` pasa y las dos funciones son idénticas a las del archivo. Autorización: «Sí, autorizo publicar la 4.8 y aplicar el cambio en la base». La propietaria pidió «continúa con las tareas que consideres más estratégicas».

## Reglas

| Tema | Regla |
|---|---|
| Ajustar una tarea | Solo con otra fecha |
| Ajustar una responsabilidad | Solo con «Me sirve tener los datos» o «Me sirve ver cómo se hace» |
| Texto libre | Ninguno entre personas. Lo rechazan la pantalla, el servidor y la base |
| Notas ya escritas | Se conservan y se siguen leyendo |
| Tras un «no» | La misma propuesta, de la misma persona a la misma persona, descansa 30 días |
| Excepción | Una tarea vuelve antes si cambió su fecha; por eso se guarda la que tenía al responder |
| Privacidad del «no» | Solo cuenta lo que yo propuse. Otra persona de la familia no se entera de que hubo un «no» |
| Lo que ve quien insiste | «Por ahora, [título] sigue como estaba. Puedes volver a proponerlo desde el [día].» En la cápsula de Equilibrio, solo la segunda frase, porque la guía 7.12 la define para textos cortos |
| Respuesta «no» | «Por ahora, [título] sigue como estaba.» Antes decía el nombre y «Sigue sin titular», aunque lo tuviera |
| Notificación del teléfono | Su título pasa a «Respondieron tu propuesta»: no nombra a quien declinó |
| Freno de la sugerencia | No se sugiere un traspaso si, haciéndolo también la otra persona, quedaría a más de 10 puntos sobre lo acordado. Se busca el siguiente mejor; si no hay, no se sugiere nada |
| Espera de la sugerencia | 60 días tras un «no». Antes, 4 semanas |

**Por qué el freno.** Al aceptar, las repeticiones que vienen también pasan a la otra persona. En una familia inventada, un traspaso prometía pasar de 65/35 a 54/46 y terminaba en 19/81.

**Consecuencia:** si una familia tiene una sola responsabilidad con tareas hechas, traspasarla solo cambia quién lleva todo, y remo ya no lo sugiere.

## Pruebas adaptadas

El comportamiento cambió por encargo; ninguna prueba se quitó.

- `equilibrio.test.ts`: el ejemplo de §7.1 sigue dando 70 y 30 en `carga.test.ts`. El de la sugerencia agrega otras tareas de la familia. El caso pequeño anterior pasó a probar el freno.
- `propuestas.test.ts` y `avisos-telefono.test.ts`: textos nuevos; el texto libre ahora debe ser rechazado.
- `0026_prueba.sql`: comprueba que la nota libre se rechaza y usa otra tarea en vez de insistir con la declinada.
- `servidor_qa.py`: la familia de dos personas mantiene 70 y 30 con dos tareas más.

## Evidencia

- `0033_prueba.sql`: frases, fechas, repetición sin duplicar, 29 y 30 días, cambio de fecha y privacidad. Las 50 verificaciones pasan en PostgreSQL 16 local con datos inventados.
- `equilibrio.test.ts`: 400 familias al azar; ninguna sugerencia deja a la otra persona a más de 10 puntos sobre lo acordado.
- Navegador, 360 px: `avisos.py`, `equilibrio.py`, `resolver.py` y `familia-gestion.py`. axe 0 en la hoja «Ajustar», en claro y oscuro.
- El cálculo de fechas reutiliza su formato: con 900 tareas, la sugerencia baja de 2,6 s a 0,07 s en esta máquina.

## Orden seguido al publicar

1. La app. Funciona con la base actual: si alguien insistía, aún se enviaba.
2. `0033`, con su propia autorización. Se corrió `0033_antes.sql`, se aplicó y se corrió `0033_despues.sql`.

Con `0033` aplicada, un teléfono que conserve la versión anterior no podrá guardar una nota libre. Se resuelve al actualizar.

## Límites y pendientes

- «Cambiar lo acordado» aún permite repetir el mismo reparto justo después de un «no» en lo publicado. Resuelto en `0034`, sin publicar: ver abajo.
- NO VERIFICADO: cómo se siente en dos teléfonos reales. Se comprueba junto con la prueba del aviso.
- Vuelta atrás: `git revert`. La base, con otra migración que repita `0016` y `0026`; la columna puede quedar y no se borran filas.

## Complemento · el mismo reparto descansa · 27-dic-2026

**Construido y probado; no publicado ni aplicado en la base real.** Sigue la recomendación de PLAN-ESTRATEGICO §5.

| Tema | Regla |
|---|---|
| Qué descansa | Solo el reparto idéntico que yo propuse y se declinó, por 30 días |
| Qué no descansa | Otros porcentajes, lo que retiré y lo que propone la otra persona |
| Excepción | Si después empezó a regir otro acuerdo, ya se puede volver a proponer |
| Lo que ve quien insiste | «Puedes volver a proponer este reparto desde el [día].» No dice quién declinó |

- **Base:** `0034` reemplaza solo `proponer_acuerdo`, con la misma firma y permisos. No toca filas.
- **Orden al publicar:** primero la app, después `0034`. Con la base actual, la app nueva funciona igual que hoy.
- **Prueba adaptada:** `0031_prueba.sql` repetía el reparto declinado para probar el aviso de «ya rige»; ahora usa otro. Comprueba lo mismo.
- **Evidencia:** `0034_prueba.sql` (días 29 y 30, repetición, privacidad y otro acuerdo vigente); las 52 verificaciones pasan en PostgreSQL 16 local; `equilibrio.py`, con axe en claro y oscuro.
- **Vuelta atrás:** otra migración con el cuerpo de `0029`.
