# §7.1 · Titular sugerido al activar una plantilla

**Estado:** publicado en `a9dfa52` (`fase-4` y `main`) con autorización escrita: «Sí, autorizo publicarla si queda en verde». Sin cambios en la base de datos.

Cierra lo que quedó anotado en 4.4: «El titular sugerido se conecta a las plantillas».

| Tema | Regla |
|---|---|
| Qué marca | A quien está más por debajo de lo acordado en la ventana de §7.1. En empate, a quien activa. |
| Dónde | Plantillas del catálogo y plantillas propias de la ficha. |
| Qué hace | Solo se ve ya marcada, con una frase que lo explica. Nada se activa sin tocar. Elegir a otra persona sigue creando una propuesta. |
| Quién la ve | Corresponsables, con dos o más. Los apoyos no la ven ni son marcados. |
| Sin marca | Sin tareas hechas, si todos están en lo acordado o si no se pudo calcular. La activación funciona igual. |

DECISION-3-1 prohíbe **asignar** un titular por defecto. Se mantiene: esto marca una opción, no asigna.

**Pruebas:** `titular-sugerido.test.ts` (5) y `equilibrio.py`, con axe en claro y oscuro.
**Límite:** la activación por guiones y por la regla R7 llega en fases posteriores.
**Vuelta atrás:** `git revert`, sin datos.

## Pendiente: fallas intermitentes del recorrido

Con `a9dfa52` el recorrido completo falló dos veces y pasó la tercera (corrida `51406123936`), sin cambiar código ni pruebas:

1. `entendi.py:161`: la captura no apareció en «Por revisar» en 5 s.
2. `movimiento.py:82`: la entrada a Perfil duró 693 ms; el máximo es 550 y lo habitual, unos 340.

Repeticiones de diagnóstico en la misma clase de máquina:

| Guion | `7912fbd` | `a9dfa52` |
|---|---|---|
| `entendi.py` | 11 de 11 | 10 de 11 (falló `v86-apodo-reconocido`; el detalle quedó cortado) |
| `movimiento.py` | 12 de 12 | 12 de 12 |

En local, unas 100 repeticiones del paso 1 pasaron. Las diferencias revisadas en los archivos que cargan Hoy y Perfil corresponden a la sugerencia (textos, estilo y pantalla de plantillas).

**NO VERIFICADO:** la causa. Parecen demoras ocasionales, pero todas las fallas en GitHub fueron con `a9dfa52`. Para comprobarlo: si se repite, guardar el error completo y la traza del navegador antes de volver a correr. No relajar los límites.
