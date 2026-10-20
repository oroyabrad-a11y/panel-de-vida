-- Panel de Vida · Row Level Security: cada fila solo es visible para su user_id

alter table public.tasks enable row level security;
alter table public.email_classifications enable row level security;
alter table public.daily_briefs enable row level security;
alter table public.integrations enable row level security;

create policy "tasks_propias" on public.tasks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "email_classifications_propias" on public.email_classifications
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "daily_briefs_propios" on public.daily_briefs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "integrations_propias" on public.integrations
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
