# Consultas al auditor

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
