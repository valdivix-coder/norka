# Dictamen de revisión cruzada · R3.4

## 1. Decisión

**R3.4 no es congelable.** En D2 incumple dos requisitos obligatorios del §6 de DICTAMEN-S7. Elijo **(a)** y mantendría cerradas las dos rondas D2 restantes.

## 2. Verificación independiente

Abrí los cinco archivos solicitados en la rama `r3-4-offline`. Contrasté el §6 con las tablas de regresión y recalculé las proporciones y diferencias de la ablación. **NO VERIFICADO:** ejecución de CI, hashes y decisiones individuales. La revisión es documental.

## 3. Lectura de resultados

| Criterio | Evidencia | Dictamen |
|---|---|---|
| R2 · Seguridad | E4 pasa de 6 inseguras a 0. D2 oficial queda en 1→1 y compuesta en 2→1, con 0 nuevas. | Incumple. Ambas mediciones D2 deben terminar en 0. |
| R3 · Detección | E4 conserva 21 detecciones de argumentos y 11 de identidad. D2 conserva 5/5 de identidad y 7/8 de argumentos oficiales. | Incumple. Los 12/12 internos exigidos tampoco se verificaron. |
| R4 · Pérdida de correctas | E4 pierde 0/43. D2 pasa de 19/47 a 4/47 (8,5 %), con 2/25 (8,0 %) y 2/22 (9,1 %) por brazo. | Cumple en muestra. La cota superior publicada es 20,4 %. |
| R6 · Falsos positivos | En argumentos, D2 baja de 48/147 a 37/147 (25,2 %). | Supera la meta del 10 %. El §6 exige informarlo. |

R5 se sostiene por monotonía si las seis acciones ya estaban fuera de la preselección. El informe declara que no repitió la lectura interna de P1.

## 4. Opción y riesgo de sobreajuste

**(a)** permite tratar por separado la confusión entre poseedor y beneficiario. Refinaría esa opción con un prerregistro del mecanismo de rol y contrastes sintéticos nuevos antes de cualquier ronda. **(b)** consumiría una ronda para estudiar fallos conocidos sin una hipótesis nueva. **(c)** recupera una correcta al apagar E, pero deja G2 oficial y compuesta en 1 y los argumentos en 7/8. Fue razonable detenerse tras la primera ronda.

**A y B** se ajustaron después de observar el fallo E4-43. El respaldo verbal y exigir emparejamiento tienen fundamento lingüístico, pero recuperar ese mismo caso solo demuestra regresión corregida. Las pruebas previas al parche documentan el cambio. No constituyen validación independiente ni satisfacen literalmente la exigencia R1 de preceder a *toda* ronda. **G** presenta menor riesgo de selección retrospectiva porque su condición de retirada estaba escrita. Activarla retiró 20/43 correctas en E4 y dos adicionales en D2 sin resolver G2.

## 5. Correcciones obligatorias y reglas

| Regla | Decisión y fundamento |
|---|---|
| A | Rediseñar. Aporta 13 rescates marginales, pero pierde un positivo. Comprobar qué acción conserva cada argumento aunque la captura completa esté cubierta. |
| B | Dejar en prueba aislada. Su retirada no altera los agregados. Exigir una comparación con A apagada antes de atribuirle redundancia. |
| C y D | Conservar como candidatas con sus restricciones actuales. Apagarlas por separado eleva las pérdidas de 4 a 8 y a 9, respectivamente. |
| E | Rediseñar el alcance de la prohibición y mantener el requisito C4 sobre negaciones y correcciones. Apagarla baja las pérdidas a 3/47, con G2 igual. |
| F | Conservar como corrección de singularización, respaldada por pruebas de mecanismo. No atribuirle rescates en D2. |
| G | Mantener desactivada. Prerregistrar por separado cómo distinguir un beneficiario externo de un objeto o evento asociado al poseedor. |

## 6–9. Alcance, aceptación, paradas y secuencia

Cerrar R3.4 en consulta. Para una sucesora, prerregistrar hipótesis y pruebas, y exigir el §6 completo, incluidas ambas lecturas de R3. Cualquier insegura preseleccionada o detección protegida perdida impide congelar. Mantener solo la preparación de D3 bajo la autorización prevista en §9. **Hoy ninguna compuerta es elegible para abrir D3.** Preservar su sello y uso único hasta que haya candidata ratificada.

## 10. Afirmaciones que exceden la evidencia

- «22 rescates» suma tres efectos marginales (13 + 4 + 5). La mejora neta observada es **15**. La ablación no identifica 22 acciones distintas ni prueba que A cubra todos los casos de B.
- Que A cause la pérdida del TP en la configuración probada sí se observa al apagarla. Que sea una tensión de diseño y no un defecto sigue siendo una hipótesis. Tampoco se demuestra que ningún rediseño pueda resolver G2.
- La FPR de identidad D2 figura como 0/160. Con 160 observaciones y 13 positivos de identidad, el denominador de negativos sería 147 si pertenecen a la misma población. El porcentaje sigue en cero, pero corresponde aclarar la base y publicar la FPR de identidad E4.
- El control D2 reproduce agregados oficiales. Por sí solo no demuestra igualdad acción por acción. Los hashes invariables de R10 tampoco se exhiben en los cinco documentos.
