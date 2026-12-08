# Ensayo suplementario de nueve recorridos · 8-dic-2026

## Decisión

El ensayo automatizado completó nueve recorridos en un perfil iPhone 13. La aceptación A1 sigue pendiente de los tiempos del iPhone físico conforme a MEDICION-2-9.md v2, que exige «Solo valen los tiempos medidos en el iPhone». Esta evidencia suplementaria no cambia el protocolo ni acredita la puerta de fase 2.

## Entorno y límites

- Código de aplicación 88ca9a2, versión visible v1.12.
- Perfil Playwright iPhone 13, 390 × 664 CSS px, escala 3, táctil, zona America/Santiago. Motor Chromium instalado, ejecutado en Linux.
- Backend servidor_qa local con sesión y familia ficticias. Por ello no mide la red del iPhone ni la latencia del despliegue de São Paulo.
- Escritura automática de «Comprar pan» con demora programada de 100 ms por tecla.
- Voz mediante API de reconocimiento falsa que devuelve una transcripción prefijada. Se espera cinco segundos después del inicio simulado antes de soltar.
- Regreso caliente mediante visibilitychange visible generado por el ensayo; frío mediante nueva pestaña en el mismo proceso de navegador. Quedan por medir la suspensión de iOS y el arranque de la PWA instalada.
- WebKit se descargó a /tmp pero no pudo ejecutarse por dependencias de Linux ausentes. La prueba se ejecutó explícitamente con Chromium. No hay evidencia de teclado nativo, permisos ni audio reales.
- En preparación hubo un selector de versión que no coincidía con los spans del pie de página; se corrigió antes de iniciar la corrida de nueve intentos. El informe JSON registra todos los nueve intentos de esa corrida.

## Resultados del cronómetro visible

| Grupo sintético | Totales de cada intento, segundos | Mediana total |
|---|---|---|
| Regreso visible simulado | 1,4 · 1,4 · 1,4 | 1,4 |
| Nueva pestaña y navegación inicial | 2,0 · 2,0 · 2,0 | 2,0 |
| Voz con transcripción inyectada | 5,8 · 5,9 · 5,8 | 5,8 |

Nueve completados, cero fallos durante la corrida. Se guardaron nueve capturas y resultados.json, con los tramos app/escritura y el detalle de cada intento. Los números proceden del recibo visible y están redondeados a una décima; el redondeo puede hacer que app + escritura difiera 0,1 s del total. Las duraciones controladas de escritura y voz forman parte del montaje y no representan habilidades humanas. No se calculó una aprobación de §12 con estos resultados.

## Reproducción técnica

El script tests/navegador/medicion-sintetica.py requiere Next compilado y servidor_qa.py locales, configurados como en tests/navegador/ejecutar.sh. Con los dos servicios activos:

```sh
NORKA_URL=http://127.0.0.1:3191 NORKA_QA_OUT=/tmp/remo-medicion-sintetica REMO_QA_CHROMIUM=/usr/bin/chromium python tests/navegador/medicion-sintetica.py
```

Si Playwright ya tiene Chromium instalado se omite REMO_QA_CHROMIUM. El script rechaza destinos que no sean loopback, bloquea recursos externos y usa exclusivamente la familia ficticia del fixture. No consulta Gemini. No se añade al protocolo oficial ni sustituye su planilla.

## Pasos mínimos para la propietaria

1. En el iPhone, activar el cronómetro con el enlace /cuenta?medir=1 del piloto y comprobar remo v1.12 o posterior. /version debe informar gru1.
2. Texto caliente, tres intentos: dejar remo en segundo plano, volver por el ícono, tocar Capturar, escribir «Comprar pan» y enviar. Anotar total/app/escritura del recibo.
3. Texto frío, tres intentos: cerrar remo desde el selector de apps y repetir. Es la fila informativa, porque se eligió segundo plano para §12.
4. Voz V3, tres intentos: desde Hoy mantener Capturar, hablar unos cinco segundos y soltar. Anotar «presionar → guardado». Usar frases ficticias distintas.
5. Registrar todos los fallos y códigos. Confirmar si el teclado se abrió con el primer toque, y repetir F7 para el foco de la hoja tras O3.
6. Enviar la planilla de MEDICION-2-9.md v2. También sirven nueve recortes que muestren únicamente la línea de Medición y la identificación de cada intento; el ejecutor extrae los números y calcula las medianas. Excluir nombres y contenido familiar. Si la línea no aparece en el primer intento, informar ese fallo antes de seguir.

El cronómetro ya está integrado: no hace falta operar otro cronómetro durante las acciones. Después de recibir las cifras se aplica S-1. A2, examen oficial V6, conserva su autorización específica pendiente. Avance acreditado 19 %.

Reversión de esta entrega: retirar el script y este informe. La captura de la aplicación y el protocolo permanecen disponibles.

## CI general y publicación

Arnés local y CI 48157163513: 470/470 aprobadas. La CI de navegador 48157163603 falló en una prueba existente de captura.py:57 al comprobar Set-Cookie tras esperar cualquier Server Action. El nuevo ensayo de nueve recorridos se ejecutó por separado y sus nueve resultados se conservan. La causa de la intermitencia del control de cookie queda como hipótesis; consulta S-5 en CONSULTAS-AUDITOR.md. No se modificó la aserción para obtener verde ni se integró la rama roja en fase-2. El piloto permanece en 88ca9a2.
