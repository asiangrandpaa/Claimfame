-- Rank emails queued by hand (e.g. for payments made before rank emails existed); POST
-- /api/email-queue sends and clears them. Service-role only (RLS on, no policies).

create table public.email_queue (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.listings (id) on delete cascade,
  payment_id text not null,
  to_email text not null,
  created_at timestamptz not null default now()
);

alter table public.email_queue enable row level security;
