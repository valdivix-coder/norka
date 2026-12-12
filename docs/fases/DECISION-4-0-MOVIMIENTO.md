# 4.0 · H-3.5-1 · tiempos de movimiento · 12-dic-2026

Origen: autorización de la propietaria del 12-dic-2026, «Continúa con lo siguiente de acuerdo a las instrucciones y documentos disponibles». Rige DICTAMEN-S8-PUERTA-FASE-3.md, Parte B: corregir H-3.5-1, demostrar duración real y reducir movimiento, informar y detenerse. No se adelantan 4.1 ni B5 de contacto.

Base: fase-4 desde main @ **5d08c63870e9d60a5d5301254a54c857474c55c4**. Primer commit documental **b72485ed3836a074e968bbce756a75392f3ebe68** registra A5–A8 en los tres documentos indicados. Arnés de apertura 48902973337 y de fase-4 48903117069, success. Rama de tarea: `ejecutor/fase4-4-0-movimiento-2026-12-12`.

## Problema y corrección

getComputedStyle puede devolver los tiempos en segundos: `.32s`. valorToken usaba parseFloat y entregaba 0,32 a APIs que esperan milisegundos. El mismo lector se usa en hojas, resortes y transiciones de pestaña/detalle; corregir solo los gestos recientes dejaba el problema anterior.

Ahora valorToken usa la conversión leerToken ya existente; msToken delega en ese lector común. No se cambian tokens, coeficientes, distancias, umbrales ni curvas. Los tiempos de guía siguen siendo 120/220/320 ms. No se agregan componentes ni dependencias. Guía 4.0 §9.1 y §9.4; §9.2 en el retorno de gestos. Con reducir movimiento se conserva la entrada instantánea permitida por §9.1, retorno inmediato sin resorte y cierre/transiciones con fundido de 120 ms, sin traslaciones.

Se habilita el flujo de navegador existente también en fase-4; sin modificar sus pruebas ni quitar comprobaciones. El recorrido nuevo se ejecuta antes de los que cambian fixtures: solo abre/cierra, navega y suelta una fila bajo umbral. No crea ni modifica tareas ni datos reales.

## Evidencia local

Arnés **802/802**, 78 archivos, tipos/lint aprobados; build aprobado. Seis casos nuevos cubren segundos calculados y conservación de milisegundos, distancias y coeficientes.

Navegador local: cuatro combinaciones (claro/oscuro × normal/reducido), todas aprobadas con axe 0 y JS 0. Se observan MutationObserver y promesas de animaciones nativas; no se sustituye RAF ni se adelanta el reloj. Se mide performance.now al finalizar. Se desactiva únicamente startViewTransition en ese contexto de prueba para ejercitar el respaldo JS que contenía el fallo; la batería histórica conserva su recorrido nativo.

| Movimiento | Duración declarada | Tiempo observado local |
|---|---:|---:|
| Entrada de hoja, resorte | límite 320 ms | 320,5–331,6 ms; 20 muestras |
| Cierre de hoja | 220 ms | 223,1–237,4 ms |
| Retorno de fila desde soltar | límite 320 ms | 329,3–330,6 ms |
| Pestaña, respaldo JS | 220 ms | 236,4–240,5 ms |
| Detalle, respaldo JS | 320 ms | 342,8–347,1 ms |
| Reducido: cierre/pestaña/detalle | 120 ms | 134,9–149,2 ms; solo opacidad |
| Reducido: retorno desde soltar | inmediato | 2,1–2,6 ms |

La diferencia entre duración declarada y observada incluye refresco y despacho del navegador. Las aserciones exigen duración declarada exacta, varios cuadros de resorte y cotas de pared tolerantes al runner (no aceptan que termine en un cuadro). El tiempo total de la muestra de fila incluye el arrastre humano simulado: para el resorte se usa **desde_soltar**, no el total.

Durante la construcción de la sonda nueva se corrigió su observación del DOM: el script inicial se ejecuta antes de documentElement; ahora observa document. No se cambió ninguna aserción de una prueba histórica.

## Pendiente de cierre

Exigir arnés y navegador completos verdes en la rama y el commit integrado en fase-4, vista previa READY, evidencia y límites registrados. Avance ponderado permanece **43 % (11/30 hitos)**; 4.0 no agrega un hito de la matriz. Main y producción no se actualizan en esta tarea.

## Límites y vuelta atrás

NO VERIFICADO: duración/frecuencia de cuadros en iPhone físico. Se puede comprobar con grabación de pantalla e inspector, sin datos reales. CI acredita el navegador aislado, no rendimiento de un dispositivo físico. No se aplican migraciones, no se consulta Supabase real ni se llama a Gemini. B5 de contacto se mantiene para su tarea.

Vuelta atrás: revertir el cambio del lector con commit probado en fase-4; dejar la evidencia como historial. No revertir producción ni el cierre de fase 3: esta entrega solo va a vista previa. 4.1 sigue requiriendo inventario, SQL nuevo con huella y revisión del auditor antes de aplicar.
