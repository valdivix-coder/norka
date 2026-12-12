# Ruta de la IA universal de remo · V8

**Fecha:** 12-dic-2026. **Autor:** auditor. **Base revisada:** `fase-4` @ `b72485e` y las ramas de inteligencia de noviembre.
**Rige junto con:** [PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md](PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md) (arquitectura), [MATRIZ-30-HITOS.md](MATRIZ-30-HITOS.md) (pesos) y [DICTAMEN-V6-2026-12-10.md](DICTAMEN-V6-2026-12-10.md) (versión vigente).
**Este documento no autoriza llamadas a Gemini, migraciones, cambios de credenciales ni cambios de versión.** Cada paso que los necesita indica la frase exacta.

---

## 1. Estado al 12-dic-2026

| Tema | Estado | Evidencia |
|---|---|---|
| Versión vigente | **V6**. Examen oficial: 50/50 válidas, **47/50 (94 %)**, **0 datos inventados** tras la revisión humana. Cumple §12 | Runs 48411639223 y 48458045341; dictamen V6 |
| IA dentro de la app familiar | **Apagada.** La captura guarda el texto y crea una tarea «por revisar». `procesarCaptura` existe en el núcleo, pero no está conectado; la hoja de consentimiento se muestra con `disponible={false}` | `src/app/familia/captura-acciones.ts`, `src/core/usecases/procesar-captura.ts`, `PantallaReal.tsx:126` |
| Dónde funciona Gemini hoy | Solo en el laboratorio (cuentas invitadas, vista previa de fase-2) y en las evaluaciones sintéticas | `src/data/laboratorio-gemini.ts`; producción no tiene `GEMINI_API_KEY` |
| Candidata pendiente | **V7.7** = V6 con validador V7.6 + regla «sin fecha explícita en una recurrencia → `plazo_fecha` null». Probada sin Gemini (C3–C5). **Falta C6:** 30 consultas sintéticas | INFORME-C3-C5-V7.7.md; PLAN-AVANCE-FASE-3.md, pasos C6–C9 |
| Línea V7.8.x / R1 / R2 / D2 (28-nov a 1-dic) | Detenida por fallas del servicio y alertas; **nunca se integró**. La reserva R2 sigue cerrada | Ramas `ia-universal-v7-8-*`, `r3-*`, `d2-*`, `custodia-*` |
| Hitos de la matriz que dependen de la IA | 1.2–1.5 pendientes (**12 pp**); 6.1–6.5 parciales (**10 pp**) | MATRIZ-30-HITOS.md |

### Errores que quedan en V6 (examen oficial)

Son las clases que hay que atacar. No se copian frases del corpus oficial.

1. **Persona que no pasa de una acción a la siguiente** en frases con dos tareas (caso 1). Conservador: quedó «por revisar».
2. **Ámbito discutible** entre dos ámbitos posibles del catálogo (casos 11 y 14).
3. **Persona inventada en la capa bruta**, que el validador retiró antes de guardar (caso 3).

Los tres son errores de **contexto familiar**, no de idioma. Por eso la mejora de mayor rendimiento no es otro ajuste del prompt, sino darle al modelo el contexto correcto y no obligarlo a adivinar.

---

## 2. Hallazgo que condiciona todo: privacidad del nivel gratuito

Los términos adicionales de la API de Gemini (versiones archivadas de 2025 y la vigente desde el 23-mar-2026) dicen, para los **servicios no pagados**:
- Google usa lo enviado y lo generado para «proveer, mejorar y desarrollar» sus productos.
- Revisores humanos pueden leer y anotar entradas y salidas, después de desconectarlas de la cuenta.
- Google recomienda **no enviar información personal o sensible** a los servicios no pagados.
- En el nivel pagado, el contenido **no** se usa para mejorar productos.

**NO VERIFICADO:** el texto completo vigente hoy. Antes de decidir, comprobarlo en https://ai.google.dev/gemini-api/terms.

**Consecuencia:** con la regla de presupuesto adicional $0, encender la IA con familias reales enviaría sus capturas a un servicio que puede leerlas. Eso choca con la promesa de privacidad de remo (§6.16 y §6.19). Es una **decisión de la propietaria** (§4, decisión P1).

---

## 3. Diagnóstico

- **La IA ya es suficientemente buena para empezar** (94 %, 0 inventados). El cuello de botella es que **no llega a la app**.
- Entre el 27-nov y el 1-dic se gastaron cientos de consultas en microajustes (V7.1 a V7.8.4, R1/R2/D2). La ganancia acreditada fue mínima, porque cada ronda se detenía por fallas del servicio o por alertas. **No conviene repetir ese patrón.**
- Mejorar la comprensión «universal» (cualquier familia, cualquier forma de hablar) exige tres cosas que hoy faltan:
  1. **contexto propio de cada familia** (apodos, palabras de la casa, cómo clasifica sus cosas);
  2. **preguntar en vez de adivinar** cuando falta un dato;
  3. **medir con el uso real**, sin guardar texto, para saber qué falla de verdad.

---

## 4. Decisiones que necesita la propietaria

| ID | Decisión | Recomendación del auditor | Frase sugerida |
|---|---|---|---|
| P1 | Cómo proteger la privacidad al encender la IA | **Piloto solo con la familia de la propietaria**, con seudonimización fuerte y consentimiento que diga claramente que Google puede revisar el texto. **Antes de invitar a otra familia,** pasar al nivel pagado (costo NO VERIFICADO; comprobarlo en la página de precios) o mantener la IA apagada para ellas | «Autorizo el piloto de IA solo para mi familia con seudonimización y consentimiento» |
| P2 | Credencial de Gemini en producción | Necesaria para el piloto. La agrega la propietaria en Vercel, solo en producción; nunca va al repositorio | La propietaria la agrega ella misma |
| P3 | Qué hacer con V7.7 y su C6 | **No correr C6 por separado.** Su regla se incorpora a V8 y se mide una sola vez (§5, etapa 4). Así se ahorra un examen oficial completo | Ninguna, si acepta la recomendación. Alternativa: «Autorizo 30 consultas a Gemini con corpus de desarrollo para V7.7» |
| P4 | Línea V7.8.x / R1 / R2 / D2 | Declararla **antecedente cerrado**. No se borra nada; no se retoma | «Cierra la línea V7.8 como antecedente» |
| P5 | Apodos y palabras de la familia | Campo opcional, escrito por la familia, que nunca infiere la IA (§5, etapa 2). No es información personal nueva: es otro nombre de una persona que ya está en la familia | «Acepto el glosario familiar opcional» |

---

## 5. Ruta en etapas (una tarea por respuesta del ejecutor)

Las etapas 1 a 3 no usan Gemini y pueden empezar en paralelo a la fase 4, en una rama propia `ia/v8-*`, sin tocar pantallas de la fase 4.

### Etapa 1 · Capa determinista de español de Chile (sin Gemini)

**Qué:** un módulo nuevo del núcleo, `src/core/usecases/entender-cl.ts`, que extrae del texto **antes y después** del modelo lo que se puede leer sin IA:
- fechas relativas: hoy, mañana, pasado mañana, «el lunes», «el otro martes», «fin de mes», «a fin de año», «el 5»;
- horas: «a las 8 y media», «a las cuatro de la tarde», «al mediodía», 07:15;
- recurrencias: «todos los lunes», «cada 15 días», «día por medio», «el primer viernes de cada mes»;
- montos en pesos: «$35.000», «35 lucas», «una luca», «35 mil».

**Para qué:**
- el validador compara lo que dijo el modelo con evidencia literal, e incluye la regla V7.7;
- las fechas y horas se calculan en el núcleo, en `America/Santiago`, en vez de pedírselas al modelo.

**Hecho cuando:**
- hay una prueba por cada forma de la lista;
- el replay de las 173 respuestas históricas de desarrollo no empeora ningún caso (mismo flujo que `replay-v7-7`);
- no cambia ningún validador congelado: se crea un archivo nuevo.

### Etapa 2 · Contexto familiar y glosario (sin Gemini; migración con revisión del auditor)

**Qué:**
- **Apodos:** columna opcional `apodos text[]` en `personas_a_cargo` e `integrantes` (migración nueva, 0021 o la siguiente libre). La edita la familia en la ficha de la persona. La IA nunca la completa.
- **Preferencias de ámbito aprendidas de las correcciones**, de forma determinista y por familia: si la familia cambió el ámbito de una tarea, la palabra clave del título pasa a ser una pista para la próxima vez. Se guarda en la base de esa familia. Nunca sale de ella y nunca se usa para entrenar.
- El contexto que recibe el modelo incluye esas pistas, con referencias opacas (`P1`, `P2`) en vez de nombres reales.

**Para qué:** ataca las clases 1 y 2 del §1 (persona entre acciones y ámbito discutible).

**Hecho cuando:**
- hay pruebas del núcleo para la resolución de apodos (incluidos dos apodos iguales en una familia, que deben quedar «por revisar», nunca elegirse al azar);
- hay pruebas de aislamiento entre familias;
- el SQL tiene sus verificaciones antes y después;
- la revocación explícita de privilegios por defecto sigue la lección de la 0019.

### Etapa 3 · Preguntar en vez de adivinar (sin Gemini)

**Qué:** cuando el validador retira un dato por falta de evidencia, o hay dos candidatos, la tarjeta de resultado muestra **una sola pregunta de un toque**: «¿Para quién es?» con los avatares, o «¿Qué día?» con tres chips (hoy, mañana, elegir). Nunca más de una pregunta por acción.

**Para qué:** mantiene 0 inventados y convierte un «por revisar» en un dato correcto con un toque.

**Hecho cuando:**
- hay un recorrido automático con un intérprete falso;
- respeta la guía 4.0, con axe 0 en claro y oscuro a 360 px;
- respeta la meta §12 de toques (2 o menos).

### Etapa 4 · Candidata V8 y una sola medición (Gemini; requiere frases)

**Qué:** V8 = prompt V6 + contexto de la etapa 2 + validador nuevo con la capa de la etapa 1 (incluida la regla V7.7) + seudonimización del laboratorio aplicada al texto y al catálogo.

**Cómo se mide:**
1. **Corpus nuevo de 50 frases (hito 1.4).** Lo escriben personas, no el modelo: la propietaria y una segunda persona. Se reparte en tres clases de frases:
   - frases de los tipos de §13.2;
   - frases dictadas con ruido de transcripción;
   - frases de crianza en dos casas con lenguaje neutro.

   Se sella antes de cualquier ejecución. **Es obligatorio:** el dictamen V6 (§7) exige un corpus nuevo si se agregan reglas de persona o ámbito.
2. **Desarrollo:** 30 consultas sobre frases de desarrollo nuevas (nunca las del corpus sellado).
3. **Examen oficial A/B V6 contra V8,** con la puerta del protocolo (D-19/D-21), sobre el corpus nuevo.

**Frases necesarias, en orden:**
- «Autorizo 30 consultas a Gemini con corpus de desarrollo para V8»
- «Autorizo el examen oficial V8 con la puerta del protocolo»
- «Autorizo adoptar V8»

**Acredita:** 1.3, 1.4 y 1.5 (+9 pp). Con la etapa 1, 1.2 si la resistencia temporal pasa (+3 pp).

### Etapa 5 · Piloto privado conectado (requiere P1 y P2)

**Qué:** conectar `procesarCaptura` a la captura real, solo para la familia de la propietaria:
- **interruptor de apagado** por variable de entorno;
- **consentimiento** con el texto aprobado en P1;
- **cola** `trabajos_ia` con reserva idempotente;
- **seudonimización** antes de enviar;
- si falla Gemini, la tarea queda «por revisar», como hoy;
- **nunca** se registra texto en los registros.

**Hecho cuando:**
- el recorrido completo con un intérprete falso pasa en la CI;
- la prueba física la hace la propietaria en su teléfono;
- el interruptor se probó apagando y encendiendo;
- la vuelta atrás está escrita.

**Acredita:** 6.1 y 6.3 (+4 pp), si se cumplen sus criterios íntegros.

### Etapa 6 · Medir con el uso real, sin texto (hito 6.4)

**Qué:** por cada captura interpretada, guardar solo categorías:
- qué campo corrigió la familia (persona, ámbito, fecha, hora, título);
- si aceptó sin cambios;
- cuántos toques usó;
- cuánto tardó la interpretación.

Nunca texto, nombres ni montos. Un panel para la propietaria muestra los porcentajes.

**Para qué:** la próxima mejora se elige por evidencia («el 18 % de las correcciones son de ámbito»), no por intuición.

---

## 6. Qué NO se hace

- No se vuelve a la línea V7.8 ni se abre la reserva R2.
- No se ajusta ninguna versión leyendo el corpus oficial V6.
- No se usan las correcciones de las familias para entrenar ningún modelo ni se envían fuera de su familia.
- No se agrega otro proveedor de IA. Gemini sigue siendo la única IA, y solo desde el servidor.
- No se enciende la IA para otra familia mientras P1 no esté resuelto para ella.

## 7. Orden recomendado

1. La propietaria decide P1, P3, P4 y P5 (una línea cada una).
2. El ejecutor hace las etapas 1 → 2 → 3, una por respuesta, en paralelo a la fase 4.
3. Se escribe y sella el corpus nuevo (persona humana; el auditor lo revisa).
4. Etapa 4, con sus tres frases.
5. Etapa 5 (piloto) con P2.
6. Etapa 6 desde el primer día del piloto.

## 8. Vuelta atrás

Documento sin efectos técnicos. Cada etapa trae su propia vuelta atrás. V6 sigue siendo la versión vigente hasta «Autorizo adoptar V8».
