-- L-4 · Laboratorio de Remo: una fila por orden evaluada. Sin tareas reales. Solo el servidor (clave secreta) lee y
-- escribe: RLS activa sin políticas y sin permisos para anon/authenticated. La frase es inventada por la persona
-- invitada; propuesta = lo que entendió Remo, final = lo que quedó tras corregir.
create table public.laboratorio_evaluaciones(
  id uuid primary key default gen_random_uuid(),
  creada_en timestamptz not null default now(),
  familia_id uuid not null references public.familias(id) on delete cascade,
  cuenta_id uuid not null references public.cuentas(id) on delete cascade,
  version_prompt text not null check (char_length(version_prompt) between 1 and 10),
  modelo text check (modelo is null or char_length(modelo) <= 60),
  texto text not null check (char_length(texto) between 1 and 600),
  propuesta jsonb not null check (jsonb_typeof(propuesta) = 'array' and jsonb_array_length(propuesta) between 1 and 30),
  final jsonb not null check (jsonb_typeof(final) = 'array' and jsonb_array_length(final) between 1 and 30),
  veredicto text not null check (veredicto in ('bien','en_parte','no')),
  falto text check (falto is null or char_length(falto) <= 500),
  tareas integer not null check (tareas between 1 and 30),
  tareas_corregidas integer not null check (tareas_corregidas between 0 and 30),
  campos_corregidos integer not null check (campos_corregidos between 0 and 300),
  descartadas integer not null check (descartadas between 0 and 30)
);
create index laboratorio_evaluaciones_cuenta on public.laboratorio_evaluaciones(cuenta_id, creada_en desc);
alter table public.laboratorio_evaluaciones enable row level security;
revoke all on public.laboratorio_evaluaciones from anon, authenticated;
