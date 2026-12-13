# Ajuste V8-4 · la tarjeta «Entendí» no se cierra sola si queda una pregunta

13-dic-2026. Hallazgo de la prueba física de la propietaria en producción (`norka-kappa.vercel.app`, @33606f1).

## Evidencia (sin leer textos de capturas)

- Registros de Supabase: `aplicar_comprension_local` respondió 200 a las 14:49:48 y 14:53:50 (Chile).
- Estado técnico de esas capturas: `interpretada`, revisión 1, tarea original `descartada` y una tarea nueva con ámbito (y fecha en la segunda), **sin persona a cargo** y `por_revisar=true`.
- Todas las capturas fueron por **voz**. Con voz, la tarjeta se cerraba sola a los 5 s (encargo V8-4, punto 9) aunque preguntara «¿Para quién es?». La propietaria no alcanzó a verla y la tarea quedó «Por revisar» sin forma de completarla.
- Las capturas de 14:43 y 14:51 no pasaron por la comprensión: se hicieron desde un ícono instalado en una dirección antigua, sin el código de V8 (no hubo lecturas de `pistas_ambito` ni `apodos` en esas cargas).

## Cambio

Por voz, la tarjeta se cierra sola **solo si todas las fichas están completas**: persona, ámbito y sin dudas. Si queda cualquier pregunta, se queda abierta hasta que la persona responda o toque «Cerrar». Por texto nunca se cerraba sola y sigue igual. Modifica el punto 9 del encargo V8-4 (S-10 resuelto por el auditor, a pedido de la propietaria).

| Archivo | Cambio |
|---|---|
| `src/core/usecases/cierre-entendi.ts` | nuevo · `cierraSola`, `fichaCompleta`, `ESPERA_CIERRE_VOZ_MS` |
| `src/components/familia/MarcoReal.tsx` | el temporizador de voz usa `cierraSola` (1 línea + import) |
| `tests/arnes/cierre-entendi.test.ts` | nuevo · 6 pruebas, incluida una sobre el código de MarcoReal |

No se tocó el motor, `comprension.ts`, SQL, contratos congelados, corpus, prompts ni Gemini.

## Comprobaciones (local)

- Arnés **941/941, 86 archivos**; TypeScript y linter aprobados.
- Contraprueba: con la línea anterior en MarcoReal, la prueba de la regla falla (1 fallida de 6).
- Navegador: `entendi.py` → `ENTENDI_APROBADO` (390/360, oscuro/claro, pasos 1–7 y 6a–6d, axe 0); `captura.py` aprobado (cinco destinos, desconexión, persistencia sin duplicados).
- NO VERIFICADO: iPhone físico con voz; la suite completa de 19 scripts (lo hace la CI de `fase-4`).

## Pendiente que no cubre este ajuste

Las tareas que ya quedaron «Por revisar» siguen sin un camino de un toque para completar la persona. Eso es V8-5 («Por revisar» de un toque) y sigue siendo lo siguiente en el orden.

## Integración y vuelta atrás

Rama `claude/entendi-no-se-cierra`, desde `fase-4` @33606f1, independiente de A4 y de `claude/version-visible`. Integrar en `fase-4` con CI verde y avanzar `main` (DECISION-PUBLICACION). Vuelta atrás: `git revert` del commit; sin datos ni DDL.
