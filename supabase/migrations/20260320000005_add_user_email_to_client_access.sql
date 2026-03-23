-- =============================================================================
-- Agrega user_email a client_access
-- Se guarda al crear el acceso para poder mostrarlo en la UI sin necesidad
-- de consultar auth.users (que solo es accesible desde server-side).
-- Si el email del usuario cambia en Auth, se actualiza manualmente desde la UI.
-- =============================================================================

alter table client_access
  add column if not exists user_email text;

-- Índice útil para búsquedas por email desde el panel
create index if not exists client_access_user_email_idx on client_access (user_email);
