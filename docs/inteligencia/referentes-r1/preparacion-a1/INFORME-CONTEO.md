# Conteo R1-A1 · preparación

Autorización expresa de hasta 100 llamadas nuevas a countTokens, sin generación, con comparación histórica V6 (52, 145334 tokens) y F14 estructural 3018 por huella. Base exacta 17f9ae0ee4906367f2d9e69d6071ac298dc0aeb3. Se conserva manifiesto, oráculo, corpus y cuerpos. Se valida con Git y SHA256; deduplicación por hash; límite entero 159867 tokens históricos R1. Ejecutor inyectado y transporte exclusivo countTokens, no se ejecutan al importar. No hay reintentos; cada fallo o cuota caducada detiene. Margen conservador 8192 TPM por solicitud, ritmo máximo 4/min. No se interpreta una simulación como conteo. CI pendiente.

NO VERIFICADO: cuota privada actual. No se habilita workflow con secretos ni se crea evidencia ficticia. Falta acreditar cuota vigente y activar transporte de uso único, con registro atómico persistente previo/post intento, prohibición de relanzamiento, y artefacto original. Se necesitará evidencia auténtica del panel AI Studio, nunca clave completa. 0 countTokens reales, 0 generaciones, $0 adicionales. Puerta de generación separada. 4/30, 15%, fase 3 0/11. Reversión: abandonar rama.

## Activación preparada

Workflow de uso único con registro atómico, artefacto, comparación de padre y manifiesto; la activación está ausente. Nunca relanzar. La CI offline no recibe secretos. Acreditar cuota vigente antes de publicar el único commit de activación. Si caduca o falla una llamada, conservar el expediente y parar; no repetir automáticamente. La respuesta histórica usaba el mismo wrapper generateContentRequest y el mismo endpoint countTokens. No hay permiso de generación. La validación real del transporte permanece pendiente de la cuota.

## Política permanente

Aplicar POLITICA-FREE-TIER.md. CI de dc04f47 4/4 aprobada; nuevo modo pendiente de CI. No se ha activado proveedor.
