# L6 · Diagnóstico de transferencia C01

Trabajamos sobre V7.5 y C01 de `0761f67`, intactos. La muestra nueva fue escrita para el diagnóstico y no es ciega ni sustituye las 50 frases oficiales. No se leen el laboratorio privado ni reservas. Los ejemplos y el catálogo son sintéticos.

- **Diseño:** primera generación individual de V7.5 con Flash-Lite para cada una de 12 frases congeladas. Ambos brazos reciben la misma salida pública validada. Base = filas reales del panel sin C01; candidata = mismas filas, solo cambia el responsable si C01 encuentra evidencia. No mide un nuevo prompt ni que Gemini se haya reentrenado.
- **Presupuesto:** Free Tier, máximo 12 solicitudes, una por captura, separación 6,5 s, sin respaldo, sin reintentos, sin `countTokens`. Detener ante el primer fallo de proveedor, salida inválida o cambio inseguro. No forzar otra corrida; la segunda ejecución del mismo job está inhibida.
- **Lectura:** informar cobertura (respuestas completas; casos medibles), aciertos antes/después, negativos y atribuciones propias; mixta se conserva como desafío de seguridad, no se suma a precisión de una sola acción. El ancla sirve para alinear, no para juzgar toda la semántica. Con pocos casos, no extrapolar ni activar C01.
- **Trazabilidad:** SHA-256 del corpus nuevo `6673b0fd7245e68561f7d43e583259af18cf8a9220815c2356258ede9153c665`. Preserva prompt, corpus oficial, configuración del piloto y producción. Retirar la rama revierte el entorno de prueba sin tocar datos de remo.
- **Puerta:** si el resultado es prometedor, auditar independientemente ejemplos ciegos y semántica por dimensión antes de evaluar adopción. L5 y los niveles 4–5 mantienen sus propios requisitos, igual que la fase 2 oficial.
