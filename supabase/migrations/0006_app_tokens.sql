-- Server-managed API tokens that refresh themselves (e.g. the Instagram Graph API token, which
-- expires after 60 days unless exchanged). Only the service role can read or write it.

create table public.app_tokens (
  name text primary key,
  token text not null,
  account_id text,
  updated_at timestamptz not null default now()
);

alter table public.app_tokens enable row level security;
-- No policies: anon and authenticated users get nothing; the service role bypasses RLS.
