# Consulta al auditor antes de activar la consolidación D2

El contraste ciego archivado en [resultados/CONTRASTE-CIEGO.json](resultados/CONTRASTE-CIEGO.json) coincide byte por byte con el JSON del job 142714308713, run 46667763763. SHA256: `3adb18b9d6233584ad355813eb97d88c6c1d3bedc7f98b2bb279cf653208f1c2`. No se repitió el paso 2. La revisión del árbol y del historial de runs de auditoria-d2 no identificó una consolidación oficial anterior. No se ha creado la activación. El paso 3 conserva su única ejecución.

## Decisión requerida antes de abrir la clave

El paso 4 pide G4 interna y G6 interna por brazo. El script complementarias_d2.py entrega la etiqueta de título y la referencia de pérdida de argumento **por acción** P1, junto con preselección, validez y accionabilidad. No devuelve G4/G6 por captura. medirD2 calcula el juicio focal y la referencia compuesta local/global por captura. El caso ciego con dos acciones tiene una «no_accionable» (pérdida de argumento indeterminada) y otra «fiel» (pérdida negativa). Además hay dos acciones «cambia_accion» cuyo título es no_fiel y cuya pérdida de argumento es indeterminada. Por eso no basta contar los seis títulos no_fiel como seis pérdidas de argumento.

Solicito fijar estas dos reglas mientras el reparto por brazo sigue ciego:

1. **G4 interna.** Propuesta: en registros P1, una referencia conjunta por captura: positiva si alguna acción es positiva, negativa si todas son negativas e indeterminada en los demás casos. Comparar con detección local O global. El script no atribuye alcance local/global al error interno: informar la referencia interna conjunta y conservar los desgloses oficiales rotulados, salvo que se prescriba una proyección por alcance. Fuera de P1 conservar la referencia oficial.
2. **G6 interna.** Propuesta: sustituir solo la etiqueta de título en P1 por la referencia interna fiel/no_fiel, mantener los demás componentes de la regla focal congelada y dejar «no_accionable» como título indeterminado, contando la pérdida funcional por separado. Confirmar esa convención o indicar si «no_accionable» debe constituir fallo focal. Conservar sin_oraculo y los disensos conforme a la regla oficial. Aplicar Wilson y McNemar exacto a los agregados y pares resultantes, sin elegir brazo.

La Adenda 03 ubica las complementarias en el mismo job después de la única llamada oficial. El handoff v2 pide consultar los criterios no escritos. Se mantiene el cegamiento hasta fijar estas reglas. H2 (capa juzgada) y H3 (definición de inseguridad) siguen vigentes. Sin proveedor, reserva R2, cambios de votos o cambios al consolidador.

Siguiente tarea del auditor: ratificar o corregir las dos reglas y devolver el dictamen para ejecutar los pasos 3–5 en la secuencia autorizada.
