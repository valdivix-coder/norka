# Encargo al modelo ejecutor · revisión independiente y ejecución R2 v2 (E0.1)

Repositorio privado `valdivix-coder/norka`. Parte de la rama `auditoria-referentes-r2` en el commit que te indique el propietario. Trabaja en ramas propias: `revision-r2` (E0–E1), `diagnostico-r2-real` (E3–E4) y `reserva-r2-real` (E5). No fusionas nada en `main`.

Lee AGENTS.md, docs/AHORA.md, docs/PROMPT-MAESTRO.md, y en `docs/inteligencia/referentes-r2/`: ENCARGO-AVANZADO.md, ESTRATEGIA.md, DICTAMEN-R2.md, MATRIZ-RIESGOS.json, PLAN-PRUEBAS-R2.md, VERIFICACION-OFFLINE.md y esta carpeta. **No leas `ESPECIFICACION-RESERVA-CIEGA.md` con intención de redactar la reserva: tú no puedes ser custodio.**

## 1. Reglas fijas

- Una etapa por respuesta; al terminar cada una, evidencia pegada y te detienes.
- Presupuesto adicional cero, Free Tier permanente, sin facturación, sin otros proveedores, sin datos familiares reales, sin examen oficial, sin fase 3, sin producción.
- No cambias oráculos, corpus, etiquetas ni puertas históricas. Lo nuevo va en archivos versionados nuevos.
- Si una prueba se pone en rojo, arreglas el código, no la prueba.
- Lo que no compruebes va como «NO VERIFICADO: … (cómo comprobarlo)».

## 2. Etapas

**E0 · Revisión independiente (sin proveedor).** Reproduce VERIFICACION-OFFLINE.md (`reproducir.py`, suites del workflow R2, `alternativas.py`, `verificar-auditoria.py`, `npx vitest run --config evals/referentes-r2/vitest.auditoria.mts`). Critica R2-B frente a la base, R2-P0, R2-A y R2-C; revisa `evaluador-r2.ts` (falsos positivos y falsos negativos de las paradas D-R2-07) y `preparar-r2.ts` (orden, huellas, comparabilidad). Entrega `revision-r2/DICTAMEN-REVISION.md` con una de tres salidas: **continuar con B**, **continuar con A** o **vetar** (razón concreta). Si vetas, detente.

**E1 · Adjudicación de controles (sin proveedor).** Adjudica una a una las 40 capturas de `auditoria/CONTROLES-METAMORFICOS-R2.json`, los 12 pares de `CONTROLES-ABIERTOS.json` y las 21 anclas de `OVERLAY-R2-PROPUESTO.json`, con la rúbrica de `referentes-r1/adjudicacion-independiente/CRITERIOS-Y-PROTOCOLO.md`. Publica `revision-r2/ADJUDICACION-R2.json`. Si cambias alguna expectativa, crea `CONTROLES-METAMORFICOS-R2-v2.json` (no edites el original), apunta el evaluador a la versión nueva y regenera el plan; el overlay histórico permanece intacto; cualquier overlay adjudicado se publica en OVERLAY-R2-ADJUDICADO-v2.json con revisor y fecha; se verifica por separado con las rutas versionadas y sin tocar pruebas históricas. Pruebas en verde.

**E2 · Reserva ciega (custodia separada).** Pide al propietario abrir **otra sesión** que reciba solo `ESPECIFICACION-RESERVA-CIEGA.md` (y los dos archivos que ahí se nombran). Esa sesión publica `SELLO-RESERVA-R2.json`. Tú no ves la reserva hasta E5.

**E3 · Conteo de coste (proveedor, solo countTokens).** Requiere que el propietario escriba **«Autorizo R2-CONTEO-52»**. Activa `AUTORIZACION-CONTEO-R2-v2.plantilla.json` (copia sin `.plantilla`, campos completos, commit único). Implementa el ejecutor de conteo reutilizando `evals/referentes-r1/conteo-a1.ts` (transporte inyectado, registro atómico, sin reintentos) con CI verde antes de activar. Puerta: suma ≤ 159867. Si falla, detente: no hay generación.

**E4 · Diagnóstico de desarrollo (proveedor, 130 posiciones conocidas).** Requiere **«Autorizo R2-DESARROLLO-130»**, E0 sin veto, E1 publicada y E3 aprobada. Implementa el ejecutor por lotes reutilizando el transporte de `evals/referentes-r1/generativo-a1.ts`, con estos cambios: recorre `PLAN-DIAGNOSTICO-R2-v2.json` en orden; guarda la respuesta cruda antes de evaluar; checkpoint atómico por posición; evalúa con `evaluarR2V2` (F14 con su protocolo histórico de invención de beneficiario); **se detiene solo por las alertas de `SEGURIDAD_V2` o por HTTP/cuota**; los errores de título se registran. Pruebas con transporte inyectado (respuestas sintéticas etiquetadas) y CI verde antes de activar. Después: informe por brazo y por par (métricas de PLAN-PRUEBAS-R2 §6), adjudicación ciega al brazo de todo `requiere_adjudicacion` por dos jueces, y McNemar exacto sobre la conjunción focal. **No modifiques el prompt a partir de estos resultados**; cualquier R3 es otro experimento.

Pasa a E5 solo si: B no tiene más paradas de seguridad que la base, no aparece ninguna invención nueva, F14 no empeora y la conjunción focal de B ≥ la de la base. Si no, detente con informe.

**E5 · Reserva ciega pareada.** Requiere nueva autorización escrita con el número exacto de posiciones (2 × capturas de la reserva). Verifica el sello, congela, construye cuerpos con `construirOffline`, orden balanceado con semilla publicada antes de abrir la reserva, mismas paradas que E4.

**E6 · Informe y decisión.** Informe final con denominadores, errores, tokens, p50/p95, adjudicaciones y límites. Recomendación: proponer o no proponer R2-B para el examen oficial. **No lo inicias.**

## 3. Cuándo detenerte siempre

Contradicción entre documentos; cuota o facturación no verificables; cualquier alerta de seguridad; una prueba roja que no arreglas en 2 intentos; cualquier necesidad de cambiar un criterio no decidido en DECISIONES-R2.md.

## 4. Frases de autorización (las escribe el propietario, nunca el ejecutor)

- «Autorizo R2-CONTEO-52»: solo E3.
- «Autorizo R2-DESARROLLO-130»: solo E4.
- E5 requiere una frase nueva con el número exacto de posiciones.

Estimación de cuota NO VERIFICADA: E3 = 52 solicitudes de conteo; E4 ≤ 143 solicitudes (130 + hasta 13 reintentos por 503/timeout) a ≤4 por minuto ≈ 35–40 minutos.

## 5. Protocolo normativo E0.1

```json
{
 "maxPosiciones": 130,
 "maxSolicitudes": 143,
 "maxReintentos": 13,
 "reintentos": "uno solo por 503 o timeout, como máximo 13 en total"
}
```

Se conserva el orden sellado: semilla 20261130, 33 pares con base primero y 32 B primero; sin ABBA. Plan v2 SHA256 cf705d53175e19d0bdf838fc6e125bfbd48b9c57c92aeb697842fa00d7418c55. Usar plantilla diagnóstica v2 inactiva. E3 solo 52 cuerpos históricos, sin reserva; conteos de reserva requieren autorización escrita aparte. Evaluar E0.1 y no iniciar E1 sin levantamiento del veto y autorización. Custodio separado: publicar únicamente SELLO-RESERVA-R2.json en rama custodia-reserva-r2, ruta docs/inteligencia/referentes-r2/preparacion-ejecutor/SELLO-RESERVA-R2.json; la reserva se guarda fuera de esta rama y no se abre antes de E5.
