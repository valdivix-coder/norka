# Dictamen integral · auditoría de remo del 21-dic-2026

**Auditor:** modelo auditor. **Fecha:** 21-dic-2026.
**Base auditada:** `fase-4` = `main` = `c47efa0`, desplegada en producción como `dpl_ByQ5aDfzV9Tg3Qt9sDvuaLHvMkKE`.
**Informe revisado:** `auditoria/remo-integral-20261221` @ `d47505a`, que solo trae documentos.

**Responde a:** S-16 preventiva y S-10 del 21-dic, registradas en [CONSULTAS-AUDITOR](../../inteligencia/CONSULTAS-AUDITOR.md).

**Parte operativa:** [Adenda A5 del encargo V8](../../inteligencia/ENCARGO-IA-V8.md#adenda-a5--custodia-sello-y-medición-del-examen-humano-y-continuidad-de-v8-respuesta-a-s-16-y-s-10-del-21-dic-2026). Es la que obliga al ejecutor: archivos, pasos, pruebas, textos y huellas.

Este dictamen da los fundamentos.

**Qué no hice:**
- No accedí a datos familiares.
- No consulté ninguna tabla de Supabase.
- No ejecuté Gemini.
- No toqué producción ni `fase-4`.
- No acredité hitos.

Conservo el 43 % ponderado (11/30), las 8/12 entregas V8, los umbrales oficiales y la guía gráfica 4.0.

## 1. Reproducción independiente

| Comprobación | Resultado en esta revisión |
|---|---|
| `node < sondas.cjs.txt` y `python3 < cola.py.txt` frente a `resultados.jsonl` | **5/5 líneas idénticas** (SHA-256 `77c4e8f2…e3525` en ambos). Node 22.23.5 y Chromium 1243 local, sin red |
| `npm run arnes` sobre `d47505a` | 1135/1135 en 98 archivos; tsc y lint limpios |
| Guarda de desarrollo | `MEDICION_LOCAL_V8 {"casos":189,"conteo":189,"acciones":236,"ambito":213,"persona":223,"fecha":224,"hora":230,…Inventada:0}` |
| Serie sintética | 50/50, 53 acciones, cero inventados |
| Examen y planilla | 43/43 |
| Laboratorio | 86/86 |
| Sesión, aislamiento y métricas | 39/39 |
| Lectura de código | Confirmé además lo que no muestran las sondas (abajo) |

**Hallazgos adicionales, por lectura del código:**
- `leerFamilia` mete nombres reales en sus **mensajes de error**: «Familia, ${nombre}: …» y ««${n}» aparece dos veces».
- `parecidos` imprime palabras del texto en los avisos.
- El programa de línea de órdenes escribe en la ruta que se le indique, incluida una que Git rastrea.
- `exportar-examen.sql` arma el catálogo con `union all` **sin orden**. El seudónimo depende del orden de las filas, y la sonda lo confirma: el autor cambia al permutar.
- La hora de la serie de desarrollo es 230, no el 219 que figura en V8-0 del encargo: esa línea es anterior al motor `8.1-local`, que la subió (DIAGNOSTICO-SINTETICO-V8-8). La nueva medición de A5 reproduce 230.

## 2. Dictamen por hallazgo

| ID | Veredicto | Prioridad | Resolución |
|---|---|---|---|
| R1 · privacidad de la conversión | **Confirmado** y ampliado: también filtran los errores | 0 | No se exporta ningún texto para V8-8. El sello y la medición se hacen en custodia (0025 y A5-4). El programa queda deshabilitado (A5-1). La seudonimización reforzada solo se construye si llega la G-2 ampliada (A5.2-2) |
| R2 · integridad, autoría y catálogo | **Confirmado** | 0 | La base exige dos autores, mínimo 10 cada uno y tres confirmaciones. La instantánea es ordenada y queda en la base. La huella es determinista (probado con otra zona horaria de sesión) y la base la vuelve a comprobar al leerla |
| R3 · medición insensible a tipo, intención y cantidad | **Confirmado** | 0 | Segundo informe `a5`, con denominador íntegro, omisiones, adicionales, no comparables, tipo, quién y las dos cifras de A4.8. La serie histórica no cambia: la prueba de equivalencia la reproduce |
| R4 · decisiones incompatibles | **Confirmado** (documental) | 0 | La adenda A5 consolida: el examen en la app reemplaza la familia ficticia, 5 apodos y el piloto en la aplicación publicada con interruptores. Las tres incompatibilidades quedan cerradas |
| R5 · orden de la cola | **Confirmado** (9,2 → 2,9) | 1 | Secuencia en la misma transacción de IndexedDB (A5-5). **Modifico** M4a: no exijo revisión explícita para entradas antiguas, porque la barrera ya retiene «cambiar» y «rectificación». Exigirla bloquearía capturas independientes sin reducir ningún riesgo |
| R6 · día de referencia y reanudación | Cambio de base **confirmado** (16 → 17). Interrupción **no reproducida** | 1 | `capturadaEl` con ventana de 7 días. Sin fecha → «Por revisar» (A5-6). **Reduzco** M4c a pruebas de idempotencia. La reanudación automática queda **rechazada por ahora**: la captura ya queda guardada y visible, y reinterpretar sola al recargar agrega efectos sin un beneficio medido |
| R7 · intención y voz | **Confirmado** (pregunta sin signos aplicada; petición cortés retenida) | 1 | Reglas Q1, Q2, N, R y M fijadas **hoy**, antes del sello. Se implementan después del sello como 8.2 (A5-9) |
| R8 · monto | **Confirmado**, sin efecto financiero | **2** (bajado) | 0021 no persiste montos y D5 los deja informativos. No hay pago ni registro. M (montos por segmento) entra en A5-9 |
| R9 · accesibilidad | **Parcial**: falta VoiceOver físico y 200 % en el examen | 1 | Los «cero efectos» se representan con la convención `nota` más la intención, sin tocar 0024. Recorrido sin mirar y anuncio único en A5-10 |
| R10 · contactos | **Confirmado** (`ResolverFamilia.tsx:216`) | 2 | Aplicar B5 del dictamen S-8 tal como está escrita (A5-7) |
| R11 · continuidad | **Confirmado** (documental) | 2 | Fuente única: AHORA (arriba) más la adenda A5. PLAN-MEJORA-INTEGRAL queda subordinado |

## 3. Paquetes M1 a M6

| Paquete | Decisión | Fundamento |
|---|---|---|
| M1 · custodia y conversión | **Modificado** | La exportación al ejecutor pone frases reales en su contexto, aunque nadie las imprima. La única ruta que no expone el texto es medir donde ya está. Por eso se sella y se mide en la base, y sale solo una huella y números. La conversión reforzada queda condicionada a G-2 ampliada |
| M2 · protocolo antes de leer | **Aprobado con cambios** | Dos personas, confirmaciones y cupos van **en la base**, no en un acuerdo escrito aparte. Formato 2 pasa a proyección derivada. Se rechaza exigir dos casas: el grupo Coordinación mide coordinación entre adultos y no supone separación. Se rechaza cambiar la 0024 para admitir cero acciones mientras el examen está en curso |
| M3 · medidor trazable | **Aprobado**, con implementación escrita y probada por el auditor | `medicion-examen.ts`: 13 pruebas y equivalencia exacta con las cifras auditadas. Tres mutaciones se detectan. «Medir una vez», sin umbrales nuevos |
| M4 · cola, día y reanudación | **Aprobado con modificaciones** (A5-5, A5-6) | Sin cambio de versión de IndexedDB ni SQL. Ventana de 7 días. Reanudación solo con prueba de idempotencia |
| M5 · intención y precisión | **Aprobado, después del sello** | Reglas preregistradas. Así se mide 8.1 limpio y después 8.2 sin haberla diseñado mirando el examen |
| M6 · contacto y accesibilidad | **Aprobado** | B5 antes del sello (no toca el examen). Voz y lector después del sello |

## 4. Antes y después del sello

- **Antes, obligatorio:**
  - A5-0: integrar este dictamen;
  - A5-1: cerrar la salida;
  - A5-2: 0025 con AUT-1;
  - A5-3: medición;
  - A5-4: sellar, medir y retirar en la app.
- **Antes o después, sin bloquear:**
  - A5-5: cola;
  - A5-6: día de captura;
  - A5-7: contacto.
- **Después:**
  - A5-8: registro y S-6 del hito 1.4;
  - A5-9: motor 8.2;
  - A5-10: voz y lector;
  - con G-2 ampliada: conversión privada, V8-9, V8-10 y V8-11;
  - mientras se espera a las personas: fase 4 (4.1–4.7).

## 5. Material que dejé escrito y probado

Copia byte a byte. Las huellas están en A5.9.

**`docs/inteligencia/v8/sql/0025_examen_sello.sql`** y sus `_antes`, `_despues` y `_prueba`:
- tabla `examen_sellos` con RLS cerrada;
- cinco funciones invoker con `search_path` vacío;
- un disparador que congela `examen_frases` desde el sello y permite la retirada y las cascadas;
- retirada del consentimiento.

Cómo lo probé:
- en PostgreSQL 16 aislado, con todas las verificaciones de la CI: sin error;
- seis contrapruebas fallan como corresponde;
- una prueba de la propia suite de prueba era inestable (dependía del orden de los UUID) y la corregí antes de fijar las huellas.

**`docs/inteligencia/v8/codigo/medicion-examen.ts.txt`** y su prueba:
- dentro de `src/`, el arnés dio 1148/1148 en 99 archivos.

## 6. Archivos protegidos (además de la regla 4 del encargo)

**Material congelado:**
- `evals/medir-local-v8.eval.ts`, que queda como serie histórica;
- `evals/desarrollo-*.json`, `evals/sintetico-v8-8.json` y `evals/captura-cl.json`;
- `evals/solicitud*.json`;
- `docs/auditoria/2026-12-21/*`, que es evidencia;
- `docs/inteligencia/v8/sql/*` y `docs/inteligencia/v8/codigo/*`, que solo se copian.

**Migraciones:** 0001–0024, sin editar.

**Motor y barrera:** `src/core/usecases/entender-cl.ts` y `barrera-captura.ts` solo cambian en A5-9.

**Datos del examen:** `examen_frases` y `examen_sellos` no se leen ni se cuentan.

## 7. Autorizaciones que todavía faltan

**Indispensable ahora, una sola:** «Autorizo aplicar la migración 0025».

**Más adelante:**
- G-2 ampliada;
- P-1;
- G-3;
- F-4.

**Acciones de la familia (no son frases):**
- sellar en la app cuando estén las 50;
- pegar el código y el resultado;
- la sesión de VoiceOver.

## 8. NO VERIFICADO

- Cuántas frases tiene hoy el examen y de quién son: no se consultó, por diseño.
- PostgreSQL 17 (lo verifica la CI en A5-2).
- Supabase real (lo verifican `_antes`, `_despues` y advisors con AUT-1).
- Retención de los registros de Vercel.
- VoiceOver físico.
- Plan y costo efectivo de Google AI Studio.
- Comportamiento del reconocimiento de voz del navegador.
