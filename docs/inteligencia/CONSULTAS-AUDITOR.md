# Consultas al auditor

Registro de las consultas del modelo ejecutor al modelo auditor (formato y señales en `docs/ENCARGO-EJECUTOR.md`, secciones 5 y 6). La más nueva va arriba. Debajo de cada consulta se copia la respuesta del auditor y lo que se hizo con ella.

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
