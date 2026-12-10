# Medición 2.9 · tiempos de captura para la puerta de fase 2 · versión 2

## Verificación del auditor · 10-dic-2026

- **Intervalo de voz:** del toque en + al recibo visible. Tocar el micrófono o el avión **no** reinicia el cronómetro: sus etiquetas no son «Capturar» y `guardarCapturaMedida` solo pone la marca final. Matiz: la marca inicial se reemplaza al soltar el dedo del +, lo que resta la duración del toque (décimas de segundo); no cambia la mediana de 6,3 s.
- **Condición «frase de unos 5 s»:** no quedó registrada. El intento de 5,1 s incluye el toque en el micrófono, el habla y el envío, así que su habla duró por fuerza menos de 5 s. Se resuelve con una aceptación expresa de la propietaria (frase en [PLAN-CIERRE-FASE-2.md](PLAN-CIERRE-FASE-2.md), paso 2), o con una tanda nueva si ella lo prefiere.
- **Mejora opcional para futuras mediciones:** mostrar la duración del habla en la línea «Medición: + → guardado». No es necesaria para cerrar.

## Recepción física · 9-dic-2026 · v2.1

- Texto segundo plano: segunda tanda 5,4 / 4,7 / 5,2 s; mediana 5,2 s, aceptada expresamente por la propietaria. Se conservan la meta original y todas las tandas en el acta.
- Cierre completo: 6 / 7,5 / 7,7 s; mediana informativa 7,5 s.
- Voz V3 nueva: 8,0 / 6,3 / 5,1 s; mediana 6,3 s, cumple la comparación numérica <=8 s. Las imágenes muestran la línea + → guardado. No demuestran por sí solas la duración exacta del habla.
- Teclado al primer toque: confirmado en iPhone por la propietaria. No se requiere repetir el guion completo; cualquier repetición necesita motivo concreto.
- A1 espera consolidación del auditor; A2 V6 ya ejecutado, incompleto y con alerta automática, no pendiente de autorización. Ver ACTA-PUERTA-FASE-2.md e INFORME-EXAMEN-OFICIAL-V6-2026-12-09.md.
- El guion conservado debajo describe el procedimiento, no una petición para volver a hacerlo. Activación actual cómoda: app instalada → Perfil → Activar cronómetro; no hace falta abrir Safari para activarlo.


**Versión 2.1 (9-dic-2026, remo 1.14):** la voz V3 se mide con la grabadora nueva de la familia (igual a la del laboratorio; ya no se mantiene presionado). **Versión 2 (auditor, 8-dic-2026).** Corrige un error de la versión 1: la captura de la familia **sí tiene grabadora propia** (§2.8: mantener presionado Capturar, hablar y soltar). Esa es la forma que mide §12. La primera medición (7-dic, remo 1.7) se conserva abajo como antecedente.

**Qué exige §12:**
- **Texto:** desde abrir la app hasta la tarea guardada, en 5 s o menos.
- **Voz:** desde tocar + (Capturar) hasta la tarea guardada, con una frase de unos 5 s, en 8 s o menos.

Solo valen los tiempos medidos en el iPhone. Nunca se inventan ni se estiman.

## Cuándo se mide

**Solo cuando el ejecutor avise que remo 1.8 o posterior está publicado.** Esa versión trae cuatro cosas, con la CI en verde:
- **M ·** el cronómetro integrado;
- **O1 ·** el servidor en São Paulo (`gru1`);
- **O2 ·** la entrada directa a la familia;
- **O3 ·** el teclado al primer toque.

Antes de eso no se repite.

## Preparación (una vez)

1. **Activar el cronómetro.** En el iPhone, con remo instalado, abre `https://norka-git-fase-2-neuralia1.vercel.app/cuenta?medir=1`. El cronómetro integrado queda activo **solo en ese teléfono**: no se envía a ningún servidor ni guarda datos tuyos. Para apagarlo, abre la misma dirección con `?medir=0`.
2. **Revisar la versión.** Abre `https://norka-git-fase-2-neuralia1.vercel.app/version`. Debe decir `"region":"gru1"`. Si dice otra región, avísale al ejecutor y no midas.

## T · Texto (3 intentos en segundo plano y 3 desde cero)

**Frase fija, decidida antes de medir:** «Comprar pan».

**T-caliente (app en segundo plano):** remo estuvo abierta hace poco y está en el selector de apps.
1. Ve a la pantalla de inicio del iPhone.
2. Toca el ícono de remo.
3. Toca **Capturar**, escribe «Comprar pan» y toca guardar.
4. En el recibo aparece «Medición: total X s · app Y s · escritura Z s». Anota los tres números.
5. Hazlo 3 veces. Puedes repetir la frase.

**T-frío (desde cero):** primero cierra remo (deslízala hacia arriba en el selector de apps) y después haz lo mismo. 3 veces.

## V3 · Voz en la familia (3 intentos) ← esta acredita §12

Desde remo 1.14, la voz de la familia es **igual a la del laboratorio** (decisión de la propietaria, 9-dic-2026).

1. Con remo abierta en Hoy, toca **+ (Capturar)**. Aquí empieza la medición.
2. En la hoja, toca el **micrófono**: se tiñe de violeta y aparece la onda.
3. Di una frase inventada de unos 5 s. Por ejemplo: «el martes hay que llevar el disfraz al taller y pagar la cuota del furgón».
4. Toca el **avión de papel**: la captura se guarda sola y la hoja se cierra.
5. En el recibo aparece «Medición: + → guardado X s». Anótalo.
6. Hazlo 3 veces, con frases distintas.

Si no aparece texto o aparece un error, anota el código entre paréntesis. Esa es una falla para corregir (vía D), no un tiempo.

## Planilla (cópiala, complétala y envíasela al ejecutor)

```
MEDICIÓN 2.9 v2 · fecha: ____ · iPhone: ____ · versión de remo: ____ · /version dice región: ____
T-caliente: 1) total ___ app ___ escritura ___   2) total ___ app ___ escritura ___   3) total ___ app ___ escritura ___
T-frío:     1) total ___ app ___ escritura ___   2) total ___ app ___ escritura ___   3) total ___ app ___ escritura ___
V3 voz:     1) ___ s   2) ___ s   3) ___ s
Observaciones: ____
```

## Cómo se evalúa (lo hace el ejecutor y lo revisa el auditor)

- **Valor:** la mediana (el del medio) de cada fila.
- **Texto:** aprueba si el «total» cumple ≤ 5 s en la modalidad que la propietaria haya fijado: «Para §12 vale la app en segundo plano» (recomendado por el auditor) o «Para §12 vale el arranque desde cero». La otra fila se informa.
- **Voz:** aprueba si la mediana de V3 es ≤ 8 s.
- **Si alguna no aprueba:** S-1. Se informan los tramos app y escritura, para que se vea dónde está la espera.
- **Registro:** todos los intentos se copian tal cual en `docs/fases/ACTA-PUERTA-FASE-2.md`. No se descarta ninguno.

## Antecedente: medición 1 (7-dic-2026, remo 1.7, sin optimizar)

| Fila | Intentos | Mediana | Meta | Nota |
|---|---|---:|---:|---|
| T, desde el ícono, frase «Comprar pan inventado» | 8, 9, 12 s | 9 s | ≤ 5 s | Incluye `/` → `/cuenta` → tocar «Entrar a la familia» → Hoy |
| V1, laboratorio con interpretación | 26, 15, 30 s | 26 s | — | No acredita §12: incluye Gemini |
| V2, dictado del teclado | 30, 21, 17 s | 21 s | — | No acredita §12: no es la captura de remo |

**Vuelta atrás:** documento sin efecto en la app.
