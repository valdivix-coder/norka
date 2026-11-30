# Referentes R1 · corrección experimental preparada sin proveedor

29-nov-2026, Chile. Rama `ia-v784-referentes-r1`, base `a8a83bf43ddce28008aef41519cb8e5ccf6e52c3`. El propietario indicó «Avanza como consideres pertinentes» tras el diagnóstico detenido en AG01B. Se prepara una candidata y un experimento nuevos; no se levanta la parada ni se reutiliza el permiso generativo anterior.

## Resultado concreto

Se reformuló la instrucción de título para preservar acción, objeto y contexto necesario independientemente de que el beneficiario pueda resolverse. La regla pasa a leerse inmediatamente después de acciones y antes de persona a cargo. El resto de reglas y todos los ejemplos se conservan exactamente.

[Candidata literal no activa](CANDIDATA-R1.txt), [diff exacto](DIFF-R1.patch), [manifiesto](MANIFIESTO-R1.json). Base 9.681 caracteres; R1 **9.853**, +172 (+1,78%), dentro del máximo 9.864. SHA256 R1 `4071b4eb17dcbbcd23b0f14536405d18bc9d89e539ebf3fc0244861e63e9ff8c`. Longitud medida con la convención JavaScript del repositorio; no es medición de tokens. Ninguna regla específica para «catalejo», nombres o IDs de evaluación.

**Impacto generativo de R1: NO VERIFICADO.** No hay respuestas de Gemini a esta instrucción, ni mejora demostrada de precisión, beneficiarios, autonomía o latencia. Los tres resultados reales anteriores conservan sus mediciones, incluida la pérdida en AG01A/AG01B. No se reparan ni reetiquetan para presentar una mejora.

## Evidencia e hipótesis de diseño

Hechos: en AG01A y AG01B la estructural perdió el referente del objeto; sus campos de beneficiario fueron correctos. La instrucción anterior ya decía «TÍTULO autónomo (repite objeto elíptico)», pero estaba después de persona y tipo. La comprobación final también exigía autonomía. Por tanto, el defecto no se explica como ausencia total de una regla de título.

Hipótesis, pendiente de prueba: formular el título con acción/objeto/contexto antes de resolver identidad puede reducir una compresión excesiva centrada en quién recibe la acción. La advertencia «Persona null/baja no borra objeto ni contexto explícitos, incluso fuera de catálogo» distingue incertidumbre de identidad de información material conocida. Que el orden sea causalmente responsable es **NO VERIFICADO**; R1 cambia conjuntamente formulación y posición y no permite atribuir el eventual efecto a una sola de ellas.

La regla conserva fidelidad, infinitivo salvo notas, condiciones literales, montos, cantidades y prohibición de contenido ajeno. Ante antecedente ambiguo no autoriza elegir uno ni inventar. Las reglas de persona, roles, fechas, recurrencias, ámbitos, privacidad y confianza permanecen sin cambios. No se modifica el contrato JSON ni se pide una explicación libre al modelo.

## Contrastes y revisión previa

Se publicaron **24 capturas en 12 pares antes de editar R1**, commit `5861decc4e456ed91f3c3b00f523b3438e06beee`. Sello del corpus `8cd2b656d1ac0ac68b1524fc0d0ede0bc1f6b0d6f82d072062326a97fd048d45`. Familias: cámara/batería, instrumento/estuche, recipiente/repuesto, reparación de mochila, puerta doméstica/externa, mascota, pago de actividad, pasaporte/copia, proyecto escolar, condición/importe, ejecutor/beneficiario y cantidad/varios beneficiarios.

El banco incluye 48 títulos fieles propuestos y 48 mutaciones conocidas que pierden el referente o sustituyen el objeto. **Son controles normativos escritos por el autor**, no 96 respuestas generadas ni 96 aciertos de R1. Las pruebas comprueban su consistencia estructural y separación; no certifican que un evaluador automático pueda juzgar cualquier paráfrasis.

No se declara independencia externa ni ceguera: los contrastes se diseñaron conociendo la clase de error AG01. La exposición a la clase y a los textos impide tratarlos después como reserva ciega. Los campos etiquetados son título y rol de beneficiario; los demás campos del contrato no constituyen oráculos aprobados para un examen.

La revisión del mismo autor detectó una clasificación discutible de `persona_base` en RR05A. Se dejó el corpus sellado intacto y se registró antes de R1 un [ajuste versionado](REVISION-ETIQUETAS.json) a `nombrada`, coherente con la regla especial y ejemplos de El hogar. No es una modificación tras observar respuestas nuevas. Una revisión independiente de títulos, roles y resto del contrato sigue pendiente.

## Pruebas y cuerpos preparados

**597/597 comprobaciones offline**: 585 anteriores reproducidas y 12 nuevas; arnés 404/404, TypeScript y linter aprobados. No sumar ejecuciones repetidas como pruebas distintas. Evidencias [arnés](evidencias/arnes.txt), [suite R1](evidencias/pruebas-r1.txt) y [preparación](RESULTADOS-PREPARACION.json).

Las pruebas nuevas verifican sellos previos, cambio restringido a regla 3, límite de caracteres, ausencia de casos observados en prompt, 48 cuerpos focales, aislamiento de etiquetas, corpus/overlay, privacidad, replay de las tres respuestas reales, construcción determinista sin transporte, F14 separado y comparabilidad de 52 controles históricos V6. Las comprobaciones de caracteres, cuerpos y oráculos no prueban que Gemini obedezca la nueva regla.

Se construyeron 48 cuerpos focales (24 × estructural/R1), dos de F14 conocido y 52 cuerpos R1 sobre el conjunto histórico para medir costo frente a V6. Solo cambia `systemInstruction`; contexto, calendario, esquema, temperatura 0 y máximo de salida 1024 se mantienen. Los cuerpos contienen únicamente contexto permitido y captura: no títulos esperados, IDs o etiquetas. F14 se conserva separado del denominador nuevo. [Manifiesto de hashes y orden propuesto](MANIFIESTO-CUERPOS.json).

Hay **100 cuerpos únicos que requieren conteo nuevo** para el paquete completo: 48 focales + 52 históricos R1. El F14 R1 del diagnóstico está incluido en esos 52 y no se cuenta dos veces. El F14 del control estructural coincide exactamente con el archivado de 3.018 tokens; su reutilización requiere aceptar comparabilidad histórica. Los 52 controles históricos V6, 145.334 tokens en total, se verificaron por huellas mediante transporte local inyectado, sin salir a red.

## Siguiente experimento propuesto, todavía sin ejecución

1. Revisión independiente de etiquetas y definición explícita del alcance: diagnóstico focal de títulos/roles, no aceptación general. Completar o adjudicar los restantes campos antes de usarlos como verdad de evaluación. Conservar originales y versionar cualquier cambio previo.
2. Autorizar específicamente hasta 100 countTokens sintéticos únicos y reutilización histórica indicada. Medir entrada total de los mismos 52 casos frente a V6; mantener el tope +10%. Si no se acepta comparabilidad histórica, pedir una medición contemporánea con su presupuesto propio; no realizarla implícitamente.
3. Congelar payloads, mediciones, oráculos revisados y protocolo. El manifiesto propone 24 capturas nuevas pareadas más F14 conocido: **50 posiciones generativas**, control primero en la mitad de las nuevas y R1 primero en la otra; F14 R1 primero al final. No mezclar con las 47 posiciones residuales del diagnóstico anterior.
4. Requerir autorización generativa expresa, cuota Free Tier reciente del mismo proyecto/modelo y presupuesto adicional cero. Propuesta de techo 50 peticiones sin reintentos o, solo si se aprueba, 100 intentos con un único reintento 503/timeout por posición. No heredar aquella autorización de 100 intentos a esta candidata.
5. Conservar primera respuesta, metadatos, intentos fallidos, errores de título y comparación histórica/complementaria por separado. Las paradas vigentes se mantienen: otra paráfrasis no adjudicada requiere revisión; errores de beneficiario/rol, invención, privacidad, fecha/monto/condición, cobertura, huellas o medición conservan sus protecciones. No implementar una excepción general para seguir tras errores de calidad sin una decisión específica sobre ese protocolo.
6. Publicar precisión con denominadores, condiciones, importes, identidad y cobertura; F14 aparte y pares incompletos explícitos. No certificar generalización con estos contrastes no ciegos, no promover automáticamente ni usar este experimento para declarar fase 2 aprobada o fase 3 iniciada. Comparar contra V6 en generación/latencia y la reserva ciega siguen siendo etapas propias.

No hay workflow de proveedor nuevo, manifiesto de activación, integración desde `src`, generación o conteo en esta rama. El único workflow incorporado comprueba preparación offline y guarda cuerpos como artefacto sin enviarlos a Gemini. Disponibilidad/cuota futura y costo/latencia de R1: **NO VERIFICADO** hasta su comprobación específica.

## Estado, límites y vuelta atrás

La preparación R1 queda entregada, sin aprobación semántica de la candidata. Plan transversal **4/30 hitos, 15% ponderado; meta 35% pendiente; fase 3 0/11**. Un prompt editado, un corpus nuevo o más pruebas no completan por sí solos resistencia, examen, ciego, piloto o puerta de fase 2.

Permanecen congelados los prompts, corpus, evaluadores, respuestas y workflows previos. No se modifica main, fase-2, Supabase, Vercel, contratos, interfaz, facturación ni datos familiares. D-56/D-57 no se implementan. Vuelta atrás: abandonar esta rama o revertir solo sus nuevas herramientas y notas, conservando la evidencia anterior.
