# Fase 3 · tarea 3.1 · etapa A entregada para S-4 · 10-dic-2026

**10-dic-2026 · 3.1 etapa B aplicada y verificada.** Avance rápido de ejecutor/fase3-3-1a-2026-12-10 desde 3060640 a 2d0c03f316b2539e695f27c962f20612587e8c0a, sin fusión. S-4 aprobada por DICTAMEN-S4-3-1-0010.md. Archivo enviado íntegro a apply_migration, sin modificar bytes: SHA-256 e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80. Nombre activar_plantillas, versión real **20261210140731** en yplhlooidqzqhrjbwrdp. Historial previo coincidió: 0001–0007 y 0009 (20261203200738), sin 0008 ni 0010.

Salidas B3: grupos_duplicados=0, indice_ausente=true, funcion_ausente=true. Se ejecutó el archivo antes exacto; el conector solo devolvió el último resultado y se recuperó el primer SELECT agregado por separado, sin seleccionar filas familiares. B4: {"success":true}. B5a: 0010_despues.sql íntegro, sin error. B5b: indice=true, definer=false, anon=false, authenticated=false, service_role=true. B5c: list_migrations confirma 20261210140731/activar_plantillas. B5d: seguridad antes/después idéntica en hallazgos: 16 INFO rls_enabled_no_policy y 1 WARN auth_leaked_password_protection; ninguno nuevo sobre activar_plantilla o el índice. Avisos previos informados, no corregidos: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy y https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection .

No se ejecutó 0010_prueba.sql en el proyecto real ni se leyeron datos familiares. No se usó DDL manual ni Gemini. HISTORIAL.md actualizado. Etapa C siguiente, sin otra autorización de aplicación. 3.1 no terminada y avance acreditado 23 %. No se integra en fase-3. Vuelta atrás: solo por orden del auditor, quitando función e índice según el comentario del archivo aprobado; no borra responsabilidades, propuestas ni actividad y elimina la prevención de duplicados.


**10-dic-2026 · S-4 aprobada por el auditor: 0010 lista para la etapa B.** Archivo `0010_activar_plantillas.sql`, SHA-256 `e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80`. El auditor reprodujo huellas, arnés, SQL con y sin 0008, concurrencia, atomicidad, permisos y vuelta atrás ([DICTAMEN-S4-3-1-0010.md](DICTAMEN-S4-3-1-0010.md)). Siguiente: el ejecutor aplica 0010 (etapa B) con la autorización ya registrada y luego hace la etapa C (acción del servidor y pantalla de plantillas). 3.1 sigue sin terminar; avance 23 % (6/30). Integrar en fase-3 sigue requiriendo la frase de la propietaria. Vuelta atrás: documental.

**10-dic-2026 · 3.1 etapa A preparada para revisión S-4; S-10 resuelta.** Base exacta f2ef20694f7f10211956f85afffa0f8f47894fd1 de claude/fase3-3-1-decision. Catálogo copiado byte a byte a contracts, SHA-256 5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd; 60 entradas y 41 obligatorias intactas. Contrato Zod y lógica pura de oferta/titular/activación, 15 pruebas nuevas. Arnés local inicial: 489/489 en 60 archivos; frontera JSON permitida sin cambiar reglas. Borrador 0010 e informes SQL preparados; el workflow SQL solo incorpora 0010 mediante los dos cambios autorizados. Pruebas locales en PostgreSQL 17 aislado con y sin 0008: aprobadas; dos sesiones concurrentes: una activación y una duplicada, una responsabilidad y una actividad. CI remota de implementación `79f5d08e2e2a8e5270c5b014caf6787de5542cf0` confirmada en verde: [arnés 48558471304](https://github.com/valdivix-coder/norka/actions/runs/48558471304) (489/489, 60 archivos), [SQL aislado 48558471851](https://github.com/valdivix-coder/norka/actions/runs/48558471851) (0010 aplicada y verificaciones aprobadas solo en PostgreSQL ficticio) y [recorrido 48558471264](https://github.com/valdivix-coder/norka/actions/runs/48558471264). Estado GitHub Vercel success para ese commit; no se modifica producción. Entrega S-4 completada en [CONSULTAS-AUDITOR.md](../inteligencia/CONSULTAS-AUDITOR.md); parada a la espera del dictamen del auditor sobre el hash exacto. Este registro posterior solo añade evidencia documental; SQL y catálogo conservan sus huellas.

Migraciones reales comprobadas solo con list_migrations: 0001–0007 y 0009 (20261203200738), sin 0008. No se ejecutó DDL ni se aplicó 0010 en Supabase. La autorización de la propietaria ya está registrada; etapa B espera aprobación escrita del auditor sobre el SHA-256 exacto e4b482095d41a1ea29f0a51c6d64d2c219fd703110c58d66bcca392e015a2e80. No se integra en fase-3 ni se inicia etapa C, 3.2 o Gemini. 3.1 no terminada: avance acreditado 23 % sin cambios. Vuelta atrás de etapa A: retirar archivos nuevos de código y borrador sin efecto en datos; conservar evidencia. Reversión SQL, si alguna vez se aplica tras revisión, está comentada al final del borrador.


**10-dic-2026 · Respuesta del auditor a S-10: resuelta.** Rige [DECISION-3-1-CATALOGO.md](DECISION-3-1-CATALOGO.md) con el catálogo [plantillas-3-1/catalogo-v1.json](plantillas-3-1/catalogo-v1.json) (60 plantillas; SHA-256 `5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd`). Lo que sigue en este documento queda como antecedente de la consulta. 3.1 sigue sin terminar.

**Estado: iniciada la verificación de fuentes; implementación detenida por S-10, no terminada.** Base fase-3 3d2cdfd. Fase 2 sigue aprobada. No cambia ningún porcentaje acreditado.

## Contratos y límites de etapa A

- Integrantes activos en la función pura: conjunto de IDs previamente acotado a una familia por el servidor; autor ausente se rechaza con FUERA_DE_FAMILIA. SQL vuelve a comprobar la pertenencia.
- prepararActivacion conserva recurrencias incompletas del catálogo y copia arrays para no mutar la fuente. Tipos, colegio y archivo se validan antes de ofrecer o preparar.
- La base recibe valores solo desde la futura acción autenticada (etapa C). Esta etapa no expone un RPC al navegador ni añade permisos a anon/authenticated. La validación de catálogo y tipo corresponde a esa futura acción.
- La idempotencia usa familia/persona/plantilla como identidad del UUID aprobado, no sobrescribe valores editados. Un UUID existente en otra familia se rechaza.
- SQL de 0010 cubre el rol service_role, índice único parcial, permisos/RLS, un integrante, tres modos, modo ausente, destinatario propio/ajeno/retirado/nulo, duplicado e idempotencia, UUID ocupado, cuenta/persona/ámbito ajenos, persona archivada, datos inválidos, reactivación con nuevo ID tras archivar y una actividad por alta.
- Prueba adicional local con dos sesiones concurrentes confirma el camino unique_violation: una activación y una duplicada, sin segunda actividad. Es evidencia local suplementaria; CI ejecuta las pruebas transaccionales versionadas.
- Antes de cualquier etapa B: auditor revisa el hash exacto; después 0010_antes en lectura real debe dar 0 grupos duplicados y ambos objetos ausentes. La etapa A no ejecuta esa consulta en el proyecto real.
- Se conserva debajo el inventario y gráfico anterior como antecedente del bloqueo S-10, ahora resuelto por DECISION-3-1-CATALOGO.md.


## Bloqueo comprobado

PROMPT-MAESTRO.md §5.3, líneas 209–226: exige al menos 60 plantillas y permite completar la lista. El encargo del auditor del 10-dic recibido en el chat, E3, dice: «Si el prompt maestro no entrega exactamente 60 plantillas o hay contradicción: S-10. NO inventes plantillas». La lista contiene 41 entradas explícitas en ocho ámbitos. Faltan 19. No se dividen artificialmente «arriendo o dividendo», «disfraces y actos» u otros títulos compuestos para inflar el recuento.

| Ámbito | Entradas explícitas | Títulos de la fuente |
|---|---:|---|
| Salud | 5 | hora médica, control sano, vacunas, dentista, comprar remedios |
| Colegio | 8 | matrícula, cuota de curso, reunión de apoderados, estudiar para pruebas, materiales, disfraces y actos, uniforme, revisar la agenda o comunicaciones |
| Crianza diaria | 6 | colaciones, mochilas, baño, acostar, traslados al colegio, traslados a actividades |
| Pagos y finanzas | 8 | luz, agua, gas, internet, arriendo o dividendo, gastos comunes, contribuciones, seguros |
| Trámites | 2 | permiso de circulación, revisión técnica |
| Hogar | 3 | aseo, basura, lavado de ropa |
| Compras | 2 | supermercado, feria |
| Mascotas | 7 | veterinario, vacunas, antiparasitario, alimento, baño, corte de uñas, paseo |

No se encontró otro catálogo de responsabilidades de 60 entradas en src/ o docs/. El catálogo de operaciones de IA es otro objeto y no se usa para rellenarlo. La fuente tampoco fija para cada entrada todos los minutos, recurrencias y tipos aplicables; deben definirse como sugerencias editables, sin prescripción médica ni asignaciones por género.

## Supabase, solo lectura

list_migrations del proyecto yplhlooidqzqhrjbwrdp consultado el 10-dic: último registro 20261203200738, laboratorio_evaluaciones, correspondiente al archivo 0009_laboratorio_evaluaciones.sql. 0008_resultados_interpretados.sql existe localmente, pero no aparece aplicada. El candidato de numeración es 0010, sin archivo creado ni aplicado todavía. No se consultaron filas de familias.

La propietaria autoriza aplicar la migración de 3.1 en este encargo. Esa autorización queda registrada para cuando exista un borrador concreto revisado; no se le pide nuevamente por un formalismo. La revisión del auditor del borrador sigue siendo requisito del plan (S-4). Hoy no hay catálogo completo ni esquema revisable y aplicar DDL sería prematuro. No se usaron credenciales en registros ni se modificó la base.

## Resolución mínima solicitada al auditor

1. Entregar una fuente aprobada con las 60 plantillas, o autorizar expresamente completar las 19 faltantes bajo §5.3, dejando sin efecto la restricción específica de E3 en ese punto.
2. Resolver cómo se fijan los campos sugeridos de minutos, recurrencia y tipos aplicables, conservando los cinco seguimientos explícitos.
3. Con esa definición, el ejecutor prepara catálogo, Zod, activación pura, pruebas y borrador 0010 con aislamiento, consultas antes/después y vuelta atrás. Después se entrega S-4 para revisar el borrador antes de aplicarlo.

No se solicita otro examen ni pruebas físicas. No se adelantaron 3.2 ni pantallas. No se cambiaron el catálogo oficial, prompts, validadores, solicitudes, contratos de IA, main o producción. La reversión de esta entrega es documental.

## Informe de avance

![Avance verificado](evidencia-3-1/avance-2026-12-10.png)

- Objetivo transversal: 6/30 hitos; 23 puntos de 100 (23 % ponderado). No es el porcentaje total de implementación de la app.
- Aplicación por fases: 0, 1 y 2 aprobadas; 3 abierta; 4 a 10 pendientes. No hay una ponderación validada para dar un porcentaje técnico único de toda la aplicación.
- Fase 3: 0/11 tareas cerradas (0 % de tareas cerradas), con 3.1 en verificación de fuentes.
- V6: 47/50 aciertos principales normalizados (94 %), cobertura 50/50 (100 %), 0 invenciones tras revisión humana. V6 activa; las candidatas no se adoptan por este resultado.
- Madurez transversal por niveles (cinco hitos cada uno): L1 1/5 (20 %), L2 5/5 (100 %), L3–L6 0/5 acreditados. Hay trabajo parcial que no se suma. Los niveles L1–L6 no son los niveles L-1–L-6 del laboratorio.

## Hitos y proyección de fase 3

Proyección condicional del plan vigente, no acreditación anticipada ni calendario prometido:

| Orden | Tareas | Resultado esperado | Avance transversal previsto |
|---|---|---|---:|
| 1 | 3.1 | Catálogo de 60, activación con titular y persistencia revisada | 27 % |
| 2 | 3.2, 3.3, 3.4 y 3.9 | Recurrencias, plazos/recordatorios, avance y búsqueda familiar | 31 % |
| 3 | 3.5, 3.6 y 3.7 | Hoy, Resolver y Familia | 35 % |
| 4 | 3.8 y 3.10 | Fichas de pago manual y contacto contextual | 39 % |
| 5 | 3.11 y aprobación | Semana simulada y puerta de fase 3 | 43 % |

Próxima acción: resolver S-10 y completar 3.1 parte A. Cerrar 3.1 requiere sus criterios, no solamente preparar código o ejecutar una migración. No se asigna fecha mientras falte la definición del catálogo y la revisión del esquema.
