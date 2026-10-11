-- Businesses: websites can be listed alongside creator profiles.
alter table public.listings drop constraint listings_platform_check;
alter table public.listings add constraint listings_platform_check
  check (platform in ('instagram', 'youtube', 'tiktok', 'x', 'website'));

alter table public.listings drop constraint listings_niche_check;
alter table public.listings add constraint listings_niche_check check (niche in (
    'AI & Tech',
    'Finance & Money',
    'Business & Make Money Online',
    'Vlogging & Travel',
    'Beauty & Fashion',
    'Food',
    'Fitness & Wellness',
    'Gaming & Streaming',
    'Comedy & Entertainment',
    'Education & Skills',
    'Faceless & Theme Pages',
    'Art & Design',
    'AI Agents & Infrastructure',
    'SEO & AI Visibility',
    'Marketing & Advertising',
    'Analytics',
    'Crypto, Web3 & Investing',
    'Developer Tools',
    'Business, Finance & Legal',
    'Security, Privacy & Compliance',
    'Health, Fitness & Wellness',
    'Social Media & Creator Tools',
    'Leaderboards & Attention Markets',
    'Hiring, Jobs & Careers',
    'Education & Learning',
    'Agencies, Studios & Services',
    'Ecommerce & Retail',
    'Domains & Web Assets',
    'Games & Entertainment',
    'People & Profiles',
    'Productivity & Personal Tools',
    'Product Management',
    'Design & Creative',
    'Writing & Content',
    'Directories, Launch & Discovery',
    'AI Media Generation',
    'Audio, Voice & Podcasting',
    'Sales & Lead Generation',
    'Travel, Local & Lifestyle',
    'Real Estate & Property',
    'Media & News',
    'Other'
));

-- Name and one-line description, read from the website (businesses only).
alter table public.listings add column title text check (char_length(title) <= 120);
alter table public.listings add column description text check (char_length(description) <= 200);
alter table public.claims add column title text;
alter table public.claims add column description text;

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

  insert into public.listings (platform, handle, profile_url, avatar_url, niche, title, description)
  values (c.platform, c.handle, c.profile_url, c.avatar_url, c.niche, c.title, c.description)
  on conflict (platform, handle) do update
    set title = coalesce(public.listings.title, excluded.title),
        description = coalesce(public.listings.description, excluded.description);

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
