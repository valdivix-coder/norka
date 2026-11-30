# Revisión requerida antes de evaluar Referentes R1

Paquete no activo, sin Gemini/countTokens. Rama `ia-v784-referentes-r1`. El corpus se publicó antes de editar candidata en `5861decc4e456ed91f3c3b00f523b3438e06beee`; el mismo autor diseñó corpus y prompt conociendo la clase AG01. No es reserva ciega ni revisión independiente ya realizada.

## Encargo para revisión en otra sesión

Revisa `CONTRASTES.json`, `SELLO-CONTRASTES.json` y `REVISION-ETIQUETAS.json` antes de inspeccionar cualquier futura respuesta de proveedor. Hay 24 capturas, 48 títulos fieles propuestos, 48 mutaciones y roles focales. No hay nuevas respuestas R1. Clasifica cada título como fiel, pérdida de información, cambio de objeto o ambigüedad que requiere aclaración; justifica con fragmentos de la captura. No exijas una formulación literal única si una paráfrasis preserva acción, objeto, vínculo, cantidad y condición.

Comprueba especialmente: hogar explícito frente a propiedad externa; compra de un accesorio frente a compra de su objeto de uso; institución fuera de catálogo que debe permanecer en título sin asignarla como persona; ejecutor distinto de beneficiario; varios beneficiarios sin eliminar sus referentes; condición, importe y cantidad literales. Revisa RR05A y su overlay sin borrar el sello original.

Los campos restantes del contrato no están adjudicados. Propón etiquetas completas o documenta explícitamente el alcance limitado antes de generar. No rellenes confianza, ámbito, tiempos o destinatario por un molde técnico para hacerlo pasar como verdad. Identifica desacuerdos y versiona una propuesta antes de recibir respuestas; no cambies la fuente congelada. Declara si viste la candidata o los errores originales.

Después revisa `CANDIDATA-R1.txt`, `DIFF-R1.patch` e `INFORME.md`: determina si la reformulación conserva las reglas vigentes, si distinguir identidad de contexto puede aumentar otra inferencia indebida y si el nuevo orden necesita una ablación independiente. No afirmes que el modelo mejoró a partir del texto del prompt.

No ejecutes proveedor, no cambies pruebas oficiales, no actives producto, no fusiones ni modifiques contratos. D-56/D-57 permanecen fuera del alcance. Entrega revisión escrita y decisiones pendientes; no reutilices la autorización del diagnóstico detenido.

## Reproducción offline

Primero `python3 evals/auditoria-v784-generativa/reproducir.py`, y después las configuraciones Vitest previas del workflow `.github/workflows/referentes-r1-offline.yml`, terminando con `npx vitest run --config evals/vitest.referentes-r1.mts`. Usa las dependencias existentes del lockfile. El paquete completo verifica 597 comprobaciones, sin inferencia.

Los cuerpos se generan en `/tmp/referentes-r1/`, con hashes publicados en `MANIFIESTO-CUERPOS.json`. No enviar esos archivos como lote ni sus etiquetas al modelo: en una evaluación futura se enviaría únicamente cada cuerpo exacto, bajo aprobación nueva y cuota acreditada.
