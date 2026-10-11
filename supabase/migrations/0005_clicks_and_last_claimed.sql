alter table public.listings add column clicks bigint not null default 0 check (clicks >= 0);
alter table public.listings add column last_claimed_at timestamptz;
update public.listings set last_claimed_at = created_at where last_claimed_at is null;

-- Count a visit from the board to a listing's profile or website.
create or replace function public.record_click(p_listing_id uuid)
returns text
language sql
security definer
set search_path = public
as $$
  update public.listings set clicks = clicks + 1 where id = p_listing_id and not hidden returning profile_url;
$$;

revoke execute on function public.record_click(uuid) from public, anon, authenticated;
grant execute on function public.record_click(uuid) to service_role;

-- Keep last_claimed_at current on every payment.
create or replace function public.touch_last_claimed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.listings set last_claimed_at = new.created_at where id = new.listing_id;
  return new;
end;
$$;

revoke execute on function public.touch_last_claimed() from public, anon, authenticated;

create trigger payments_touch_last_claimed
  after insert on public.payments
  for each row execute function public.touch_last_claimed();
