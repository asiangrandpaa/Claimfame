-- Fan wars (/vs/<slug>): two listings head to head. Backing a side is an ordinary claim on that listing,
-- so totals, ranks and payments all come from the existing tables; a battle only says who faces whom.
-- Also adds the creator niches the first wars need: Sports & Athletes, Music & Artists.

alter table public.listings drop constraint listings_niche_check;
alter table public.listings add constraint listings_niche_check check (niche = any (array[
  'AI & Tech', 'Finance & Money', 'Business & Make Money Online', 'Vlogging & Travel', 'Beauty & Fashion', 'Food',
  'Fitness & Wellness', 'Gaming & Streaming', 'Comedy & Entertainment', 'Education & Skills', 'Faceless & Theme Pages',
  'Art & Design', 'Sports & Athletes', 'Music & Artists',
  'AI Agents & Infrastructure', 'SEO & AI Visibility', 'Marketing & Advertising', 'Analytics', 'Crypto, Web3 & Investing',
  'Developer Tools', 'Business, Finance & Legal', 'Security, Privacy & Compliance', 'Health, Fitness & Wellness',
  'Social Media & Creator Tools', 'Leaderboards & Attention Markets', 'Hiring, Jobs & Careers', 'Education & Learning',
  'Agencies, Studios & Services', 'Ecommerce & Retail', 'Domains & Web Assets', 'Games & Entertainment',
  'People & Profiles', 'Productivity & Personal Tools', 'Product Management', 'Design & Creative', 'Writing & Content',
  'Directories, Launch & Discovery', 'AI Media Generation', 'Audio, Voice & Podcasting', 'Sales & Lead Generation',
  'Travel, Local & Lifestyle', 'Real Estate & Property', 'Media & News', 'Other'
]::text[]));

create table public.battles (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  blurb text,
  a_label text not null,
  a_platform text not null check (a_platform in ('instagram', 'youtube', 'tiktok', 'x', 'website')),
  a_handle text not null,
  a_niche text not null,
  a_color text not null check (a_color ~ '^#[0-9a-f]{6}$'),
  b_label text not null,
  b_platform text not null check (b_platform in ('instagram', 'youtube', 'tiktok', 'x', 'website')),
  b_handle text not null,
  b_niche text not null,
  b_color text not null check (b_color ~ '^#[0-9a-f]{6}$'),
  sort integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.battles enable row level security;
-- No policies: the site reads battles with the service role; nobody writes them from the browser.

insert into public.battles (slug, title, blurb, a_label, a_platform, a_handle, a_niche, a_color, b_label, b_platform, b_handle, b_niche, b_color, sort) values
  ('messi-vs-ronaldo', 'Messi vs Ronaldo', 'The oldest argument in football. Settle it.',
   'Messi', 'instagram', 'leomessi', 'Sports & Athletes', '#75aadb',
   'Ronaldo', 'instagram', 'cristiano', 'Sports & Athletes', '#da291c', 1),
  ('virat-vs-rohit', 'Virat vs Rohit', 'King or Hitman? Back your captain.',
   'Virat', 'instagram', 'virat.kohli', 'Sports & Athletes', '#ec1c24',
   'Rohit', 'instagram', 'rohitsharma45', 'Sports & Athletes', '#2e6be6', 2),
  ('mrbeast-vs-pewdiepie', 'MrBeast vs PewDiePie', 'The YouTube war, round two.',
   'MrBeast', 'youtube', 'mrbeast', 'Comedy & Entertainment', '#00a2ff',
   'PewDiePie', 'youtube', 'pewdiepie', 'Gaming & Streaming', '#e8222b', 3),
  ('bts-vs-blackpink', 'BTS vs BLACKPINK', 'ARMY or BLINKs. Who shows up?',
   'BTS', 'instagram', 'bts.bighitofficial', 'Music & Artists', '#8e5cd9',
   'BLACKPINK', 'instagram', 'blackpinkofficial', 'Music & Artists', '#f472b6', 4);
