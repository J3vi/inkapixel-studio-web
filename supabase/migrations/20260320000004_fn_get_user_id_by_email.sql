-- =============================================================================
-- get_user_id_by_email
-- Función auxiliar para buscar el UUID de un usuario en auth.users por email.
-- Se llama desde el formulario de Accesos para vincular un usuario existente.
--
-- Requiere ejecutarse con SECURITY DEFINER para acceder a auth.users.
-- Solo usuarios autenticados pueden invocarla (check en la policy RLS
-- de client_access es suficiente; aquí añadimos la condición explícita).
-- =============================================================================

create or replace function get_user_id_by_email(p_email text)
returns uuid
language sql
security definer
stable
as $$
  select id
  from auth.users
  where lower(email) = lower(p_email)
  limit 1;
$$;

-- Solo usuarios autenticados pueden ejecutar esta función
revoke all on function get_user_id_by_email(text) from public;
grant execute on function get_user_id_by_email(text) to authenticated;
