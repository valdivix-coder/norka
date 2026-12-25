# Propuesta · Cómo se eligen y se evalúan las sugerencias

**Estado: PROPUESTA. No está construida.** 25-dic-2026 UTC. Pedida por la propietaria: «La app sugiere en función de lo que la app considere más estratégico (quizás debamos generar un sistema de evaluación de estas sugerencias con un plan específico similar a lo que se está haciendo para la IA)».

El motor son **reglas fijas**: sin Gemini, sin costo y siempre explicable. Se usa el método que ya rige para entender los dictados: casos de desarrollo separados, examen sellado, umbrales escritos antes de medir y versiones congeladas.

## 1. Primero, un freno a la sugerencia ya publicada

Equilibrio sugiere hoy el traspaso que más acerca a lo acordado, suponiendo que solo cambia el titular. Al aceptar, las repeticiones futuras también pasan a la otra persona (`0026_responder_propuestas.sql`). Con el código real y una familia inventada:

| Traspasar «Acostar» | Ana | Pablo |
|---|---:|---:|
| Hoy | 65 % | 35 % |
| Lo que calcula remo | 54 % | 46 % |
| Si Pablo además la hace | **19 %** | **81 %** |

El desequilibrio se invierte. En la simulación ocurre en 7 % de las sugerencias. La función cumple lo pedido en §7.2; lo que falta es el freno: **no sugerir un traspaso que deje a la otra persona más de 10 puntos sobre lo acordado si además pasa a hacerlo.**

## 2. Qué significa «más estratégico»

Una idea es estratégica cuando cumple cuatro cosas. El peso es el punto de partida; se ajusta solo con los casos de desarrollo.

| Criterio | Peso | Cómo se mide |
|---|---:|---|
| **Acerca** sin pasarse | 40 | Cuánto reduce la distancia a lo acordado, promediando «solo cambia el titular» y «además la hace» |
| **Destraba** | 20 | Lleva 3 días sin titular, o su plazo se movió 3 veces |
| **Responde** | 20 | Calza con lo que quien mira dijo que pesó y que le haría bien |
| **Se puede** | 20 | Depende solo de mí, o la otra persona ya la ha hecho antes |

Si alguien no responde, «Responde» sale y el resto se reparte los 100.

**Vetos.** No importa el puntaje: no se muestra.
- Dejaría a otra persona sobrecargada (§1).
- Hay menos de 60 tareas en el mes, o un solo mes fuera de lo acordado sin que quien mira haya elegido «Llevar menos». Solo para ideas de reparto.
- Es un traspaso de algo que no llevo yo, ya tengo una prueba en curso, o es un tratamiento.
- Su razón revelaría una respuesta ajena o lo que alguien hizo o no hizo.
- Se declinó o recibió «Ahora no» en los últimos 60 días.

**Elegir tres.** Primera, la de más puntos. Las otras, sobre otra responsabilidad y, si se puede, de otro tipo. Con menos de 25 puntos no se muestra: es preferible una idea buena que tres de relleno.

**Azar.** Solo desempata cuando dos ideas quedan casi iguales. Para dar variedad, lo mostrado el mes anterior baja un poco.

**Callar también es estratégico.** Si el mes estuvo dentro de lo acordado, nadie pidió cambios y no hay nada trabado, remo dice «Dejar todo así».

## 3. Lo que mostró la simulación

1.000 familias inventadas, en dos escenarios, con hábitos **supuestos**. Orienta; no prueba nada sobre familias reales.

| Tres ideas por puntaje frente a… | Familias dentro de lo acordado a los 3 meses |
|---|---|
| Una sola idea, la mejor por puntaje | +5 a +7 puntos (±2,5) |
| La sugerencia única de hoy | +2 (±2,7): no concluyente |
| **Una regla simple: las tres responsabilidades que más tiempo toman** | **−5 a −7 (±3): la regla simple gana** |
| Un sistema que busca que digan «sí» | +15 a +19 |

**Conclusión honesta.** Mostrar tres ideas ayuda. Que el puntaje elija mejor que una regla simple **no está demostrado**; en la simulación perdió. Por eso se parte con la regla simple y el puntaje tiene que ganarse el lugar. La simulación solo probó traspasos; el resto de la regla simple se comprueba en las capas 1 y 2.

## 4. Versiones

| Versión | Qué hace | Cómo entra |
|---|---|---|
| **1.0** | Vetos y regla simple. Primero, el tipo de idea que indican las respuestas; dentro de cada tipo, lo que más tiempo toma. Sin respuestas: traspasar, elegir titular y destrabar | Con las capas 1 y 2 en verde. Antes de invitar a otras familias, puerta C6 |
| **2.0** | Vetos y puntaje de §2 | Solo si supera a la 1.0 en el examen sellado |

Cada versión queda congelada con su huella y con un interruptor para volver a la anterior.

## 5. Las cinco capas de evaluación

**Capa 1 · Lo que nunca puede pasar.** Automática, en cada cambio. 10.000 familias generadas: 0 vetos rotos, mismo resultado al repetir y ninguna respuesta privada altera la pantalla de otra cuenta.

**Capa 2 · Casos de desarrollo.** 48 casos inventados con la respuesta razonada. Aquí se ajusta todo.

**Capa 3 · Ensayo con personas.** 12 casos y 3 personas, para ver si coinciden al juzgar. Se exige un acuerdo de 0,67 o más (alfa de Krippendorff). Si no coinciden, se corrigen las instrucciones, no las respuestas.

**Capa 4 · Examen sellado.** Se fija antes de medir y no se usa nunca para ajustar.
- **60 casos inventados**, 10 por situación: reparto fuera con mes pesado, fuera con mes liviano, dentro con mes pesado, algo trabado, pocos datos y «no sugerir nada».
- **48** los crea un generador congelado; **12** los escriben personas, para que haya situaciones que nadie del desarrollo imaginó.
- **6 personas**, cada una juzga 30 casos; cada caso recibe 3 miradas. Al menos 2 crían en casas distintas. Nadie juzga los casos que escribió.
- Marcan todas las ideas posibles, mezcladas y sin puntaje: **mejor**, **aceptable** o **inaceptable**.
- Sin familias reales. En el repositorio queda solo la huella; la medición entrega solo conteos.

| Puerta para la 2.0 | Umbral | Qué garantiza |
|---|---|---|
| Ideas inaceptables mostradas | 0 de 60 casos | La tasa real podría ser aún de hasta 4,9 % |
| Primera decisión, mejor o aceptable | 54 de 60 | 90 %, la misma exigencia que los dictados |
| Alguna «mejor» entre las tres | 43 de los 50 con idea esperable | Al azar se lograría cerca de 64 % |
| Callar cuando corresponde | 9 de 10 | Orientativo: son pocos casos |
| Frente a la 1.0, caso a caso | Diferencia clara (McNemar, p < 0,05) | Por ejemplo, gana 12 y pierde 3 |

Una idea inaceptable detiene la adopción. Un examen se mide dos veces como máximo; después se escribe otro.

**Capa 5 · Uso real, sin vigilar.**
- **Con menos de 20 familias no se cuenta nada**: solo conversaciones voluntarias. Con pocos hogares, un total revela lo que alguien respondió.
- Desde 20, y con permiso: totales mensuales por tipo de idea y versión, sin identificadores ni casillas con menos de 5 familias. Ambos mínimos son criterio propio. Exige aprobar un cambio al resguardo 7 del cierre.
- Con 5 familias y cero problemas, la tasa real aún puede ser de 45 %. Con 30, de 10 %. Comparar dos versiones pediría unas 170 por grupo.

## 6. Qué cuenta como éxito

**Alivio, no aceptaciones.** Una idea resultó si todas las personas involucradas la mantienen y a ninguna se le complicó. Manda el peor resultado, no el promedio. «Dejar todo así» también es un buen resultado.

Que alguien acepte no suma puntos ni ajusta pesos: un sistema que persigue el «sí» aprende a proponer lo fácil. En la simulación logró la mitad que el puntaje: a los 3 meses, 16–18 % de las familias dentro de lo acordado, frente a 31–37 %.

## 7. Escala propia: hoy, 0 de 100

Separada del 43 % oficial, que no se toca. Lo parcial no suma.

| Hito | Peso | Se acredita con |
|---|---:|---|
| S1 · Reglas y vetos aprobados | 10 | Aprobación escrita de este documento |
| S2 · Datos del mes guardados | 15 | C1 publicada |
| S3 · Nada prohibido puede pasar | 10 | Capa 1 en verde |
| S4 · Casos de desarrollo | 10 | 48 casos en verde |
| S5 · Personas que coinciden | 10 | Acuerdo de 0,67 o más |
| S6 · Examen sellado | 10 | Huella registrada |
| S7 · Puerta medida | 20 | Informe con los cinco umbrales y decisión de versión |
| S8 · Prueba con personas y especialista | 10 | Puerta C6 |
| S9 · Tres cierres reales y vuelta atrás probada | 5 | Acta |

S7 se acredita también si gana la 1.0: decidir con evidencia es el objetivo.

## 8. Lo que no se sabe

NO VERIFICADO: cuántas tareas al mes cierra una familia real; cuánto demora juzgar 30 casos (se mide en la capa 3); si se conseguirán 6 personas; si lo que hoy se guarda permite contar cuántas veces se movió cada tarea.
