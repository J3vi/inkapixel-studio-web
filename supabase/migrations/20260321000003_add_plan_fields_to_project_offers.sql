-- Agrega campos de plan básico y premium a project_offers
alter table project_offers
  add column if not exists basic_plan_name     text,
  add column if not exists basic_price         numeric(12, 2),
  add column if not exists basic_includes_text text,
  add column if not exists premium_plan_name   text,
  add column if not exists premium_price       numeric(12, 2),
  add column if not exists premium_includes_text text;
