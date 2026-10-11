-- claimfame.lol schema. Public can only read visible listings; everything else
-- goes through server routes using the service-role key.

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('instagram', 'youtube', 'tiktok', 'x')),
  handle text not null,
  profile_url text not null,
  avatar_url text,
  niche text not null check (niche in (
    'AI & Tech', 'Finance & Money', 'Business & Make Money Online', 'Vlogging & Travel',
    'Beauty & Fashion', 'Food', 'Fitness & Wellness', 'Gaming & Streaming',
    'Comedy & Entertainment', 'Education & Skills', 'Faceless & Theme Pages', 'Art & Design'
  )),
  total_cents bigint not null default 0 check (total_cents >= 0),
  -- Today board: only counts while today_date is the current UTC date.
  today_cents bigint not null default 0 check (today_cents >= 0),
  today_date date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  hidden boolean not null default false,
  unique (platform, handle)
);

create index listings_board_idx on public.listings (total_cents desc, created_at) where not hidden;

-- One row per checkout attempt. The webhook turns a paid claim into a payment.
create table public.claims (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  handle text not null,
  niche text not null,
  profile_url text not null,
  avatar_url text,
  charge_cents bigint not null check (charge_cents > 0),
  provider_session_id text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  listing_id uuid references public.listings (id),
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id),
  claim_id uuid references public.claims (id),
  amount_cents bigint not null check (amount_cents > 0),
  payer_email text,
  provider text not null default 'dodo',
  provider_payment_id text not null unique,
  status text not null default 'succeeded' check (status in ('succeeded', 'refunded', 'disputed')),
  -- All-time overall rank right after this payment, for the live ticker.
  rank_after int,
  created_at timestamptz not null default now()
);

create index payments_recent_idx on public.payments (created_at desc);

create table public.removal_requests (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  handle text not null,
  contact_email text not null,
  reason text,
  created_at timestamptz not null default now(),
  resolved boolean not null default false
);

create table public.email_log (
  listing_id uuid not null references public.listings (id),
  sent_at timestamptz not null default now()
);

alter table public.listings enable row level security;
alter table public.claims enable row level security;
alter table public.payments enable row level security;
alter table public.removal_requests enable row level security;
alter table public.email_log enable row level security;

create policy "Anyone can read visible listings"
  on public.listings for select to anon, authenticated
  using (not hidden);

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

  insert into public.payments (listing_id, claim_id, amount_cents, payer_email, provider_payment_id, rank_after)
  values (
    l.id, c.id, c.charge_cents, p_email, p_provider_payment_id,
    1 + (select count(*) from public.listings o
         where not o.hidden and o.id <> l.id
           and (o.total_cents > l.total_cents or (o.total_cents = l.total_cents and o.created_at < l.created_at)))
  );

  update public.claims set status = 'paid', listing_id = l.id where id = c.id;
  return l.id;
end;
$$;

-- Take a payment back off its listing (refund or open dispute).
create or replace function public.reverse_payment(p_provider_payment_id text, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.payments;
begin
  select * into p from public.payments
  where provider_payment_id = p_provider_payment_id and status = 'succeeded'
  for update;
  if not found then
    return;
  end if;

  update public.listings
  set total_cents = greatest(0, total_cents - p.amount_cents),
      today_cents = case when today_date = (p.created_at at time zone 'utc')::date
                         then greatest(0, today_cents - p.amount_cents) else today_cents end
  where id = p.listing_id;

  update public.payments set status = p_status where id = p.id;
end;
$$;

-- Put a disputed payment back once the dispute is won.
create or replace function public.restore_payment(p_provider_payment_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.payments;
begin
  select * into p from public.payments
  where provider_payment_id = p_provider_payment_id and status = 'disputed'
  for update;
  if not found then
    return;
  end if;

  update public.listings set total_cents = total_cents + p.amount_cents where id = p.listing_id;
  update public.payments set status = 'succeeded' where id = p.id;
end;
$$;

revoke execute on function public.record_payment(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.reverse_payment(text, text) from public, anon, authenticated;
revoke execute on function public.restore_payment(text) from public, anon, authenticated;
grant execute on function public.record_payment(uuid, text, text) to service_role;
grant execute on function public.reverse_payment(text, text) to service_role;
grant execute on function public.restore_payment(text) to service_role;
