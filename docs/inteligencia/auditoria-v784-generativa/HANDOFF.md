# Handoff · auditoría generativa V7.8.4

## Punto exacto de continuación

Rama `auditoria-v784-generativa-independiente`, descendiente de `c1e428168b51bd7e3363d452fa80f08057075a6d`. No hay merge. Candidata congelada en `1d2b1de`; corpus/etiquetas en `81c9098`; fixtures en `486f8c6`. Consultar `CI-Y-PUBLICACION.md` para el commit publicado y estado remoto. El hash de candidata es `6276100b88a569c1ed743dc35d03b5301220c37c658efd61ff144d73e4c64732`.

Entregables: INFORME, REVISION-BRUTA, MANIFIESTO, CONTRASTES-INDEPENDIENTES, ETIQUETAS-CONTRASTES, CANDIDATA-PROMPT, ALTERNATIVA-MINIMA, DIFF-PROMPT, RESULTADOS-OFFLINE, DECISIONES-PROPUESTAS, PLAN-DIAGNOSTICO y PROMPT-EJECUTOR. `evidencias/` preserva nueve ZIP originales, registros y cuerpos no ejecutados. Estado actualizado en AHORA, IMPLEMENTATION_STATUS y FASE-2, conservando sus entradas históricas.

## Qué quedó comprobado

553/553 pruebas locales; no duplicar la primera ejecución. Incluye 404 del arnés, 111 de suites históricas y 38 nuevas. 64 contrastes/32 pares (30 mínimos conservadores), 36 positivos, 12 referidos, 27 negativos/ambiguos, 40 resistencia, 1 local. 24 nuevos preseleccionados y F14 separado. Constructor idéntico a 52 cuerpos históricos; cuerpos candidatos cambian solo systemInstruction. 8 controles válidos y 16 mutaciones, todos con resultado esperado; no son generaciones.

B compacta: 7/14 estrictas brutas → 14/14 por corrección focal local; F14 sigue inventado bruto. F11 sigue sin condición bruta. Histórico: 170/187 y 255/272 acciones sin regresión según métricas existentes; 62 alertas nominales sin adjudicación completa. Nueva candidata: precisión/tokens/latencia **NO VERIFICADO**. Ciego independiente ≥50 pendiente. Plan transversal 4/30, 15% ponderado; fase 3 0/11.

## Reproducción segura

Desde la raíz, con Node 24, Python 3 y dependencias del lockfile instaladas:

```sh
python3 evals/auditoria-v784-generativa/reproducir.py
```

Solo extrae originales verificados a rutas `/tmp` de las suites y corre pruebas locales. Resultados en `/tmp/auditoria-v784-generativa`. No ejecutar `npm run eval`, runners generativos, workflows manuales de proveedor ni countTokens. No hacen falta secretos. El script no instala dependencias ni usa red; si faltan, instalar el lockfile sin modificarlo antes de repetir.

## Próximo trabajo permitido y pendiente

El propietario debe decidir D-52–57; no están aprobadas por el informe. La siguiente etapa aconsejada es revisión independiente de etiquetas y evidencia. Conteo y generación necesitan autorizaciones nuevas, acotadas y separadas. La candidata continúa solo como texto documental; no activar, importar desde src, fusionar, desplegar, acceder a Supabase/Vercel, modificar corpus/contrato oficial ni usar datos reales.

No usar null universal como éxito: penalizar pérdida de beneficiarios explícitos/referidos. No modificar prompt tras ver diagnóstico sin una nueva versión y nueva reserva. Conservar primera respuesta, intentos fallidos y alertas del control; no saltar F14 ni interpretar un replay como aprendizaje generativo.

## Reversión

No existe cambio de ejecución de producto que revertir. Para descartar esta propuesta, cerrar o abandonar la rama; conservar el historial y sus pruebas. Si hubiera que retirar el paquete, revertir únicamente los commits de auditoría en una nueva revisión; no borrar corpus, versiones históricas ni datos. No hacer reset/force push a main o fase-2. La candidata focal V7.8.4 y el selector anterior permanecen intactos.
