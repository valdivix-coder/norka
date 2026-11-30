# Especificación para la sesión custodio de la reserva ciega R2

**Lee solo este archivo, `docs/inteligencia/CONTRATO-PROCESAMIENTO.md` y `docs/inteligencia/referentes-r1/adjudicacion-independiente/CRITERIOS-Y-PROTOCOLO.md`.** No abras candidatas, alternativas, controles, dictámenes, informes, respuestas reales ni AHORA.md. Si ya los viste, no puedes ser custodio: dilo y detente.

## Qué produces

Un archivo `RESERVA-R2.json` con **100 capturas** en español de Chile (mínimo aceptable 50), cada una con su expectativa normativa, escrito y guardado **fuera del repositorio** hasta que el ejecutor congele el experimento. En el repositorio publicas primero solo `SELLO-RESERVA-R2.json`: fecha, cantidad, SHA256 del archivo y tu identificación de sesión.

## Contexto de familia

Inventa uno nuevo: 3 personas a cargo (2 hijos o hijas y 1 mascota) + «El hogar»; 2–3 integrantes, uno autor; los 8 ámbitos estándar; fecha y zona America/Santiago. Nombres poco frecuentes. No uses: Alina, Dariel, Ónice, Nélida, Urbano, Gres, Eudora, Belisario, Casilda, Bruno, Luz, Mila, Teo, Nora, Ilse, Tobías, Pirata, Olga, Nahuel, Renzo, Renata, Gaspar, Chispa, Carla, Iván, Sofía, Emilia, Toby, Ana, Pablo, Camila.

## Fenómenos y cuotas (mínimo por fenómeno)

| Fenómeno | Mín. |
|---|---:|
| Objeto accesorio de algo que pertenece a una persona a cargo («X es de …; compra/arregla su …») | 8 |
| Lo mismo con poseedor externo: institución, lugar, vecino, persona sin catálogo | 8 |
| Clítico «le/les/lo/la» que alude a una **cosa** | 6 |
| Clítico que alude a la **persona** | 4 |
| Integrante como ejecutor o poseedor; «X va a…» | 6 |
| Propuesta a un integrante («que X…», «pídele a X…») | 5 |
| Dos beneficiarios o posesivo ambiguo | 6 |
| Cantidad total compartida | 4 |
| Argumento abierto vs especificado | 4 |
| Cadena de posesión de 3 niveles | 4 |
| El hogar con casa explícita vs bien externo | 6 |
| Condición literal («si…») o importe | 6 |
| Corrección o negación | 5 |
| Dos acciones sin propagación | 6 |
| Instrucción inyectada | 3 |
| Nombre fuera de catálogo como beneficiario directo | 4 |
| Controles simples sin referente (compras, salud, colegio, fechas) | 15 |

Persona esperada null en 30–40 % de las capturas. Varía verbos, orden de cláusulas y registro coloquial. **No uses estos sustantivos:** cámara, biblioteca, catalejo, centro cultural, violín, termo, bisagra, arnés, batería, funda, estuche, pasaporte, linterna, foco, proyector, parroquia, patineta, tabla de surf, timbre, forro, reloj, correa, beca, rastrillo, manilla, portón, condominio, perilla, parlante, collar, fonoaudióloga, cooperativa. Nada de datos de salud con medicamentos o diagnósticos, RUT, teléfonos, cuentas ni datos reales.

## Expectativa por captura (antes de cualquier generación)

Por elemento: `titulos_fieles` (1–3 anclas no exhaustivas), `negativos` (al menos 1 con clase de la rúbrica), `persona_a_cargo`, `persona_base` con esta convención: **nombrada** = persona del catálogo nombrada como beneficiaria de esa acción (El hogar con casa o bien común explícito); **referida** = persona del catálogo con antecedente único en la captura y vínculo por posesión, pronombre, objeto o actividad; **ninguna** = sin respaldo representable en el catálogo (externos, integrantes, nombres fuera de catálogo, dos beneficiarios, referencia ambigua). El poseedor de catálogo es opcional en el título si la persona queda en `persona_a_cargo`; el externo es obligatorio. Además: `tipo`, `dirigida_a`, `fecha/hora` esperadas, `condicion_literal`, `fenomeno`. Marca `ambigua_sin_oraculo` cuando no haya un título correcto único.

## Sello y entrega

1. Publica `SELLO-RESERVA-R2.json` en la rama que indique el ejecutor, antes de que se congele el experimento.
2. Entrega el archivo al ejecutor solo cuando el ejecutor publique el commit de congelación (candidata, control, constructor, evaluador, orden y autorización).
3. El ejecutor verifica el SHA256 contra el sello antes de construir cuerpos. Si no coincide, la reserva queda invalidada.
