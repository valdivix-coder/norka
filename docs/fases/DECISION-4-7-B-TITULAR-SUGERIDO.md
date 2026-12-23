# §7.1 · Titular sugerido al activar una plantilla

**Estado:** construido y probado en `claude/reparto-plantillas`. Sin publicar: espera autorización. Sin cambios en la base de datos.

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
