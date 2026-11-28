# Decisiones recomendadas para V7.8.3 · 28-nov-2026

Son recomendaciones de la auditoría independiente V7.8.2. **Están pendientes de aprobación escrita de la propietaria.** A diferencia de D-40 a D-43, no fueron delegadas.

Todas cumplen lo siguiente:

- son reversibles;
- no tocan el contrato §6.2, la base de datos, el proveedor, el presupuesto ni las fases;
- no modifican V7.8.2 ni versiones anteriores;
- no cambian etiquetas ni puertas.

**Siguen vigentes:**

- D-19, D-21 y D-34;
- D-40, salvo lo que precisa D-48;
- D-41: no agregar texto al prompt;
- D-42: preselección por acción;
- D-43: condición por cláusula.

## D-44 · Rol antes que mención

**Decisión.** Una persona a cargo solo se considera **anclada** para mantener la confianza alta o preseleccionar si cumple dos condiciones:

1. Aparece en la **cláusula de su propia acción**.
2. Aparece en **posición de beneficiaria**:
   - «para (el/la) X»;
   - «a (el/la) X» tras el verbo;
   - clítico + «a X»;
   - «de X» como poseedora del objeto;
   - sujeto de una acción de rutina personal.

**Casos que no anclan:**

- **Nombre usado como referencia:** por ejemplo «el cumpleaños de X» cuando el clítico apunta a otra persona. Ancla de forma débil: no se preselecciona.
- **Homónimo de un sustantivo común** (Canela, Flor, Chispa, Luna…). Solo cuenta con artículo personal («la Canela»), con mayúscula inicial en el original o tras «a/para».
- **Apodo o artículo incompatible con el nombre del catálogo** («la Jose» cuando existe «María José»). Es ambiguo.

**Razón.** El defecto P1-01 no es de léxico: el código confunde «el nombre aparece en el texto» con «es la beneficiaria». La corrección es por clase y no depende de los casos vistos.

**Límite.** No infiere el género a partir de un nombre. Ante la duda, la acción no se preselecciona; no se cambia la beneficiaria.

## D-45 · Segmentador único de cláusulas

**Decisión.** Una sola función pura entrega tramos de la captura con su papel:

- acción;
- negación y su alcance;
- condición y su alcance;
- tiempo;
- referencia.

Las cabezas de cláusula se detectan **por morfología**, no por listas cerradas de verbos:

- infinitivo o imperativo, con clíticos;
- perífrasis («hay que», «tengo que», «falta»).

Se cortan por «;», «.», «!», «?», «pero», «sino», y por una coma o «y» seguidas de una nueva cabeza verbal.

La negación pospuesta («…, a X no») se asocia a la cláusula anterior.

La consumen el validador, la preselección, las guardias y las métricas.

**Razón.** Hoy el mismo error de corte se propaga a cinco capas (P2-01, P1-04).

## D-46 · Leer «sí» antes de normalizar

**Decisión.** Antes de quitar tildes:

- «sí» con tilde no es condición;
- tampoco lo son «si po», «sí po», «si,» o «sí,» al inicio, ni «sí + verbo».

Se mantiene la exclusión de «si o si» y de las interrogativas indirectas.

**Razón.** P2-02. Hoy las tildes se borran antes de decidir.

## D-47 · Guardias proporcionadas

**Decisión.** Las guardias de condición, negación y hecho realizado bloquean de forma dura **solo** en estos casos:

- una confirmación preseleccionada;
- una confirmación de un toque sin edición.

Si una persona editó la acción en la revisión, la guardia se convierte en **aviso**:

- se registra el motivo de la guardia y el hecho de que una persona la revisó;
- la acción se puede confirmar;
- no se copia una condición en el título de otra acción.

**Razón.** P1-04: hoy no hay salida sin corromper el título, y eso contradice D-43.

## D-48 · Prefiltro por clases

Mantiene D-40: ante la duda, gana la privacidad.

**No se envía:**

- un **verbo de administración** con cualquier clítico («darle», «dárselo», «ponérsela», «tomarse», «aplicarle»…) junto a cualquiera de estos objetos:
  - un fármaco o una forma farmacéutica, con lista ampliada que incluya «tableta», «supositorio» o «puff»;
  - un nombre de fármaco de una lista curada de los más comunes en Chile;
  - un objeto desconocido en ámbito Salud;
- un **diagnóstico** declarado («tiene asma, diabetes, TDAH…»);
- una **secuencia de 8 o más dígitos** que no sea un monto con formato («$», «lucas», «pesos» o grupos de miles de 3 dígitos);
- **«clave/contraseña/PIN»** junto a «banco/cuenta/tarjeta».

**Sí se envía:** el plazo de una **gestión** («comprar/retirar/buscar … mañana / a las 5») no es una pauta.

**Razón.** P1-03: la V2 léxica empeoró frente a V1 en casos nuevos.

**Límite.** Sigue sin ser una garantía legal. NO VERIFICADO el régimen del proveedor (fase 10).

## D-49 · Métricas honestas

**Decisión.**

1. **Separar el exceso de confianza en dos:**
   - **operativo:** la acción queda lista o preseleccionable;
   - **nominal:** la acción queda por completar.
   Ambos se reportan siempre.
2. **Ampliar el evaluador:**
   - normalizar números escritos con palabras, «mil», montos sin «$», y «lucas» frente a «$»;
   - comparar el conjunto de condiciones sin depender de la posición;
   - agregar invariantes de autonomía del título (clítico sin antecedente) y de beneficiario nombrado en el título.
3. **Definir el significado de null en la persona a cargo:** «sin beneficiario» o «beneficiario desconocido». Mientras no se decida, no se agregan reglas léxicas para las 18 excesos nominales.

**Razón.** P2-08 y P2-09. Ninguna métrica oficial cambia. Son diagnósticos adicionales.

## D-50 · Secuencia hacia el examen

**Decisión.**

1. Autorización escrita para countTokens sobre la solicitud V7.8 (= V7.8.2).
2. Según el resultado: sin compactación, compactación segura (`PROPUESTA-COMPACTACION-REVISADA.md`) o nueva candidata de demostraciones.
3. Autorización escrita para B completa con la solicitud resultante.
4. V7.8.3 offline en paralelo, solo en código. Sus capas se miden sobre las salidas de B ya generadas, con replay.
5. Auditoría con un conjunto sellado de otro autor. Este conjunto queda quemado como conjunto de desarrollo.
6. Recién después: integración o examen oficial, con nueva autorización.

**Razón.** Los defectos de V7.8.2 están en capas deterministas posteriores al modelo. No justifican frenar la medición generativa, que es lo único que responde tokens, F14 bruto y generalización del modelo.

## D-51 · V7.8.3 consolidada

**Decisión.** V7.8.3 envuelve a `validarV77` congelada e implementa **una vez** las protecciones de V7.8, V7.8.1 y V7.8.2 sobre el segmentador de D-45. No usa marcar y restituir.

V7.8, V7.8.1 y V7.8.2 quedan intactas como referencia.

**Requisito de equivalencia:**

- replay de 187 respuestas con 0 regresiones frente a V7.8.2 en las métricas oficiales;
- las 36 sondas de la auditoría V7.8.1 y los 4/4 del prefiltro siguen verdes.

Si la consolidación no logra la equivalencia, V7.8.3 envuelve a V7.8.2 y la consolidación se pospone.

**Razón.** P3-01. Hay 6 validadores encadenados y detectores duplicados con semánticas distintas.
