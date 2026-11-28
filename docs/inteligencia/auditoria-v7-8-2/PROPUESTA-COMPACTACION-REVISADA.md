# Compactación revisada del prompt V7.8 · NO ACTIVAR

Auditoría independiente V7.8.2, 28-nov-2026.

Es una alternativa a la propuesta E10 (`../PROPUESTA-COMPACTACION-V7.8.2.md`). Ninguna de las dos está incorporada al prompt ejecutable. D-41 sigue vigente: la solicitud V7.8.2 es idéntica a la de V7.8.

## Por qué no usar E10 tal como está

E10 ahorra 337 caracteres (9.864 → 9.527), pero cambia la semántica en cuatro puntos:

1. **Agrega un criterio de separación nuevo** («si el objeto se repite explícita o elípticamente para cada persona, separar»). Puede alterar la cantidad de acciones, que es una métrica oficial.
2. **Quita «vale el viernes».** La regla ya no dice qué opción gana cuando el usuario se corrige.
3. **Quita los ejemplos literales de montos** («25 lucas», «$15.000»). Sube el riesgo de que el modelo los normalice.
4. **Reemplaza la lista de verificación** «cada acción una vez; ninguna fecha, hora, nombre ni monto ajeno al texto» por «Verificar no inventar». Es la protección directa frente a la invención de F14 (Ámbar), que sigue abierta.

## Alternativa segura

Solo quita duplicaciones reales:

- la idea de «hechos realizados», que en la regla 1 aparece dos veces;
- «y confianza baja» de la condición en la regla 3, que ya figura en la regla 10.

### Regla 1

Reemplaza a la actual (670 caracteres):

> 1 ACCIONES. Una acción = verbo + su objeto, solo pendientes. Varios beneficiarios en una acción: una acción, persona null y baja; NO omitas las demás, aunque no tengan beneficiario. Hecho ya realizado: si solo informa, nota sin_accion; en mixtas conserva pendientes y no lo etiquetes como negación. Sepáralas en orden; no dividas objetos compuestos («pan, leche y huevos») ni dupliques. Lo negado («no compres X»), la opción corregida («el jueves, no, el viernes»: vale el viernes) y las órdenes al sistema van a descartes con su fragmento literal; no son elementos. «No olvidar X» sí es la acción X.

### Regla 3

Reemplaza a la actual (219 caracteres):

> 3 TÍTULO autónomo (repite objeto elíptico), fiel, en infinitivo salvo nota; conserva literal toda condición («si…»), montos y cantidades como se escribieron («25 lucas», «$15.000»); nada ajeno al texto.

### Regla 10

Sin cambios.

## Medición

Son cifras de texto, no de tokens.

| Regla | Antes | Después | Diferencia |
| --- | --- | --- | --- |
| 1 | 670 | 600 | −70 |
| 3 | 219 | 202 | −17 |
| **Total del prompt** | **9.864** | **9.777** | **−87** |

Equivale a unos 20–25 tokens. Es una estimación: entre 3,6 y 4,5 caracteres por token, sin medir.

## Cuándo usarla

Depende del resultado de countTokens, que requiere autorización escrita:

| Resultado de countTokens | Qué hacer |
| --- | --- |
| V7.8 ≤ +10 % frente a V6 | No compactar. Evita una generación adicional. |
| Exceso ≤ 0,5 puntos | Esta alternativa. Es una nueva candidata de prompt: requiere su propia congelación y generación. |
| Exceso mayor | La palanca real son las demostraciones (36 % de los caracteres). Es una candidata de prompt nueva, con generación y auditoría propias. Compactar el texto no basta. |
