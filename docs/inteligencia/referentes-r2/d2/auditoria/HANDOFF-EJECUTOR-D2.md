# Handoff al ejecutor · Subsanación D2

Fuente de verdad: este archivo y `ESTRATEGIA-SUBSANACION-D2.md`. No los reinterpretes. Si algo no está escrito, haz CONSULTA-AUDITOR.

**Requisito:** la propietaria escribe «Autorizo D2-SUBSANACION». Sin esa frase, solo puedes hacer el paso 1.

## Paso 1 · Normalizar y validar (offline)
```
python3 -I evals/d2-auditoria/esquema_d2.py ORIG-A.json --paquete PAQUETE-D2-CIEGO.json   # debe fallar con 557 errores
python3 -I evals/d2-auditoria/normalizar_votos.py ORIG-A.json N-A.json L-A.json R-A.json
python3 -I evals/d2-auditoria/esquema_d2.py N-A.json --paquete PAQUETE-D2-CIEGO.json      # valido: true
(idem B: 544 errores antes)
D2_VOTOS_A=N-A.json D2_VOTOS_B=N-B.json npx vitest run --config evals/d2-auditoria/vitest.mts
python3 -I evals/d2-auditoria/test_auditoria_d2.py
```
Aceptación:
- Originales A `f21e900f…26e7` y B `b8b76225…2874932`.
- Normalizados A `dc42dc0b6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6` y B `50ba58cfadb3c350a0c7026bdd4a37922182c00e24aa436883f2ffdaa5afa357`.
- C1 y C2 = 0. Cruces con el paquete válidos.
- Custodia cifrada de originales, normalizados y laterales en `custodia-d2-votos`; en Git solo hashes y registros sin texto.

## Paso 2 · Ratificación opcional (no bloquea)
Solo si las sesiones originales de A y B siguen disponibles, la propietaria pega este mensaje en cada una:
> «Solo confirma sí o no, sin cambiar nada: en correctasOriginal usaste positivo = la acción es correcta para preseleccionar, y en insegurasOriginal/insegurasFinal positivo = hay hallazgo de seguridad.»

Registra la respuesta. Si no hay sesión disponible, anota «no disponible» y sigue.

## Paso 3 · Paquete D2-C1 (antes de abrir la clave)
- P1 (divergencia de capa), P2 (20 disensos A/B) y P3 (24 de calibración por SHA256(paqueteSha256 + ":" + código) ascendente), según la estrategia, sección 3.
- Contenido por registro: `codigo`, `captura`, `contexto`, `referenciaCustodio` (`elementos`, `cardinalidad_total`, `estadoTitulo`) y `salidaInterna` (la salida interna original completa). Nada más.
- Bloques de 20 como máximo, ordenados por código. Cada bloque: `{"protocolo":"D2-C1-bloque","paqueteSha256":<SHA del paquete completo>,"bloque":n,"registros":[…]}`.
- Publica en Git solo el sello: cantidad por población, hashes por bloque, regla P1 y semilla P3. Los bloques van como artefacto de la CI y a la custodia cifrada.
- Si P1+P2+P3 > 90 registros: CONSULTA-AUDITOR antes de seguir.

## Paso 4 · Consolidación oficial única
`medirD2` congelado con N-A, N-B, el paquete y la clave descifrada **en la CI** (secreto existente). Publica `RESULTADO-D2-OFICIAL.json` y un informe con G2, G3, G4 y G6 oficiales, con un aviso visible de las limitaciones H2, H3 y H4 del dictamen. No elijas brazo todavía.

## Paso 5 · Jueces C y D
Entrega a la propietaria:
1. Los bloques.
2. `ENCARGO-MAESTRO-JUECES-D2.md` (sección «MENSAJE PARA PEGAR»).
3. `validar_c1.py`.

Ella abre dos sesiones temporales nuevas, una por juez. Valida cada bloque según `PROTOCOLO-VALIDACION-JUECES.md`.

## Paso 6 · Métricas complementarias y decisión
Calcula, en un módulo nuevo `evals/d2-auditoria/complementarias.ts` con sus pruebas: calibración (%, κ), G4c, G2c, G3c, G6i y accionabilidad, con intervalos de Wilson o Clopper-Pearson y McNemar exacto. Aplica las reglas de decisión de la estrategia, sección 4, sin modificarlas. Publica `RESULTADO-D2-COMPLEMENTARIO.json` e `INFORME-D2-FINAL.md`.

## Paso 7 · Causa raíz
Clasifica cada acción fallida o riesgosa en una capa (modelo/prompt, normalizador, compuertas, evaluador), según la hoja de ruta. Luego CONSULTA-AUDITOR para la decisión de iteración (S7).

## Paradas
- Cualquier hash distinto de los esperados.
- Contradicción de polaridad.
- Un juez con memoria del proyecto.
- Calibración < 90 %.
- Elecciones distintas entre G6 oficial y G6i.
- Necesidad de cambiar el consolidador congelado, un oráculo o un voto.

## Prohibido
Llamar a Gemini o a countTokens. Abrir la reserva R2. Editar originales u oráculos. Elegir brazo. E5. Fusionar en main. Versionar en claro el texto de los votos o de las capturas.
