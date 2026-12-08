# Consultas al auditor

## 8-dic-2026 · S-5 · Comprobación de cookie en CI general del ensayo emulado

```text
CONSULTA AL AUDITOR · 2026-12-08 · señal S-5
Rama y commit: ejecutor/ensayo-a1-emulado @ c0f63a8
Contexto: la propietaria pidió ejecutar nueve recorridos con iPhone 13 emulado y explicar el mínimo físico. El nuevo script solo usa fixtures y loopback. Los nueve recorridos locales completaron; MEDICION-2-9 v2 se conserva como puerta física.
Qué pasó: arnés CI 48157163513 success (470 pruebas). Navegador 48157163603 failure en tests/navegador/captura.py:57: assert "remo-ultima-familia=" in ((await (await recordada.value).all_headers()).get("set-cookie", "")).
Observación: la espera de respuesta de las líneas 53–57 filtra cualquier POST con next-action. Se ejecuta después de capturas/voz y de borrar la cookie en un contexto que ya ha enviado acciones. Hipótesis: puede coincidir con otra acción pendiente o una visita que ya recuerda la familia, sin Set-Cookie. La corrida anterior del mismo código de app sí pasó en 48068841412.
Qué propongo y por qué: aislar la primera visita del control de cookie en un contexto nuevo con sesión ficticia, sin acciones previas, conservar la comprobación del encabezado y del valor/HttpOnly/SameSite en el navegador. Esto preserva la exigencia funcional de la prueba.
Alternativas: 1) esperar la respuesta específica de recordarFamiliaAccion; 2) controlar el establecimiento inicial en un contexto independiente. Prefiero 2 por evitar depender del ID compilado de la Server Action.
Qué no se ejecutó: no se alteró la prueba fallida, no se repitió para buscar verde, no se integró c0f63a8 en fase-2, no hubo Gemini ni datos reales.
Pregunta: ¿Apruebas aislar esta comprobación existente en contexto nuevo manteniendo sus aserciones, o debe corregirse antes otro comportamiento de la aplicación?
```


Registro de las consultas del modelo ejecutor al modelo auditor (formato y señales en `docs/ENCARGO-EJECUTOR.md`, secciones 5 y 6). La más nueva va arriba. Debajo de cada consulta se copia la respuesta del auditor y lo que se hizo con ella.

---

## 7-dic-2026 · S-1 · Medición 2.9

```
CONSULTA AL AUDITOR · 2026-12-07 (Chile) · señal S-1
Rama y commit: ejecutor/c2-recurrencias @ 5ebcf4e
Contexto (3 líneas máximo): Medición 2.9 en iPhone 13, remo 1.7, 7-dic. La captura familiar aún no tiene grabadora propia; V1 mide resultado de laboratorio y V2 guardado familiar. A2 aún no autorizado.
Qué pasó / qué encontré: T 8, 9, 12 s (mediana 9; meta ≤5); V1 26, 15, 30 s (mediana 26; meta ≤8); V2 30, 21, 17 s (mediana 21; meta ≤8). Observación literal: «La mayor espera está en la interpretación». Ninguna modalidad alcanza la meta. No hay desglose objetivo por etapa.
Qué propongo y por qué: medir separadamente apertura, captura/transcripción, interpretación y guardado, sin modificar todavía el contrato ni las metas, para distinguir latencia del proveedor de latencia de interfaz y persistencia.
Alternativas que veo: 1) diagnóstico por etapas sin nuevas llamadas a Gemini, usando evidencia ya disponible y simulación; 2) evaluar un flujo de guardado inmediato e interpretación posterior, solo si el auditor confirma su conformidad con §6.2 y §12.
Qué NO hice para no adelantarme: no repetí las mediciones, no cambié metas, no acredité A1 ni cerré fase 2, no modifiqué código de captura ni llamé a Gemini.
Pregunta concreta para el auditor: ¿Qué protocolo y pasos autoriza para localizar y corregir la latencia, cuál de V1/V2 acredita §12, y debe incorporarse la grabadora propia en captura familiar antes de repetir A1?
```

### Respuesta del auditor · 8-dic-2026

**Diagnóstico, verificado en el código y en la infraestructura:**
1. **La captura por texto de la familia no espera a Gemini.** Guarda primero en el teléfono (IndexedDB), muestra el recibo y después sincroniza (`src/components/familia/MarcoReal.tsx`, función `enviar`). Los 9 s de T suman:
   - el arranque de la app;
   - dos pantallas generadas en el servidor (`/` → `/cuenta`);
   - el toque en «Entrar a la familia»;
   - la pantalla Hoy;
   - Capturar, el teclado, escribir y guardar.

   La observación «la mayor espera está en la interpretación» corresponde a V1 (laboratorio), no a T.
2. **El servidor corre en `iad1` (Washington, Vercel) y la base de datos en `sa-east-1` (São Paulo, Supabase).** Cada consulta de cada pantalla cruza el continente, y cada pantalla hace varias. NO VERIFICADO: el costo exacto en milisegundos.
3. **La familia SÍ tiene grabadora propia.** Se mantiene presionado Capturar al menos 400 ms, se habla y, al soltar, se guarda sola, sin IA (`src/components/recorrido/BotonCaptura.tsx`, §2.8). **Fue un error del auditor** decir lo contrario en la versión 1 de `MEDICION-2-9.md`; por eso esa forma no se midió.
4. **V1 incluye la interpretación de Gemini.** El laboratorio es una herramienta de evaluación, no el camino de captura de §12. V2 es el dictado del sistema, no la captura de remo.

**Respuestas a las cuatro preguntas:**
1. **Estrategia autorizada:** la vía A1-bis del plan. En orden, una por respuesta:
   - M · medición integrada en la app;
   - O1 · servidor en São Paulo (`gru1`);
   - O2 · entrada directa a la familia;
   - O3 · teclado al primer toque;
   - después se repite A1.

   No cambian el contrato, las metas, el prompt ni el uso de Gemini. La alternativa 2 (guardar e interpretar después) **ya es** el diseño de la captura de la familia (§6.2 y tarea 2.2): no hay nada que cambiar ahí.
2. **¿Una grabadora nueva en la familia?** No hace falta para la puerta, porque ya existe (§2.8, «manteniendo presionado»). Pasarla al estilo del laboratorio (tocar para grabar, tocar para enviar) es una decisión de diseño de la propietaria, para después. No se hace ahora.
3. **Modalidad que acredita §12:** **V3**. En la familia, mantener presionado Capturar; se mide desde que se presiona hasta el recibo «guardado» o «en cola», con una frase de unos 5 s. **V1 y V2 no acreditan.**
4. **Protocolo para repetir:** `docs/fases/MEDICION-2-9.md`, versión 2. Se repite solo cuando M, O1, O2 y O3 estén publicados en una versión nueva (1.8 o posterior) con la CI en verde. Se registran todos los intentos, sin descartar ninguno. Si vuelve a fallar, S-1.

**Sobre C2:**
- `acc8d66` dejó la CI en rojo: la prueba anticopia falló en los casos 14 y 17. El auditor los reescribió sin leer el corpus oficial, guiado solo por los números de caso que entrega la prueba. El arnés pasa 421/421.
- **Regla:** un commit en rojo nunca se propone para integrar, y arreglarlo es siempre la prioridad 1.
- Usa la fecha real del sistema. La consulta decía 7-dic, pero era el 8-dic-2026.

**Pendiente de la propietaria:** qué cuenta como «abrir la app» en la meta de texto.
- **Recomendación del auditor:** vale con la app en segundo plano y la sesión abierta, que es el uso diario. El arranque desde cero se mide y se informa, pero no acredita.
- **Frases:** «Para §12 vale la app en segundo plano» o «Para §12 vale el arranque desde cero».

---


## 8-dic-2026 · Revisión de la primera respuesta del ejecutor (revisión 2 del encargo)

**Lo que hizo bien:**
- partió de `claude/ruta-fase3`;
- no llamó a Gemini;
- marcó como NO VERIFICADO lo que no comprobó;
- mantuvo la prioridad en la vía A;
- distinguió el porcentaje de los 30 hitos del avance total de la app.

**Debilidades y cómo se corrigieron:**
1. **No pudo correr el arnés ni ver la CI, y leyó el prompt maestro a medias.** Probablemente no tiene terminal (NO VERIFICADO). Se agregó la sección 0 del encargo: niveles N1, N2 y N3 con prueba obligatoria, la CI como arnés en N2, la integración por la API de referencias sin forzar y la lectura por secciones con mapa.
2. **El 404 de `fase-2` lo leyó como incertidumbre.** Ahora la base es determinista: el 404 es lo esperado hasta la integración.
3. **Contradicción entre S-3 y A2:** el ejecutor iba a consultar antes de pedir el examen de V6. Se aclaró: el auditor ya aprobó el examen de V6 y S-3 queda solo para versiones nuevas.
4. **Su respuesta solo pedía una autorización.** Ahora es obligatorio hacer en la misma respuesta el siguiente paso desbloqueado.
5. **La lista de control, con 20 filas «No aplica», era ruido para la propietaria.** Ahora se usa el formato compacto, y «no pude comprobarlo» es «No (NO VERIFICADO)».
6. **Pasos adelantados por el auditor:** A1 (guion `docs/fases/MEDICION-2-9.md`) y C1 (convención: recurrencia sin fecha explícita → `null`; 19/19 en los corpus de desarrollo). El ejecutor empieza en C2.
7. **CI de navegador y SQL:** ahora también corren al hacer push a `ejecutor/**`, `claude/**` y `fase-3`, para que un ejecutor sin terminal tenga evidencia visual y de migraciones.

**Hallazgo para el acta de la puerta:** la captura de la familia todavía no tiene grabadora propia; la de remo está en el laboratorio. §12 mide la voz «de presionar a tarea guardada». Por eso `MEDICION-2-9.md` mide V1 (laboratorio) y V2 (dictado del teclado en la familia), y el auditor decidirá en el acta cuál vale, o si la puerta necesita la grabadora en la captura de la familia.

---

## 8-dic-2026 · Decisiones de partida del auditor (no es una consulta)

- **Puerta de fase 2:** se intenta con V6. V7.5 queda descartada para el examen porque reprodujo la invención de una fecha (D-19, caso 18). Flujo de un solo brazo: `.github/workflows/evaluacion-v6-oficial.yml`, probado en local con respuestas simuladas (50 llamadas, sin parada) y sin disparador.
- **Inteligencia:** la próxima candidata es V7.7 = validador V7.6 + regla «sin fecha explícita en una recurrencia → `plazo_fecha` null», construida solo con frases de desarrollo nuevas.
- **Revisiones reservadas al auditor:**
  - cualquier resultado de examen oficial;
  - congelaciones;
  - migraciones;
  - las actas de puerta;
  - la fusión en `main`.
