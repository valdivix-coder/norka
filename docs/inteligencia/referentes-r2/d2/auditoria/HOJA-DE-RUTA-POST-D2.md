# Hoja de ruta posterior a D2

Meta: un sistema (prompt + normalizador + compuertas) que interprete capturas familiares **inéditas** de forma fiel y segura, y llegar a E5 solo con evidencia suficiente. Los hitos formales no se suman por avance experimental.

## Etapas, dependencias y criterios

| # | Etapa | Responsable | Depende de | Criterio de aceptación | Parada |
|---|---|---|---|---|---|
| S1 | Normalizar y validar los votos A/B; custodiar los originales cifrados | Ejecutor | — | Hashes esperados; esquema válido; cruces con el paquete; C1 y C2 = 0 | Hash distinto o cualquier contradicción |
| S2 | Construir y sellar el paquete D2-C1 (P1+P2+P3) **antes** de la clave | Ejecutor | S1 | Regla P1 determinista y publicada; semilla P3 publicada; bloques ≤ 20; sin capas posteriores | P1 + P2 + P3 > 90 registros → consulta |
| S3 | Consolidación oficial única D2-v2 | Ejecutor | S2 | Una ejecución; resultado publicado con limitaciones H2–H4 | Error de esquema o de capas |
| S4 | Jueces C y D (sesiones temporales nuevas) | Propietaria | S2 | Bloques válidos según el protocolo | Juez con memoria del proyecto |
| S5 | Métricas complementarias y decisión de compuertas | Ejecutor | S3, S4 | Reglas de la sección 4 de la estrategia | Calibración < 90 % → consulta; < 80 % → alternativa D |
| S6 | Análisis de causa raíz por acción fallida | Ejecutor | S5 | Cada fallo con una capa de origen (tabla de abajo) | — |
| S7 | Decisión de iteración | Auditor | S6 | Ver sección «Decisión de iteración» | — |
| S8 | R3.4, si corresponde (única iteración posterior a D2 permitida) | Ejecutor | S7 | Reglas generales; regresión en E4 y D2 (ambos ya conocidos); congelación | Mejora solo en casos vistos → no elegible |
| S9 | Prerregistro E5 (protocolo de jueces v3, adaptador de la reserva, casi duplicados, consolidador v3) | Ejecutor + auditor | S7 u S8 | G1–G7 cumplidas; documentos sellados antes de la contraseña | Cualquier compuerta en rojo |
| S10 | E5 (reserva ciega) | Propietaria autoriza | S9 | Autorización literal con el número de solicitudes | — |

## Causa raíz: a qué capa pertenece cada fallo

| Capa | Señal | Se corrige con |
|---|---|---|
| Modelo/prompt | La salida interna pierde o sustituye un argumento | Experimento de prompt R4, aparte, con un nuevo corpus de desarrollo; nunca dentro de R3.x |
| Normalizador | La capa aplicable cambia el sentido o convierte una acción en nota | Revisión del normalizador (producción): fuera de R3, con su propio prerregistro |
| Compuertas | Falso positivo o falso negativo frente a la referencia de la capa interna | R3.4 (una sola iteración), con reglas generales |
| Evaluador | Rúbrica, capa o definición ambigua; consolidador | Protocolo v3 (prospectivo) |

## Decisión de iteración (S7)
- **R3.4** solo si los fallos que impiden G2, G3 o G4 son atribuibles a las compuertas y se corrigen con reglas generales con al menos 2 instancias independientes cada una. D2 pasa a ser desarrollo. La única lectura fuera de muestra que queda es E5.
- Si los fallos son del modelo o del prompt: **no** iterar R3. Hay que decidir entre aceptar el sistema con las compuertas (seguridad por degradación) o abrir R4 con un nuevo corpus D3. Decide el auditor con evidencia.
- Si G2 y G4 se cumplen con la lectura estricta y G3 ≤ 10 %: pasar a S9 sin iterar.

## Eficiencia
- Las compuertas R3.3 no agregan tokens. El prompt sigue en el techo de costo (+9,63 % frente a V6, límite +10 %); cualquier R4 debe ser neutra o reducir tokens.
- Medir offline la latencia de las compuertas (p50/p95 por captura) antes de E5. Meta: p95 < 20 ms (NO VERIFICADO).
- Las adjudicaciones se hacen por bloques sellados de ≤ 20 registros, con validador incluido, para evitar que se repitan los bloqueos de formato.

## Seguridad y autonomía
Las compuertas solo degradan: preselección → revisión, confianza alta → baja. La persona siempre decide. Ninguna métrica premia preseleccionar más a costa del riesgo.

## Avance
Formal: 4/30 hitos (15 %), sin cambio. Experimental: D2 ejecutado (160/160); adjudicación por subsanar. E5, si cumple su criterio, podría acreditar L1.4 (validación independiente ciega), según el informe del ejecutor (NO VERIFICADO por este auditor contra el plan transversal).
