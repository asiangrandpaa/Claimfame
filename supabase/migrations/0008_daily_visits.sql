-- "Visitors today": one number per UTC day. Each browser is counted once a day (the browser remembers
-- it already counted, see lib/live.ts); nothing about the visitor is stored.

create table public.daily_visits (
  day date primary key,
  visitors integer not null default 0 check (visitors >= 0)
);

alter table public.daily_visits enable row level security;
-- No policies: only the service role (the /api/visit route) reads or writes it.

create function public.record_visit() returns integer
language sql
security definer
set search_path = public
as $$
  insert into public.daily_visits (day, visitors)
  values ((now() at time zone 'utc')::date, 1)
  on conflict (day) do update set visitors = public.daily_visits.visitors + 1
  returning visitors;
$$;

revoke execute on function public.record_visit() from public, anon, authenticated;
grant execute on function public.record_visit() to service_role;
