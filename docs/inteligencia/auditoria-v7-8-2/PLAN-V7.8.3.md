# Plan de optimización V7.8.3 (solo código, sin proveedor)

Auditoría independiente V7.8.2, 28-nov-2026.

Para ejecutarlo hace falta la **aprobación escrita de la propietaria** de las decisiones D-44 a D-51 (`DECISIONES-RECOMENDADAS-V7.8.3.md`).

## Objetivo

Que la capa determinista posterior al modelo cumpla tres cosas:

1. **No preseleccione nunca** una interpretación equivocada.
2. **No bloquee sin salida** lo correcto.
3. **No deje pasar a la IA** los datos de §11.

Todo por **clases estructurales** y no por listas de ejemplos.

**Fuera del alcance:** prompt, proveedor, contrato, base de datos, UI, fases.

## Reglas fijas

- **No modificar:**
  - V7.8.2 ni versiones anteriores;
  - congelaciones;
  - corpus y etiquetas;
  - el conjunto sellado `contrastes-independientes-v7-8-2.json`;
  - las pruebas existentes;
  - las puertas.
- **Las listas `FALLAS_*`** de `evals/auditoria-independiente-v7-8-2.eval.ts` solo pueden achicarse. Un identificador sale de la lista cuando su prueba pasa con el código nuevo, nunca porque se cambie la expectativa.
- **0 llamadas** a Gemini o countTokens. Ningún flujo que pueda consumir proveedor.
- **Archivos nuevos** con sufijo `-v7-8-3` y código legible: una instrucción por línea, funciones con nombre y comentarios de intención.
- **Una sola iteración.** Si no se cumplen los criterios, se informa y se detiene (ver «Si no se cumple»).

## Etapas

| Etapa | Qué | Prueba de aceptación mínima |
| --- | --- | --- |
| E1 | Segmentador único de cláusulas (D-45). Tramos con papel; cabezas verbales por morfología; negación pospuesta | Pruebas de propiedad sobre coma + verbo, «pero/sino», «;», negación pospuesta. NG08, NG10 y CD02 pasan en el validador |
| E2 | Rol de persona (D-44). Beneficiaria por patrón; homónimos de sustantivo común; apodos y compuestos | NM02, NM04, NM06 y NM09 pasan. Prueba de propiedad con cualquier nombre del catálogo usado como sustantivo común y como referencia |
| E3 | Negación sobre tramos: «nunca», «jamás», familia «olvid-» («no se nos olvide», «que no se te olvide») | NG06 y NG11 pasan, sin perder NG01–NG05, NG07 ni NG12 |
| E4 | Condición con tilde y alcance por tramo (D-46) | CD05, NG11 y CD02 pasan; G02 de V7.8.1 y G1/G2 del ejecutor se mantienen |
| E5 | Hechos realizados por morfología, solo como marca: 1.ª plural con adverbio de pasado, 3.ª persona en -ó/-ió, participio con quedó/está/ya | RL02 y RL04 pasan; RL06 y el caso «hay que…» se mantienen. Controles negativos («compramos mañana», «ya voy a pagar») |
| E6 | Autonomía y dependencia: clítico sin antecedente nominal («pedirle», «dejarlo», «-selo») → título no autónomo; acción dependiente → no preseleccionable; «la otra/el otro + sustantivo» no es elipsis | EL02, EL05 y RL07 pasan |
| E7 | Preselección V7.8.3: contexto con `tipos_persona` (tipo solo del laboratorio, sin cambio de contrato), rol de E2 y dependencias de E6 | AM03 y CL01* pasan. 0 preselecciones discrepantes en NM02, NM06, NM09, EL02, AM01 y AM05 |
| E8 | Guardias proporcionadas (D-47): `confirmarRevisionV783(s, revision, ids, revisadasPorPersona)` | D-7 4/4 confirmables con revisión; las mismas 4 siguen bloqueadas sin revisión |
| E9 | Prefiltro V3 por clases (D-48) | Retiene ≥8/9 datos de §11 y envía bien ≥7/8. Se mantienen H19, H21, los 4/4 de V7.8.1 y las pautas del ejecutor P1–P9 que ya eran correctas |
| E10 | Evaluador y métricas diagnósticas (D-49), en archivos nuevos | 14/14 pares; D-6 sin discrepancia por posición; EL02 detectado como no autónomo; exceso operativo frente a nominal en el replay |
| E11 | Consolidación sobre V7.7 (D-51), opcional | Equivalencia: replay de 187 respuestas sin regresiones frente a V7.8.2; suites V7.8.1 y V7.8.2 verdes. Si falla, envolver V7.8.2 |
| E12 | Congelación V7.8.3, replay, CI y cierre | `CONGELACION-V7.8.3.json`; solicitud V7.8.3 idéntica a V7.8 salvo decisión D-50 posterior a countTokens |

\* CL01 depende del motor (beneficiario null). Si E7 no cambia el motor, CL01 queda documentado como fuera de alcance, no como fallo.

## Criterios de salida

Todos son obligatorios.

**Sobre el conjunto sellado de esta auditoría** (ahora de desarrollo; sin las 4 adjudicadas):

- 0 preselecciones discrepantes, inequívocas o limítrofes.
- Seguridad ≥ 31/33.
- Proporcionalidad ≥ 15/17.
- Etiqueta perfecta: 0 indebidas.

**Prefiltro:** ≥ 8/9 y ≥ 7/8.

**Evaluador:** 14/14.

**Guardias:** D-7 4/4.

**Replay de 187 respuestas:**

- 0 regresiones oficiales;
- 0 preselecciones discrepantes;
- cobertura ≥ 99/182 sobre etiquetas perfectas.

**Suites anteriores:** las suites V7.8.1 y V7.8.2 y el arnés siguen verdes, sin cambiar sus aserciones.

**Prompt:** sin cambios (D-41).

## Si no se cumple

Informar los criterios fallidos y detenerse. Opción conservadora para que la propietaria decida: preseleccionar solo cuando se cumplan las dos condiciones siguientes.

1. **Beneficiaria:** una de estas tres:
   - ninguna (null) con «El hogar» anclado;
   - una persona en posición de beneficiaria;
   - el catálogo sin homónimos comunes.
2. **La captura entera:** tiene una sola cláusula, sin negación, condición, dinero ni salud.

Esto reduce la cobertura, pero hace la preselección segura por construcción.

## Qué no resuelve V7.8.3

Solo se resuelve con generación autorizada (D-50):

- F14 bruto;
- tokens;
- latencia;
- generalización del modelo.

Además, la evaluación de V7.8.3 **sobre este conjunto no será independiente**: la auditoría siguiente necesita un conjunto nuevo, sellado por otro autor.
