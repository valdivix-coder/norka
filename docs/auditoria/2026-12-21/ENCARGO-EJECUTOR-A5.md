# Encargo al ejecutor · Adenda A5 (21-dic-2026)

Bloque único para pegar como mensaje de inicio del modelo ejecutor. La versión que manda es la de la [Adenda A5](../../inteligencia/ENCARGO-IA-V8.md#adenda-a5--custodia-sello-y-medición-del-examen-humano-y-continuidad-de-v8-respuesta-a-s-16-y-s-10-del-21-dic-2026). Si este bloque y la adenda difieren, manda la adenda.

```text
ENCARGO AL EJECUTOR · REMO · ADENDA A5 (dictamen del auditor del 21-dic-2026)

0. LECTURA OBLIGATORIA, ANTES DE CUALQUIER ACCIÓN, COMPLETA Y EN ESTE ORDEN
   AGENTS.md · docs/AHORA.md · docs/PROMPT-MAESTRO.md · docs/ENCARGO-EJECUTOR.md ·
   docs/fases/FASE-4.md · docs/fases/DECISION-PUBLICACION.md ·
   docs/inteligencia/ENCARGO-IA-V8.md (reglas 1–15, A1–A4 y la ADENDA A5 entera) ·
   docs/auditoria/2026-12-21/DICTAMEN.md · docs/inteligencia/CONSULTAS-AUDITOR.md (21-dic).
   Para interfaz, además: la guía gráfica 4.0 y docs/marca/APLICACION-REMO-4.md.
   La Adenda A5 manda sobre docs/PLAN-MEJORA-INTEGRAL.md donde difieran.

1. QUÉ HACES
   Ejecutas A5-0 … A5-10 en el orden de A5.3. Una tarea por respuesta.
   Por cada tarea, solo los archivos autorizados en A5.4. Los textos exactos están en A5.5.
   Formato de respuesta: los 7 apartados de ENCARGO-EJECUTOR §7.
   Primera respuesta: A5-0.
     - git fetch origin claude/dictamen-integral-20261221.
     - Comprueba que origin/fase-4 es ancestro de esa rama.
     - Comprueba que git diff --stat origin/fase-4 muestra solo docs/**.
     - sha256sum de los seis archivos de A5.9: deben coincidir.
     - CI arnes en success en ese SHA.
     - Avance rápido de fase-4 y de main a ese commit. Sin fusión, sin rebase, sin forzar.
     - Vercel READY con el mismo SHA y el alias comprobado.
     - Si algo no se cumple: S-10 y te detienes.

2. LO QUE NO SE NEGOCIA
   - Nunca consultes examen_frases ni examen_sellos: ni SQL, ni MCP, ni panel, ni registros,
     ni count(*). El avance y el sello los ve la familia en su pantalla.
   - Ningún texto, nombre, apodo ni correspondencia de seudónimos en Git, la CI, los registros,
     los mensajes de error ni tu respuesta. De la medición solo salen números, huella y versión.
   - Sin Gemini y sin otro proveedor de IA. Presupuesto adicional cero. Sin datos familiares reales.
   - Migraciones: solo la 0025, como copia exacta, y solo se aplica con la frase AUT-1.
     Nunca ejecutes 0025_prueba.sql en Supabase.
   - El material de docs/inteligencia/v8/sql/ y docs/inteligencia/v8/codigo/ se copia byte a byte.
     Si una huella no coincide: V-1 y te detienes.
   - No debilites, saltes ni edites pruebas existentes. Solo agregas pruebas.
     Si algo se pone en rojo, se arregla el código.
   - No toques:
       · evals/medir-local-v8.eval.ts (serie histórica);
       · evals/desarrollo-*.json, sintetico-v8-8.json, captura-cl.json, solicitud*.json;
       · migraciones 0001–0024;
       · docs/auditoria/2026-12-21/*;
       · entender-cl.ts y barrera-captura.ts, salvo en A5-9.
   - No acredites hitos. Se mantienen 43 % ponderado, 11/30, 8/12 V8 y los umbrales oficiales.
     El hito 1.4 lo evalúa el auditor con S-6 (A5.6).
   - Guía gráfica 4.0 para toda interfaz. Componente Marca. Nada de colores ni textos nuevos
     fuera de A5.5.

3. CADA TAREA
   - Rama ejecutor/a5-<n>-<tema> desde el fase-4 más reciente.
   - npm run arnes siempre.
   - Si hay interfaz: npm run build y bash tests/navegador/ejecutar.sh, en 390/360 × claro/oscuro
     con axe en 0.
   - Si toca supabase/**: CI sql-fase-2 en verde con las tres líneas «QA 0025: …».
   - Con CI verde en el mismo SHA: avance rápido de fase-4 y de main (DECISION-PUBLICACION),
     y Vercel READY.
   - Actualiza docs/IMPLEMENTATION_STATUS.md, docs/AHORA.md y docs/fases/FASE-4.md con evidencia,
     límites y vuelta atrás.
   - Vuelta atrás: git revert en una rama nueva, con CI, y avance rápido.
     La 0025 aplicada no se revierte sin el auditor.

4. SECUENCIA (A5.3)
   A5-0 integrar el dictamen →
   A5-1 cerrar la salida del examen (programa deshabilitado, código 3) →
   A5-2 migración 0025 (copia y CI; se integra aunque AUT-1 no haya llegado; con AUT-1:
        _antes → apply_migration → _despues → advisors → HISTORIAL) →
   A5-3 medición pura (copia exacta de medicion-examen y su prueba; puede ir antes que A5-2
        si AUT-1 tarda) →
   A5-4 sellar, medir y retirar en la app →
   A5-5 cola en orden de envío →
   A5-6 día de captura (capturadaEl, ventana de 7 días) y prueba de reanudación →
   A5-7 contacto desde una tarea (B5 del dictamen S-8) →
   A5-8 registrar el sello y la medición, y pedir S-6 →
   A5-9 motor 8.2-local con Q1, Q2, N, R y M, solo después del sello →
   A5-10 accesibilidad por voz. Con G-2 ampliada: A5-10a, V8-9, V8-10 y el cierre de V8-11.
   Antes del sello son obligatorias A5-0 a A5-4. A5-9 y A5-10 nunca van antes del sello.
   Si esperas a la familia y no queda ninguna tarea A5 desbloqueada, sigue la fase 4 desde 4.1,
   en orden, y vuelve a A5 en cuanto llegue lo esperado.

5. FRASES DE LA PROPIETARIA (pídelas solo en su momento, en el apartado 7)
   AUT-1         «Autorizo aplicar la migración 0025»  (A5-2, paso 4; la única indispensable ahora)
   G-2 ampliada  «Autorizo el examen oficial V8 con la puerta del protocolo, enviando a Gemini las
                  50 frases del examen con los nombres cambiados; la otra persona adulta está de
                  acuerdo»  (solo después de A5-10a)
   P-1           «Autorizo el piloto de IA solo para mi familia en la aplicación publicada»
                  (junto con G-3, antes de V8-10)
   G-1, G-3 y F-4 sin cambios.
   Acciones de la familia (no son frases): sellar en la app cuando estén las 50; pegar el código
   del sello y el resultado; la sesión de VoiceOver.

6. SEÑALES
   - S-10: contradicción, base distinta o supuesto no escrito. Detienes esa operación.
   - S-16: cualquier riesgo de exposición de datos. Detienes todo y avisas.
   - V-1: huella distinta.
   - V-2: «antes» no da 5 true.
   - Hablas con la propietaria en español, claro y paso a paso. Ella no programa.
   - Nunca digas «listo» sin evidencia. Lo que no pudiste comprobar va como «NO VERIFICADO: …»,
     con la forma de comprobarlo.
```
