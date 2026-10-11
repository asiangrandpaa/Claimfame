-- Listings the operator places by hand (no money through a payment provider) are recorded as
-- provider 'owner', so the payment history stays honest about which amounts were really charged.

alter table public.payments drop constraint payments_provider_check;
alter table public.payments add constraint payments_provider_check
  check (provider in ('dodo', 'whop', 'owner'));
