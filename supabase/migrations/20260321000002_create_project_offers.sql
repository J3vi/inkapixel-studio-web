-- project_offers
create table if not exists project_offers (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references projects(id) on delete cascade,
  title         text not null,
  summary       text,
  price         numeric(12, 2),
  currency      text not null default 'USD',
  includes_text text,
  bonuses_text  text,
  status        text not null default 'draft'
                  check (status in ('draft', 'active', 'archived')),
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists project_offers_project_id_idx
  on project_offers (project_id, sort_order);
