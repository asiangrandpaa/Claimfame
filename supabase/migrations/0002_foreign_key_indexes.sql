create index claims_listing_id_idx on public.claims (listing_id);
create index payments_listing_id_idx on public.payments (listing_id);
create index payments_claim_id_idx on public.payments (claim_id);
alter table public.email_log add column id uuid primary key default gen_random_uuid();
create index email_log_listing_sent_idx on public.email_log (listing_id, sent_at desc);
