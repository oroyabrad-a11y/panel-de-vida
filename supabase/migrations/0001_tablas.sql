-- Panel de Vida · tablas

create type public.prioridad as enum ('alta', 'media', 'baja');
create type public.estado_tarea as enum ('pendiente', 'en_progreso', 'hecha');
create type public.categoria_correo as enum ('responder_hoy', 'esperando_respuesta', 'informativo');

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 300),
  descripcion text,
  fecha_limite timestamptz,
  prioridad public.prioridad not null default 'media',
  estado public.estado_tarea not null default 'pendiente',
  proyecto text,
  created_at timestamptz not null default now()
);
create index tasks_user_fecha_idx on public.tasks (user_id, fecha_limite);

create table public.email_classifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  gmail_thread_id text not null,
  -- id del último mensaje del hilo al clasificar: si cambia, se reclasifica
  ultimo_mensaje_id text,
  categoria public.categoria_correo not null,
  resumen_una_linea text,
  fecha_limite_detectada timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, gmail_thread_id)
);
create index email_class_user_cat_idx on public.email_classifications (user_id, categoria);

create table public.daily_briefs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fecha date not null,
  contenido_markdown text not null,
  enviado boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, fecha)
);

create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  proveedor text not null,
  refresh_token_cifrado text,
  ultima_sincronizacion timestamptz,
  unique (user_id, proveedor)
);
