-- Payment ids arrive prefixed with their provider ("dodo:pay_…", "whop:pay_…").
alter table public.payments alter column provider drop default;
alter table public.payments add constraint payments_provider_check check (provider in ('dodo', 'whop'));

-- Record a paid claim. Idempotent per provider payment id, so webhook retries are safe.
create or replace function public.record_payment(p_claim_id uuid, p_provider_payment_id text, p_email text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.claims;
  l public.listings;
  today date := (now() at time zone 'utc')::date;
begin
  select * into c from public.claims where id = p_claim_id for update;
  if not found then
    raise exception 'unknown claim %', p_claim_id;
  end if;

  if exists (select 1 from public.payments where provider_payment_id = p_provider_payment_id) then
    return c.listing_id;
  end if;

  insert into public.listings (platform, handle, profile_url, avatar_url, niche)
  values (c.platform, c.handle, c.profile_url, c.avatar_url, c.niche)
  on conflict (platform, handle) do nothing;

  update public.listings
  set total_cents = total_cents + c.charge_cents,
      today_cents = case when today_date = today then today_cents + c.charge_cents else c.charge_cents end,
      today_date = today
  where platform = c.platform and handle = c.handle
  returning * into l;

  insert into public.payments (listing_id, claim_id, amount_cents, payer_email, provider, provider_payment_id, rank_after)
  values (
    l.id, c.id, c.charge_cents, p_email, split_part(p_provider_payment_id, ':', 1), p_provider_payment_id,
    1 + (select count(*) from public.listings o
         where not o.hidden and o.id <> l.id
           and (o.total_cents > l.total_cents or (o.total_cents = l.total_cents and o.created_at < l.created_at)))
  );

  update public.claims set status = 'paid', listing_id = l.id where id = c.id;
  return l.id;
end;
$$;

revoke execute on function public.record_payment(uuid, text, text) from public, anon, authenticated;
grant execute on function public.record_payment(uuid, text, text) to service_role;
