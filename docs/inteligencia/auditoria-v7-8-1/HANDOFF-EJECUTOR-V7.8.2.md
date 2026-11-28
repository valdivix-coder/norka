# Handoff al ejecutor · candidata offline V7.8.2

Para el modelo desarrollador. No autoriza llamadas a Gemini ni a countTokens, ni el examen oficial, la integración en la interfaz, cambios de contrato, migraciones ni fusiones. Cualquier cambio de alcance requiere aprobación de la propietaria.

## Antes de escribir código

1. Lee:
   - `AGENTS.md`,
   - `docs/AHORA.md`,
   - `docs/inteligencia/auditoria-v7-8-1/INFORME-AUDITORIA-V7.8.1.md` completo,
   - `contrastes-v7-8-1.json`,
   - `evals/auditoria-v7-8-1.eval.ts`.
2. Crea una rama nueva desde `claude/beautiful-knuth-9zau24` (o desde la que indique la propietaria).
3. **No modifiques:**
   - V7.8.1 ni ninguna versión anterior;
   - los corpus ni las etiquetas;
   - `contrastes-v7-8-1.json`;
   - las pruebas de auditoría.

   Todo va en archivos nuevos `*-v7-8-2.*`, que envuelven a V7.8.1 igual que V7.8.1 envuelve a V7.8.
4. No agregues texto al prompt. V7.8.2 usa la solicitud V7.8.1 byte a byte, o la V7.8 si se decide retirar el prompt alternativo por P1-05. Cualquier cambio de prompt queda propuesto, no implementado.

## Cambios y criterios comprobables

Cada criterio debe ser una prueba nueva en `tests/arnes/interpretacion-v7-8-2.test.ts` o en `evals/`.

**E1 · Resolución de nombres por la coincidencia más larga (P1-01).**
- Función pura `personasMencionadas(texto, catalogo)`. Tokeniza, prueba los nombres de mayor a menor número de tokens y consume los tokens usados.
- Usarla en B1 (como envoltura), en `posibleConjunta` y en la política.
- Criterios:
  - N01 deja de cumplir `rechaza` solo si la persona queda en «Ana María» o con confianza baja;
  - la prueba de propiedad cubre todos los pares prefijo/nombre (Ana/Ana María, Juan/Juan Pablo, Martín/Martina) sin falsos positivos;
  - C02 sigue marcando las tres acciones (ver P3-02).

**E2 · Cláusulas negadas (P1-02).**
- Función pura `fragmentosNegados(texto)`: «no», «ni», «tampoco», «y no (a|la|el|los|las) …», y discurso referido «dijo que no …».
- Una acción cuyo objeto o beneficiario solo aparece dentro de un fragmento negado → confianza baja y motivo `v782_posible_accion_negada`. Nunca se borra.
- Criterios:
  - C06, Q01 y Q02 cumplen;
  - S03 de la auditoría anterior («No compren más yogur, pero sí manzanas…») no marca la acción afirmativa;
  - cero marcas en C03, F05 y K03.

**E3 · Señales sobre el original y por clase (P1-03, P1-04).**
- «Cancelar» se lee en el texto original.
- El ámbito contextual se marca si una persona a cargo tiene posesivo y la actividad es de cuidado o rutina personal, con `tipos_persona` (una mascota declarada no se marca por «pelo»).
- Con catálogo propio, se marca cuando el ámbito no equivale a la clase esperada, sin inventar equivalencias: solo marcar.
- Criterios:
  - K02, A01, A05 y A06 marcan;
  - A02 y A03 quedan con confianza alta;
  - en el replay de 187 respuestas, cero regresiones y reporte de las activaciones nuevas.

**E4 · Política de preselección por acción (P2-05, P2-06).**
- `preseleccionV782` decide acción por acción. Se bloquea el lote solo ante señales que cruzan acciones: conjunta, herencia, condición o negación compartida, destinatario o propuesta.
- La sensibilidad se decide por ámbito y tipo, no por palabras sueltas.
- La mención de un integrante bloquea solo si es destinatario o beneficiario.
- Criterios:
  - 0 preselecciones discrepantes en `contrastes-v7-8-1.json` (sondas) y en el replay;
  - cobertura sobre salidas perfectas (prueba M-1) **≥ 76/182**, y se reporta V7.7, V7.8, V7.8.1 y V7.8.2;
  - T03 seleccionable y J02 bloqueada.

**E5 · Condición por cláusula (P2-02, P2-03).**
- La guardia de confirmación exige conservar la condición solo en la acción dentro de su alcance.
- B3 baja la confianza solo de esa acción.
- Excluir «si o si», «sí o sí», «así» y «no sé si».
- Criterios: G01 permite confirmar «Barrer el patio» solo; G02 queda con confianza alta y el título intacto.

**E6 · Realizadas (P2-04).**
- Marca, no conversión, para pretéritos de primera persona con adverbio o clítico previo.
- Criterios: F01 y F04 quedan con confianza baja; F05 («No he pagado») sigue como tarea.

**E7 · Prefiltro (P1-06, P2-01).**
- `debeOmitirIAV2` es un archivo nuevo; no se modifica el V7.7.
- Se omite cuando hay:
  - plurales de fármacos;
  - un verbo de administración más un fármaco o una forma farmacéutica;
  - pauta horaria;
  - teléfono fijo o móvil por **número**.
- No se omite una compra de insumo sin pauta (eso requiere revisar D-37 con la propietaria).
- Criterios: H19 y H21 pasan a `test` en la nueva versión. Los controles de 4 casos sellados (P01 a P04) se mantienen.

**E8 · Métricas de invariantes (P2-08).** Agregar a un evaluador nuevo, como campos con denominador:
- polaridad,
- montos normalizados,
- condición literal,
- cantidad.

`tituloCompatible` no se modifica. Criterio: los cuatro pares de H20 quedan como no coincidentes en la métrica nueva.

**E9 · Congelación (P2-09).** `CONGELACION-V7.8.2.json` con los hashes de prompt, validador, política, prefiltro y evaluador, verificado en un flujo **sin proveedor** que dispare solo con la rama nueva.

**E10 · Prompt (P1-05).**
- Proponer una versión compactada (meta: no más caracteres que V7.8, 9.864).
- No implementarla ni medirla sin autorización.
- Documentar la estimación de tokens como NO VERIFICADO.

## Puertas antes de pedir otra revisión

- Arnés verde.
- `evals/auditoria-v7-8-1.eval.ts` sin cambios. Sus `test.fails` siguen documentando V7.8.1: las correcciones viven en pruebas nuevas de V7.8.2.
- Replay de 187 respuestas con cero regresiones según las métricas existentes.
- Cero preselecciones discrepantes en el replay **y** en los contrastes sellados.
- Cobertura ≥ 76/182 sobre salidas perfectas.
- Cero llamadas y cero gasto.

## Al terminar

- Actualizar AHORA, IMPLEMENTATION_STATUS y FASE-2 con evidencia, límites y vuelta atrás.
- Pedir a la propietaria la decisión sobre D-37 (alcance del prefiltro) y sobre retirar o compactar el prompt V7.8.1.
- Escribir un conjunto contrastivo **nuevo** antes de la siguiente ronda: este ya fue visto por el ejecutor.
