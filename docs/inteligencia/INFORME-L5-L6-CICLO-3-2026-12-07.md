# Tercer ciclo técnico L5/L6 · 7-dic-2026

Base d9ddcfb15b242891c0f6d3e1daf44772630869a5, PR #10 abierto y fusionable, CI 47854377773 y 47854377747 aprobadas. Sin fusión, Gemini, examen oficial, migración ni datos familiares. Proyecto remoto sin ramas aisladas: no se realizaron escrituras ni se creó infraestructura allí.

## L5
- Contrato opcional de intentos/confirmaciones, captura y agregación: 6482a3657a74de72b576451ec9ef9418a3556154, ee91f30bfcceda32412e4f8ebaa14a5b7a107da3, d35f033f182fc298a70c10a235ddd4c183b04e08. Panel 4e85b44a7911a30088033ae0f28994934f59f5c1 reutiliza el mismo dl/clases, no cambia marca.
- Intentos registrados en evaluación guardada, no tasa de abandono ni totalidad de reintentos posteriores al primer guardado (por ejemplo, respuesta perdida). Confirmaciones individuales no equivalen a confirmación de lote en un toque. Históricos sin dato desconocidos. Arnés 47859861888 aprobado.
- Persistencia: PostgreSQL 17.6 y PostgREST v12.2.3 en contenedores de CI, sin secretos; esquema mínimo sintético, rol QA local, no equivalente a RLS del proyecto alojado. Workflow ea3f070ef59923193f5263c1f2328e7603c620ac, run 47859976097 aprobado. Comprueba concurrentes, una fila, primera latencia, filtros de cuenta/familia y preservación del contenido tras reintento. No se prueba proyecto Supabase remoto.
- Navegador: corte y retorno de red con pantalla montada, recarga online del panel y tamaño de fuente 200%, commit 3d49dfaf8b928de4fbdc8c1e1d1fbdef4981c86f, ejecución pendiente al redactar. Voz sigue simulada; no afirma persistencia offline durante recarga ni lector de pantalla/Safari físico. Guía de aplicación de marca consultada, PDF completo no revalidado; no se cambió diseño visual.
- L5 parcial: falta distinguir abandonos y reintentos tras recibo perdido, medición real de un toque y tiempos E2E; nivel 4/5 no acreditado.

## L6
Protocolo de custodia, referencias independientes y adjudicación ciega, commit ace79046608a33e1e032ae79b80377f47f61ba57. No se generó una reserva ciega en el mismo contexto del ejecutor. No se adoptó ni cambió C01. Sin nueva medición de precisión global.

## Puertas
4/30 y 15% ponderado histórico. 2.4 sigue parcial (recarga offline y accesibilidad física integral pendientes). Fase 3 0/11. Próximo: CI final, prueba de recarga sin red y reconciliación, prueba móvil física, definición y comprobación de denominador de abandono/un toque, custodia independiente L6. Reversión: revertir commits del ciclo; métricas opcionales, sin cambios de esquema.
