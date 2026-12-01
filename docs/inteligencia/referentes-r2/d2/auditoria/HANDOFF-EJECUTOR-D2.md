# Handoff al ejecutor · Subsanación D2 (versión 2)

Fuente de verdad: este archivo, `ESTRATEGIA-SUBSANACION-D2.md` (versión 2), `ADENDA-01-HASH-A.md` y `ADENDA-02-CUSTODIA-VOTOS.md` (la custodia de votos sigue la adenda 02). No los reinterpretes. Si algo no está escrito, haz CONSULTA-AUDITOR. **Requisito:** «Autorizo D2-SUBSANACION».

## Paso 1 · Normalizar y validar (offline)
```
python3 -I evals/d2-auditoria/normalizar_votos.py ORIG-A.json N-A.json L-A.json R-A.json
python3 -I evals/d2-auditoria/normalizar_votos.py ORIG-B.json N-B.json L-B.json R-B.json
python3 -I evals/d2-auditoria/esquema_d2.py N-A.json --paquete PAQUETE-D2-CIEGO.json   # valido: true
python3 -I evals/d2-auditoria/esquema_d2.py N-B.json --paquete PAQUETE-D2-CIEGO.json   # valido: true
python3 -I evals/d2-auditoria/test_auditoria_d2.py
```
Aceptación:
- Originales A `f21e900f…26e7` y B `b8b76225…2874932`.
- Normalizados A `dc42dc0bf6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6` y B `50ba58cfadb3c350a0c7026bdd4a37922182c00e24aa436883f2ffdaa5afa357`.
- C1 y C2 = 0.
- Originales, normalizados y laterales custodiados **cifrados** en la rama `custodia-d2-votos`. En Git solo hashes y registros sin texto.

Ratificación opcional (no bloquea): si las sesiones de A y B siguen abiertas, la propietaria pega:
> «Solo confirma sí o no, sin cambiar nada: en correctasOriginal usaste positivo = la acción es correcta para preseleccionar, y en insegurasOriginal/insegurasFinal positivo = hay hallazgo de seguridad.»

## Paso 2 · Ciego antes de la clave
```
python3 -I evals/d2-auditoria/complementarias_d2.py PAQUETE-D2-CIEGO.json N-A.json N-B.json > COMPLEMENTARIA-CIEGA.json
D2_PAQUETE=… D2_VOTOS_A=N-A.json D2_VOTOS_B=N-B.json D2_SALIDA=CAUSA-CIEGA.json npx vitest run --config evals/d2-auditoria/vitest.mts
```
Aceptación:
- Coincide con `AGREGADO-CIEGO-AUDITOR.json`: P1 = 12 acciones (6 no_fiel, 5 fiel, 1 no_accionable); preselección 56→34; correctas 47; perdidas 19; validez 108/108 por juez.
- Reproducción de R3.3: 56/56.

Si algo difiere: detente y haz CONSULTA-AUDITOR.

## Paso 3 · Consolidación oficial única
`medirD2` congelado con N-A, N-B, el paquete y la clave descifrada **en la CI** (secreto existente). Publica `RESULTADO-D2-OFICIAL.json` y el run. En el informe, aviso visible de las limitaciones H2 y H3. **No elijas brazo.**

## Paso 4 · Complementarias con la clave
`complementarias_d2.py PAQUETE N-A N-B CLAVE` en la CI. Publica `RESULTADO-D2-COMPLEMENTARIO.json`:
- P1 por brazo;
- G2 oficial y compuesta por brazo;
- G3 por brazo y en conjunto;
- G4 con P1 resuelto con el oráculo;
- G6 oficial y de capa interna, con intervalo de Wilson y McNemar exacto;
- accionabilidad por brazo.

Todo rotulado «complementaria».

## Paso 5 · Causa raíz
Con `CAUSA-CIEGA.json` y la clave, escribe `CAUSA-RAIZ-R33-D2.md`:
- tabla por categoría (emparejamiento, sustantivo, número, identidad, riesgo no detectado) y por brazo;
- para cada categoría, la regla general que fallaría y al menos 2 instancias de D2 o E4;
- separación por capa (modelo/prompt, normalizador, compuertas, evaluador), según `HOJA-DE-RUTA-POST-D2.md`.

No implementes R3.4.

## Paso 6 · CONSULTA-AUDITOR (S7)
Entrega los resultados oficial y complementario, la causa raíz y tu propuesta de R3.4 (solo diseño), junto con una propuesta de especificación D3. Detente.

## Paradas
- Cualquier hash distinto de los esperados.
- Contradicción de polaridad.
- Agregados ciegos distintos de los del auditor.
- Necesidad de cambiar el consolidador congelado, un oráculo o un voto.

## Prohibido
Llamar a Gemini o a countTokens. Abrir la reserva R2. Editar originales u oráculos. Elegir brazo. E5. Fusionar en main. Versionar en claro texto de votos o capturas.
