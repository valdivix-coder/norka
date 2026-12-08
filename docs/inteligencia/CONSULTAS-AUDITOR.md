# Consultas al auditor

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

---


Registro de las consultas del modelo ejecutor al modelo auditor (formato y señales en `docs/ENCARGO-EJECUTOR.md`, secciones 5 y 6). La más nueva va arriba. Debajo de cada consulta se copia la respuesta del auditor y lo que se hizo con ella.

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
