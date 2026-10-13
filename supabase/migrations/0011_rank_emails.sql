-- Rank emails: a "your rank / take #1" email after a payment, and "you've been passed" alerts.
-- email_log.key makes each email send once even if a webhook is retried; email_optouts holds
-- unsubscribed addresses. Both are service-role only (RLS on, no policies).

alter table public.email_log
  add column kind text,
  add column email text,
  add column key text unique;

create index email_log_listing_kind_idx on public.email_log (listing_id, kind, sent_at desc);

create table public.email_optouts (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.email_optouts enable row level security;
