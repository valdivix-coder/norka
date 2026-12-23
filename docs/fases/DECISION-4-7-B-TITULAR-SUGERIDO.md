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

### Causa encontrada: el servidor de pruebas, no la app

`servidor_qa.py` y `red_qa.py` usaban la cola de espera por omisión de Python: 5 conexiones. Al actualizar una pantalla, la app pide varios datos a la vez; el sistema descartaba las conexiones sobrantes y las reintentaba tras 1, 3 o 7 s. Se corrige con `request_queue_size = 256`. No cambia ningún límite ni comprobación de las pruebas, ni código de la app.

Medido con Chromium 134 y Playwright 1.51, los mismos de la revisión, durante 34 s y dos sesiones a la vez:

| | Cola de 5 | Cola de 256 |
|---|---|---|
| Conexiones descartadas (`ListenOverflows`) | 667 | 0 |
| De «Enviar» a verse en «Por revisar», mediana | 1,89 s | 0,39 s |
| Peor caso | 3,90 s | 0,89 s |

- **Falla 1 (`entendi.py:161`).** Reproducida sin interceptar nada: la captura llegaba tarde, no se perdía (a los 8 s ya se veía).
- **NO VERIFICADO:** que la misma causa explique la animación de 693 ms y la falla de `v86-apodo-reconocido`; ninguna se pudo reproducir. Si vuelven, guardar el error completo.
- La base real no usa este servidor, así que esta demora no existe para la familia.
