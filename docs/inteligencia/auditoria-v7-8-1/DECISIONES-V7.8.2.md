# Decisiones para V7.8.2 · 28-nov-2026

La propietaria delegó al auditor las decisiones pendientes con el criterio «mejor experiencia de usuario y cumplir los objetivos de la aplicación». Se registran aquí como **decisiones por delegación**: son reversibles y no tocan contrato, base de datos, proveedor, presupuesto ni fases.

## D-40 · Alcance del prefiltro de privacidad (§11)

**Decisión:** el prefiltro separa dos cosas.

- **No se envía a la IA** (captura sin clasificar, `por_revisar`):
  - teléfonos, por número (móvil y fijo con prefijo de área), RUT, correo, tarjeta o cuenta;
  - pauta de administración de un remedio: fármaco o forma farmacéutica (plural incluido) con dosis, frecuencia, horario o verbo de administración («darle», «ponerle», «tomar»);
  - diagnósticos e historia clínica.
- **Sí se envía** (ámbito Salud o Compras, preselección siempre bloqueada):
  - comprar o buscar un remedio, insumo o inhalador **sin** dosis, frecuencia, horario, diagnóstico ni nombre de fármaco con pauta;
  - la palabra «celular» o «teléfono» sin un número («Dar de baja el plan del celular»).

**Razón:** §11 protege tratamientos y teléfonos, no la lista de compras. Bloquear «comprar remedios» quita cobertura útil sin proteger ningún dato sensible. Si hay duda, se omite: ante ambigüedad gana la privacidad.

**Límites:** NO VERIFICADO el régimen del proveedor para datos de salud ni la normativa chilena aplicable (se revisa en la fase 10). Si la propietaria o un asesor lo considera insuficiente, se vuelve al comportamiento anterior sin otros cambios.

## D-41 · Prompt V7.8.1

**Decisión:** retirar el prompt alternativo de V7.8.1 como candidato y **no agregar texto** al prompt. La base sigue siendo V7.8 (9.864 caracteres). Cualquier cambio posterior debe compactar, con meta de **no superar 9.864 caracteres**, y se mide con countTokens solo con autorización escrita.

**Razón:** la estimación de entrada pasa de +10 % frente a V6, que es una puerta oficial. Las correcciones de V7.8.2 viven en código, que no cuesta tokens.

## D-42 · Preselección

**Decisión:** la preselección es **por acción**, no por lote. Nunca se preselecciona: dinero, salud, terceros (propuestas, destinatarios), condiciones, negaciones, acciones realizadas, títulos elípticos ni nada con confianza baja. Una acción limpia no se bloquea porque otra del lote sea dudosa, salvo que se relacionen (conjunta, herencia, condición o negación compartida).

**Razón:** protege a la persona y mantiene la meta de un toque para lo claro. Reversible: basta volver a la política V7.8.1.

## D-43 · Confirmación de acciones condicionadas

**Decisión:** la condición se exige solo en la acción a la que pertenece. Confirmar una acción sin condición del mismo lote es posible sin copiar la condición en un título ajeno.

## Qué no cambia

Contrato público §6.2, corpus oficial, umbrales, D-19, D-21, D-34 (recurrencias con hora/día quedan para fase 3), V6 predeterminada, IA familiar deshabilitada, presupuesto cero. El prefiltro y la política siguen sin conectarse a la aplicación ni al laboratorio.
