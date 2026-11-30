# Conteo R1-A1 · preparación

Autorización expresa de hasta 100 llamadas nuevas a countTokens, sin generación, con comparación histórica V6 (52, 145334 tokens) y F14 estructural 3018 por huella. Base exacta 17f9ae0ee4906367f2d9e69d6071ac298dc0aeb3. Se conserva manifiesto, oráculo, corpus y cuerpos. Se valida con Git y SHA256; deduplicación por hash; límite entero 159867 tokens históricos R1. Ejecutor inyectado y transporte exclusivo countTokens, no se ejecutan al importar. No hay reintentos; cada fallo o cuota caducada detiene. Margen conservador 8192 TPM por solicitud, ritmo máximo 4/min. No se interpreta una simulación como conteo. CI pendiente.

NO VERIFICADO: cuota privada actual. No se habilita workflow con secretos ni se crea evidencia ficticia. Falta acreditar cuota vigente y activar transporte de uso único, con registro atómico persistente previo/post intento, prohibición de relanzamiento, y artefacto original. Se necesitará evidencia auténtica del panel AI Studio, nunca clave completa. 0 countTokens reales, 0 generaciones, $0 adicionales. Puerta de generación separada. 4/30, 15%, fase 3 0/11. Reversión: abandonar rama.

## Activación preparada

Workflow de uso único con registro atómico, artefacto, comparación de padre y manifiesto; la activación está ausente. Nunca relanzar. La CI offline no recibe secretos. Acreditar cuota vigente antes de publicar el único commit de activación. Si caduca o falla una llamada, conservar el expediente y parar; no repetir automáticamente. La respuesta histórica usaba el mismo wrapper generateContentRequest y el mismo endpoint countTokens. No hay permiso de generación. La validación real del transporte permanece pendiente de la cuota.

## Política permanente

Aplicar POLITICA-FREE-TIER.md. CI de dc04f47 4/4 aprobada; nuevo modo pendiente de CI. No se ha activado proveedor.

## Resultado

# Resultado real del conteo R1-A1

**APROBADA puerta de entrada +10%; no constituye aprobación generativa.**

- Run 46441310613, job 141926787218, activación 7b9454d85da9ea6d86f588f7b39dc343a1925d84, intento único.
- 100/100 HTTP 200, 100 cuerpos únicos, cero reintentos, cero generaciones, sin parada. 304903 tokens contabilizados (no generados), mediana de latencia de countTokens 113 ms (no latencia de generación).
- Comparación histórica de 52 entradas: V6 145334, R1 159175, +9,523580167%, máximo 159867 y margen 692.
- 24 pares focales: estructural 72372, R1 73356, diferencia 984 (+1,3596%); 41 por par. F14 estructural 3018 reutilizado por huella, R1 3059. Los 25 pares suman 75390 vs 76415; máximo observado en el conjunto de conteo 3073.
- Archivo original `originales/15389671758.zip`, SHA-256 fbdc9cda3bc45356247b1d0c4a25bc44cbd9d7707ae9c83a96fbb9f962a61ca2; resultado.json e8d517d85ef1bbd1fecd42c5d394e7800b83b498aa2b1baadee316d1da03544e. ZIP verificado localmente y mediante recuperación de solo lectura. `RESULTADOS-CONTEO-REAL.json` contiene transcripción en orden del manifiesto, no sustituye respuestas originales. [Run](https://github.com/valdivix-coder/norka/actions/runs/46441310613).
- 621 comprobaciones acumuladas (611+10); política permanente Free Tier; sin cambio de facturación, sin generación. No se mide precisión ni latencia generativa. No se acredita nuevo hito formal. D56/D57 pendientes, 4/30, 15%, F3 0/11.
- No volver a ejecutar conteos; conservar evidencia, preparar transporte generativo y solicitar autorización específica antes de la generación real.
