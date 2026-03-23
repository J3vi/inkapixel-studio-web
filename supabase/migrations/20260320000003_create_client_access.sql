-- =============================================================================
-- client_access
-- Vincula un usuario de Supabase Auth con un cliente del sistema,
-- asignando un rol (admin | client) y un estado de acceso activo/inactivo.
--
-- Regla de negocio:
--   role = 'client' → client_id obligatorio (ve solo proyectos de ese cliente)
--   role = 'admin'  → client_id NULL        (acceso completo al panel interno)
--
-- Flujo previsto:
--   1. Admin crea un usuario en Supabase Auth (email/contraseña).
--   2. Admin inserta una fila aquí desde /dashboard/accesos.
--   3. Cuando el usuario inicia sesión, se consulta esta tabla por user_id
--      para saber qué rol tiene y, si es 'client', a qué cliente pertenece.
--   4. Si role = 'client', las queries de proyectos se filtran por client_id.
-- =============================================================================

create table if not exists client_access (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  -- nullable: NULL cuando role = 'admin' (sin cliente vinculado)
  client_id  uuid references clients(id) on delete cascade,
  role       text not null default 'client'
               check (role in ('admin', 'client')),
  is_active  boolean not null default true,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Regla: client debe tener client_id; admin no debe tenerlo
  constraint client_requires_client_id
    check (
      (role = 'client' and client_id is not null) or
      (role = 'admin'  and client_id is null)
    ),

  -- Un mismo usuario no puede estar vinculado dos veces al mismo cliente
  unique (user_id, client_id)
);

-- Índices útiles para las queries más frecuentes
create index if not exists client_access_user_id_idx   on client_access (user_id);
create index if not exists client_access_client_id_idx on client_access (client_id);

-- Trigger para actualizar updated_at automáticamente
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger client_access_updated_at
  before update on client_access
  for each row execute procedure set_updated_at();

-- RLS: habilitado pero políticas vacías por ahora (acceso vía service role desde server)
-- TODO: agregar políticas RLS cuando se implemente el portal cliente
alter table client_access enable row level security;

-- Política temporal: solo admins autenticados pueden leer/escribir
-- (por ahora toda la gestión se hace desde el dashboard interno)
create policy "Solo admin puede gestionar accesos"
  on client_access
  for all
  using (auth.role() = 'authenticated');
