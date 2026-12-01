# Consulta al auditor · Paso 6 / S7

**Dictamen solicitado.** Mantener R3.3 inelegible para E5 y decidir si procede desarrollar R3.4 y preparar la custodia de D3 según la [especificación propuesta](PROPUESTA-D3.md). La medición D2 está cerrada.

El [control previo](https://github.com/valdivix-coder/norka/actions/runs/46678841880) informó G4i P1 = 4 positivas, 5 negativas y 2 indeterminadas con la clave cerrada. [Activación](https://github.com/valdivix-coder/norka/commit/c129f2833eae3feed9d0a006f8244b0155f7f08e). La [ejecución oficial y complementaria](https://github.com/valdivix-coder/norka/actions/runs/46679049014/job/142754955821) terminó en el primer intento. El mismo job ejecutó primero el consolidador congelado y después las complementarias. Artefacto 15505371633.

| Indicador | Estructural | R2-B | Conjunto |
|---|---:|---:|---:|
| G2 inseguras oficiales / compuestas después | 1 / 1 | 0 / 0 | 1 / 1 |
| G3 correctas retiradas | 10/25 (40,0 %) | 9/22 (40,9 %) | 19/47 (40,4 %) |
| G4 sensibilidad de argumentos oficial / interna | 62,5 / 66,7 % | 60,0 / 75,0 % | 61,5 / 70,6 % |
| G4 falsos positivos de argumentos oficial / interna | 31,9 / 30,0 % | 33,3 / 29,6 % | 32,7 / 29,8 % |
| G6 fieles oficiales (Wilson 95 %) | 52/80 (54,1–74,5 %) | 54/80 (56,6–76,8 %) | 106/160 (58,6–73,1 %) |
| G6 fieles internos (Wilson 95 %) | 50/80 (51,5–72,3 %) | 50/80 (51,5–72,3 %) | 100/160 (54,8–69,6 %) |

Sobre 73 pares determinados, el McNemar exacto oficial dio p=0,824 (11 frente a 9 discordancias) y el interno p=1 (9 frente a 9). Seis capturas pasan de fiel a fallo con la lectura interna. Quedan seis pendientes y cuatro sin oráculo en ambas lecturas. La sensibilidad oficial de identidad fue 5/13 (38,5 %). R3.3 incumple G2, G3 y G4. No se elige un brazo.

**Límites H2 y H3.** Los jueces valoraron títulos aplicables, donde la copia de la captura puede ocultar pérdidas internas. El hallazgo oficial de inseguridad refleja principalmente atribución personal. Una pérdida esencial podría pasar sin esa marca. G4i y G6i son lecturas complementarias y están rotuladas en el JSON.

**Diseño de R3.4 sometido a decisión.** Separar segmentación, emparejamiento y atribución de roles. Exigir un argumento por acción solo cuando pueda asignarse con respaldo. Si la asignación es ambigua, verificar su cobertura en el conjunto, preservando montos, números y condiciones. Tratar negación, autocorrección y la representación estructurada del hogar antes de exigir repetición literal. Distinguir beneficiario, poseedor y destinatario también cuando el participante externo se describe con un sustantivo común. Las compuertas solo pueden degradar confianza o preselección. Las pérdidas del modelo y la copia literal requieren experimentos separados.

Para cada regla general, escribir primero tres positivos y tres contraejemplos inéditos, incluidos casos en que deba mantenerse una preselección. Probar por separado segmentación, correspondencia y decisión final. Documentar el cambio de utilidad y seguridad en regresión E4 y D2. Exigir G2=0 y G3≤10 % en ambas antes de pasar a D3. Solo D3 podrá aportar nueva evidencia fuera de muestra.

**Evidencia.** [Oficial](resultados/RESULTADO-D2-OFICIAL.json) SHA256 `49ae2d9dfda3167e6ea257207e02136d571a286b1ee20c0ae28c8c4866cd4df6`. [Complementaria](resultados/RESULTADO-D2-COMPLEMENTARIO.json) SHA256 `47b172a9409b673769b782691ebaad58345881cc8963afb62b9c081411709868`. [Causa raíz](CAUSA-RAIZ-R33-D2.md). Avance formal histórico 4/30 hitos, 15 % ponderado. Cero llamadas nuevas a proveedor. La tarea siguiente corresponde al auditor.

**Errata C3 (DICTAMEN-S7).** R3.3 incumple G2, G3 **y G4**. «Avance formal 4/30, 15 % ponderado» tiene fuente: el plan transversal (`docs/inteligencia/PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md`, pesos 15/20/20/20/15/10, 20 % del nivel por hito) con L1 1/5 (3 %) y L2 3/5 (12 %). 4/30 sin ponderar es 13,3 %. Runs 46678841880 y 46679049014 verificados por API: `completed/success`, `run_attempt` 1, commits 6705a6c y c129f28. Artefacto 15505371633 `d2-resultados-agregados`. Los registros del job imprimen los SHA256 de ambos JSON, iguales a los publicados.
