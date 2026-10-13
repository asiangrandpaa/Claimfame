// Step 1 only: fake creators so the page can be previewed without a database.
// Avatars use pravatar stock faces for the demo; real listings use unavatar.io.
import { profileUrl } from "./platforms";
import type { Listing, Platform, TickerEvent } from "./types";

type Row = [handle: string, platform: Platform, niche: string, total: number, today: number, avatar: number | null];

const ROWS: Row[] = [
  ["fitwithraj", "instagram", "Fitness & Wellness", 1840, 120, 12],
  ["priya.codes", "youtube", "AI & Tech", 1835, 0, 5],
  ["moneywithmeera", "instagram", "Finance & Money", 1210, 210, 9],
  ["thenomadkabir", "youtube", "Vlogging & Travel", 965, 45, 14],
  ["glowbyananya", "tiktok", "Beauty & Fashion", 720, 0, 16],
  ["streetfoodsid", "youtube", "Food", 640, 75, 33],
  ["devhustles", "x", "Business & Make Money Online", 512, 0, 59],
  ["laughwithlaksh", "instagram", "Comedy & Entertainment", 480, 30, 52],
  ["pixelpooja", "instagram", "Art & Design", 455, 0, 23],
  ["clutchgod.ark", "youtube", "Gaming & Streaming", 410, 55, 60],
  ["learnwithtanvi", "youtube", "Education & Skills", 372, 0, 25],
  ["quietquotes", "instagram", "Faceless & Theme Pages", 333, 20, null],
  ["aimaxxing", "x", "AI & Tech", 301, 0, 68],
  ["zara.fits", "tiktok", "Beauty & Fashion", 288, 15, 44],
  ["sidelinebets", "x", "Finance & Money", 250, 0, 51],
  ["chefnikhil", "instagram", "Food", 230, 40, 11],
  ["runwithriya", "tiktok", "Fitness & Wellness", 199, 0, 47],
  ["indiewalaa", "x", "Business & Make Money Online", 175, 0, 53],
  ["mumbaimemes", "instagram", "Comedy & Entertainment", 150, 25, null],
  ["kavya.travels", "instagram", "Vlogging & Travel", 132, 0, 26],
  ["speedrunsam", "tiktok", "Gaming & Streaming", 110, 10, 57],
  ["mathbymanav", "youtube", "Education & Skills", 96, 0, 15],
  ["inkbyishaan", "instagram", "Art & Design", 80, 5, 67],
  ["darkfacts.daily", "tiktok", "Faceless & Theme Pages", 64, 0, null],
  ["promptpriya", "x", "AI & Tech", 50, 8, 32],
  ["sliceoflife.aru", "youtube", "Vlogging & Travel", 35, 0, 41],
  ["gymrat.dev", "instagram", "Fitness & Wellness", 21, 21, 7],
  ["biryanibros", "tiktok", "Food", 14, 0, 70],
  ["rohanreacts", "youtube", "Comedy & Entertainment", 11, 11, 3],
  ["sketchwithsara", "tiktok", "Art & Design", 10, 10, 48],
];

const BASE = Date.UTC(2026, 8, 1);

// Fictional businesses on reserved .example domains, so nothing here points at a real site.
type BizRow = [key: string, title: string, description: string, niche: string, total: number, today: number];
const BUSINESSES: BizRow[] = [
  [
    "shipfast.example",
    "ShipFast",
    "Launch your SaaS in a weekend with auth, payments and emails ready.",
    "Developer Tools",
    1500,
    60,
  ],
  [
    "rankrocket.example",
    "RankRocket",
    "Get cited by ChatGPT and Perplexity with AI-first SEO.",
    "SEO & AI Visibility",
    890,
    0,
  ],
  [
    "clipforge.example",
    "ClipForge AI",
    "Turn long videos into viral shorts automatically.",
    "AI Media Generation",
    540,
    40,
  ],
  [
    "inboxzero.example",
    "InboxZero",
    "An email client that triages your inbox for you.",
    "Productivity & Personal Tools",
    260,
    0,
  ],
  [
    "leadhunt.example",
    "LeadHunt",
    "Find verified B2B leads and send cold email at scale.",
    "Sales & Lead Generation",
    120,
    15,
  ],
];

export const SEED_LISTINGS: Listing[] = [
  ...ROWS.map(([handle, platform, niche, total, today, avatar], i) => ({
    id: `seed-${i + 1}`,
    platform,
    handle,
    profile_url: profileUrl(platform, handle),
    avatar_url: avatar === null ? null : `https://i.pravatar.cc/240?img=${avatar}`,
    niche,
    title: null,
    description: null,
    total_cents: total * 100,
    today_cents: today * 100,
    clicks: Math.round(total * 1.7) + ((i * 37) % 90),
    created_at: new Date(BASE + i * 3_600_000 * 7).toISOString(),
    last_claimed_at: new Date(BASE + i * 3_600_000 * 7 + (today ? 30 * 86_400_000 : 0)).toISOString(),
    complimentary: false,
  })),
  ...BUSINESSES.map(([key, title, description, niche, total, today], i) => ({
    id: `seed-b${i + 1}`,
    platform: "website" as const,
    handle: key,
    profile_url: profileUrl("website", key),
    avatar_url: null,
    niche,
    title,
    description,
    total_cents: total * 100,
    today_cents: today * 100,
    clicks: Math.round(total * 2.3) + ((i * 53) % 120),
    created_at: new Date(BASE + i * 3_600_000 * 11).toISOString(),
    last_claimed_at: new Date(BASE + i * 3_600_000 * 11).toISOString(),
    complimentary: false,
  })),
];

export const SEED_EVENTS: TickerEvent[] = [
  { id: "e1", label: "@moneywithmeera", rank: 3, amount_cents: 21000 },
  { id: "e2", label: "@gymrat.dev", rank: 27, amount_cents: 2100 },
  { id: "e3", label: "@fitwithraj", rank: 1, amount_cents: 12000 },
  { id: "e4", label: "@streetfoodsid", rank: 6, amount_cents: 7500 },
  { id: "e5", label: "@clutchgod.ark", rank: 10, amount_cents: 5500 },
  { id: "e6", label: "@chefnikhil", rank: 16, amount_cents: 4000 },
  { id: "e7", label: "@thenomadkabir", rank: 4, amount_cents: 4500 },
  { id: "e8", label: "@rohanreacts", rank: 29, amount_cents: 1100 },
].map((e, i) => ({ ...e, created_at: new Date(BASE + i * 60_000).toISOString() }));
