# Dictamen del auditor · S-8 · puerta de fase 3

**Fecha:** 11-dic-2026. **Origen:** dictamen entregado por la propietaria al ejecutor en su mensaje del 2026-12-11. Responde a la consulta S-8 de cierre de fase 3.

**Rama revisada:** fase-3. **Punta revisada:** `063bae513d1e5f3391d3d70044fce9bf536c3040`; código `d05b046dd2c79ce77c285afaf6a1552da88e22d8`.

## 1. Conclusión del auditor

**Puerta técnica de fase 3 APROBADA, sin bloqueos.** La propietaria aprueba la fase y autoriza la fusión de fase-3 en main después del cierre documental y de sus comprobaciones. Incluye las fases 2 y 3: la fase 2 fue aprobada el 10-dic-2026 y todavía no había llegado a main.

Origen: **mensaje de la propietaria al ejecutor, 2026-12-11**.

> apruebo la fase 3
>
> Autorizo fusionar fase-3 en main al terminar el cierre.
>
> Acepto las recomendaciones del auditor y autorizo aplicar las migraciones de la fase 4 con revisión del auditor.

## 2. Evidencia revisada por el auditor

| Comprobación | Evidencia aportada en el dictamen |
|---|---|
| Arnés | 48883555611 success, 796/796 |
| SQL aislado | 48883555529 success |
| Navegador completo | 48883555398 success |
| Vista previa de Vercel | dpl_BZwzvY2RF18uxjghqs7VuDKPkuao READY, código d05b046, target null |
| 0020 | versión 20261211173706, huella y cuerpo de pedir_telefono coinciden con el repositorio |

Los tipos de evidencia se conservan separados: núcleo, PostgreSQL aislado, interfaz sobre REST sintético y metadatos del proyecto real. No se ejecutan pruebas ni se leen filas familiares en Supabase real. Evidencias y estándares anteriores se conservan intactos.

## 3. Procedimiento autorizado · Parte A

1. Rama nueva `ejecutor/fase3-cierre-2026-12-11` desde fase-3 @ 063bae5. Solo los ocho documentos de cierre autorizados; ningún cambio a código, migraciones, pruebas, evidencias existentes ni HISTORIAL.md.
2. Acta aprobada, citas literales con origen, hito 3.5 acreditado (+4): **43 %, 11/30 hitos**, pesos **3 + 10×4 = 43/100**. No representa porcentaje total de la aplicación. Registrar H-3.5-1 y los NO VERIFICADOS para fase 4.
3. Push, arnés verde y avance rápido sin forzar de fase-3 al commit de cierre, denominado **F3**. Antes de fusionar: `git diff --name-only d05b046 F3` solo docs; main debe seguir en 75f8600545dc6a7bc5a920a840146f33b880b21c; fusión sin conflictos y árbol idéntico a F3. Main no es ancestro: no intentar avance rápido hacia main.
4. Producción previa debe ser **dpl_HciqZeCUunEJYqSLcnptWMVRVh5D READY**, main @ 75f8600; candidato de vuelta atrás. El ejecutor lo confirmó por el alias de producción, antes de la fusión.
5. Último paso del cierre: PR de fase-3 a main, título **«Fase 3 aprobada · Centro de control»**; descripción con citas, fases 2 y 3 incluidas, SHA, CI y enlace a este dictamen. Fusionar exclusivamente con **Create a merge commit**. No squash, rebase, push forzado ni commits directos en main.
6. Tras la fusión: producción READY con el SHA de fusión y región gru1; /version con ese SHA (si la protección impide verificarlo, usar acceso autorizado de Vercel o NO VERIFICADO); cero errores de ejecución en los primeros 15 minutos, mediante agregados sin datos familiares. Producción sin GEMINI_API_KEY ni LABORATORIO_INVITADOS. No modificar variables, credenciales ni protección. No aplicar migraciones.
7. Si A7 falla: Instant Rollback a dpl_HciqZeCUunEJYqSLcnptWMVRVh5D; si hace falta, revertir el merge con git revert -m 1 mediante un PR nuevo; nunca forzar main. Informar de inmediato.
8. No hacer commits en main después de la fusión. SHA del merge, PR, despliegue y verificaciones van en el informe y en el primer commit de fase-4, solo cuando se autorice continuar. Al terminar Parte A: informar y detenerse; pedir permiso para Parte B.

## 4. Observaciones aceptadas, no bloqueantes · Parte B diferida

- **B1:** con permiso posterior, crear fase-4 desde el SHA de fusión (o F3 si no hubo fusión). Primer commit en AHORA, IMPLEMENTATION_STATUS y FASE-4 nuevo, con evidencia A5–A8.
- **B2:** primera tarea **4.0 · corrección H-3.5-1**. Corregir tiempos de la guía en hojas y resortes ya entregados, no solo gestos nuevos. Prueba de navegador de duración real y reducir movimiento. Se corrige código, no pruebas; mostrar evidencia y detenerse.
- **B3:** después, 4.1–4.7 en orden, una por respuesta. Antes de 4.1 inventariar proponer_objeto, propuestas y avisos (0020). Extender con 0021 o posterior, nunca editar 0001–0020. Permitir actualizar solo leido_en/archivado en avisos y revocar explícitamente los privilegios por omisión de Supabase.
- **B4:** migraciones de fase 4 autorizadas por la propietaria con revisión del auditor. Preparar SQL, pruebas locales y CI; enviar señal S y SHA-256; aplicar solo tras conformidad del auditor, sin volver a pedir permiso a la propietaria. HISTORIAL con SHA-256, antes/después y solo metadatos de producción.

**B5. Correcciones aceptadas (en la tarea que corresponda, con prueba):**

1) Mensaje de WhatsApp desde una tarea: hoy el plazo sale en formato ISO («2026-12-20») porque ContactoFamilia.tsx (ContactoDeTarea) y ResolverFamilia.tsx:216 pasan plazo_fecha sin formatear. Usar el formateador de fechas existente. Si el teléfono es de la propia tarea (pediatra, colegio), saludar «Hola, te escribo por “[título]” ([plazo]).» sin usar el título como nombre. Agregar una prueba de navegador del enlace wa.me real en el contexto «tarea» (hoy solo hay prueba unitaria, con la fecha ya formateada).

2) Dejar escrito en DECISION-3-10-CONTACTO.md que el límite de 1 pedido por semana se cuenta por destinatario.

No se ejecuta B5 en este cierre documental, y no se cambia DECISION-3-10 porque no está en la lista autorizada de A2. Se conserva para su tarea de fase 4; la decisión de 3.10 ya describe el criterio por destinatario/familia.

## 5. Límites y vuelta atrás

**Fuera de alcance y NO VERIFICADOS:** iPhone físico, envíos externos, proceso diario real y Web Push (4.3). Entrada con Google en producción: NO VERIFICADO salvo prueba de la propietaria; no usar cuentas reales para comprobarlo. H-3.5-1 se traslada a 4.0. La IA conserva V6 aprobado y su evidencia; no se llama a Gemini.

Presupuesto adicional $0; sin otros proveedores de IA, datos familiares reales ni secretos. No cambiar credenciales ni protecciones. Main y producción únicamente con la fusión autorizada y su vuelta atrás. Ninguna migración se aplica en Parte A.

Vuelta atrás autorizada si la verificación posterior falla: Instant Rollback al despliegue previo; revert del merge mediante PR si resulta necesario. Conservar historia y evidencias, sin push forzado. Detenerse tras el informe de Parte A.
