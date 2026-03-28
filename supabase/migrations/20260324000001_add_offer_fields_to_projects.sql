alter table public.projects
add column if not exists offer_type text,
add column if not exists offer_plan text,
add column if not exists contracted_phase smallint,
add column if not exists offer_price numeric(10,2),
add column if not exists external_costs numeric(10,2);

alter table public.projects
add constraint projects_contracted_phase_check
check (contracted_phase is null or contracted_phase >= 1);

alter table public.projects
add constraint projects_offer_plan_check
check (offer_plan is null or offer_plan in ('base', 'premium'));
