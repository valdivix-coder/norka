# 4.7 · Prueba de comprensión de Equilibrio con 5 personas

**Estado:** guion, planilla e imagen entregados el 23-dic-2026. La prueba NO está hecha. La fase 4 sigue abierta hasta tener los resultados y la frase «apruebo la fase 4».

- **Criterio (§12, sin cambios):** 5 de 5 personas explican qué muestra; ninguna lo llama «nota» o «castigo».
- **Material:** `prueba-4-7/remo-prueba-equilibrio-guion-y-planilla.pdf` (4 páginas) y `prueba-4-7/equilibrio-familia-inventada.png`.
- **Imagen:** pantalla real con servidor local y el ejemplo de §7.1 (Ana 70 %, Pablo 30 %). Sin datos reales. Tomada después de quitar la línea «Captura sin conexión preparada.».
- **Decide:** preguntas 1 y 2 para la explicación; toda la conversación para «nota» o «castigo». Las preguntas 3 y 4 solo orientan mejoras. Una palabra parecida se marca «Duda» y se revisa con la frase exacta.
- **Privacidad:** sin nombres ni grabación. No se muestra la app de la familia.
- **Si no pasa:** se registra el punto que no se entendió, se corrige y se repite con 5 personas nuevas.
- **Límite:** se prueba con una imagen, no con la app en uso. Mide comprensión, no facilidad de uso.

## Mensaje técnico retirado

Con autorización escrita, la app ya no muestra «Preparando la captura sin conexión…» ni «Captura sin conexión preparada.» en ninguna pantalla. Se conserva el aviso cuando no se pudo preparar. La función no cambia.

Tres recorridos (`captura.py`, `dia-captura.py`, `entendi.py`) esperaban esa frase. Ahora esperan la misma condición preguntándole al service worker (`sin_conexion.py`) y comprueban que la frase no aparece. `equilibrio.py` comprueba el aviso de falla.
