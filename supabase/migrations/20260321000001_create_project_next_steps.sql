-- =============================================================================
-- project_next_steps
-- Cola ordenada de próximos pasos por proyecto.
-- Un solo item puede estar 'active' a la vez (prioridad actual).
-- Al completarlo, el primer 'queued' asciende a 'active' automáticamente.
-- =============================================================================

create table if not exists project_next_steps (
  id           uuid        primary key default gen_random_uuid(),
  project_id   uuid        not null references projects(id) on delete cascade,
  title        text        not null,
  status       text        not null default 'queued'
                           check (status in ('queued', 'active', 'completed')),
  sort_order   integer     not null default 0,
  completed_at timestamptz,
  created_at   timestamptz not null default now()
);

create index if not exists idx_project_next_steps_project_id
  on project_next_steps(project_id);

create index if not exists idx_project_next_steps_status
  on project_next_steps(project_id, status);
