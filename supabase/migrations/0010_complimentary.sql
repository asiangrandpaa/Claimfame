-- Complimentary listings: free placements the operator adds (no payment by anyone). They rank by
-- total like any listing, but the board labels them "Complimentary", the ticker skips them (no
-- payment row), and they don't count toward "$ paid" totals.

alter table public.listings add column complimentary boolean not null default false;
