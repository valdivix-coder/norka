# 4.7 · Prueba de comprensión de Equilibrio con 5 personas

**Estado:** guion, planilla e imagen entregados el 23-dic-2026. **Cumplida el 1-ene-2027**, ver «Resultado». La fase 4 sigue abierta hasta la frase «apruebo la fase 4».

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

## Formato autoaplicable (reemplaza al guion presencial)

A pedido de la propietaria, cada persona recibe un PDF por WhatsApp y responde en un solo audio. `prueba-4-7/tu-opinion-en-un-audio.pdf` (4 páginas para teléfono, con la pantalla incluida) y `prueba-4-7/remo-planilla-audios.pdf` (1 página, solo para quien revisa: trae las respuestas).

- **Tres preguntas:** qué muestra; qué dicen el 70 % y el 30 %; qué pensaría siendo Pablo y siendo Ana. Se quitaron la marca blanca y «Proponer», que no decidían el resultado.
- **El criterio no cambia:** 5 de 5 explican qué muestra; ninguna lo llama «nota» o «castigo».
- **Límite:** sin observador no se puede repreguntar. Una respuesta incompleta se marca «No» o «Duda», no se interpreta a favor.
- **Audios:** quedan en el teléfono de la propietaria. No se guardan en el repositorio ni en remo.

## Material al día (30-dic-2026)

El 24-dic cambiaron los colores de las personas y la barra de lo acordado, y el PDF del 23-dic seguía mostrando la pantalla anterior. Se rehízo con la pantalla actual.

- **PDF nuevo:** `prueba-4-7/tu-opinion-en-un-audio.pdf`, 5 páginas para teléfono, con la pantalla completa en tres partes. Las tres preguntas y el criterio son los mismos.
- **Para volver a hacerlo:** `herramientas/prueba-4-7/foto.py` toma la pantalla real con una familia inventada y `pdf.py` arma el documento. Si Equilibrio cambia otra vez, se rehace.
- **Planilla de toques:** una página privada (`herramientas/cierre-fase-4`) reemplaza a `remo-planilla-audios.pdf`. Guarda por número, sin nombres ni audios. «Algo parecido» queda por revisar con la palabra exacta; la página no decide esos casos ni aprueba la fase.
- **Ya no se usan:** `remo-prueba-equilibrio-guion-y-planilla.pdf` (pantalla anterior) ni `remo-planilla-audios.pdf`. Se conservan como registro.
- **Si alguien ya respondió con el PDF anterior:** esa respuesta no cuenta para esta pantalla y se registra aparte. NO VERIFICADO si se alcanzó a enviar; lo sabe la propietaria.

## Resultado · 1-ene-2027

**Cumple el criterio**, según lo informado por la propietaria: «todas las personas notaron que era una pantalla que reflejaba el reparto de tareas y nadie lo mencionó como castigo, como evaluación». La describieron como una pantalla que muestra cómo funciona el reparto para ver qué mejorar.

- **Para mejorar, no bloquea:** en el lugar de Pablo, sintieron que «no hicieron bien las cosas»; en el de Ana, sobrecarga.
- **Límite:** es un resumen de la propietaria. No se guardaron audios, nombres ni respuestas una por una.
