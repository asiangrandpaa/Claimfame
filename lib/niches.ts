// Categories. Creators (social profiles) and businesses (websites) each have their own list;
// "Other" is shared so nothing is ever stuck without a home.

export const OTHER = "Other";

export const CREATOR_NICHES = [
  "AI & Tech",
  "Finance & Money",
  "Business & Make Money Online",
  "Vlogging & Travel",
  "Beauty & Fashion",
  "Food",
  "Fitness & Wellness",
  "Gaming & Streaming",
  "Comedy & Entertainment",
  "Education & Skills",
  "Faceless & Theme Pages",
  "Art & Design",
  "Sports & Athletes",
  "Music & Artists",
  OTHER,
] as const;

export const BUSINESS_CATEGORIES = [
  "AI Agents & Infrastructure",
  "SEO & AI Visibility",
  "Marketing & Advertising",
  "Analytics",
  "Crypto, Web3 & Investing",
  "Developer Tools",
  "Business, Finance & Legal",
  "Security, Privacy & Compliance",
  "Health, Fitness & Wellness",
  "Social Media & Creator Tools",
  "Leaderboards & Attention Markets",
  "Hiring, Jobs & Careers",
  "Education & Learning",
  "Agencies, Studios & Services",
  "Ecommerce & Retail",
  "Domains & Web Assets",
  "Games & Entertainment",
  "People & Profiles",
  "Productivity & Personal Tools",
  "Product Management",
  "Design & Creative",
  "Writing & Content",
  "Directories, Launch & Discovery",
  "AI Media Generation",
  "Audio, Voice & Podcasting",
  "Sales & Lead Generation",
  "Travel, Local & Lifestyle",
  "Real Estate & Property",
  "Media & News",
  OTHER,
] as const;

/** Every category, creators first, with "Other" once at the end. */
export const NICHES: readonly string[] = [
  ...CREATOR_NICHES.filter((n) => n !== OTHER),
  ...BUSINESS_CATEGORIES.filter((n) => n !== OTHER),
  OTHER,
];

export type ListingKind = "creator" | "business";

export function nichesFor(kind: ListingKind): readonly string[] {
  return kind === "creator" ? CREATOR_NICHES : BUSINESS_CATEGORIES;
}

export function isNiche(value: string): boolean {
  return NICHES.includes(value);
}

export function isNicheFor(kind: ListingKind, value: string): boolean {
  return nichesFor(kind).includes(value);
}

/** Short labels for chips and row meta. */
const SHORT: Record<string, string> = {
  "Sports & Athletes": "Sports",
  "Music & Artists": "Music",
  "Finance & Money": "Finance",
  "Business & Make Money Online": "Business",
  "Vlogging & Travel": "Travel",
  "Beauty & Fashion": "Beauty",
  "Fitness & Wellness": "Fitness",
  "Gaming & Streaming": "Gaming",
  "Comedy & Entertainment": "Comedy",
  "Education & Skills": "Education",
  "Faceless & Theme Pages": "Faceless",
  "Art & Design": "Art",
  "AI Agents & Infrastructure": "AI Agents",
  "SEO & AI Visibility": "SEO",
  "Marketing & Advertising": "Marketing",
  "Crypto, Web3 & Investing": "Crypto",
  "Developer Tools": "Developer",
  "Business, Finance & Legal": "Business & Legal",
  "Security, Privacy & Compliance": "Security",
  "Health, Fitness & Wellness": "Health",
  "Social Media & Creator Tools": "Creator Tools",
  "Leaderboards & Attention Markets": "Leaderboards",
  "Hiring, Jobs & Careers": "Hiring",
  "Education & Learning": "Learning",
  "Agencies, Studios & Services": "Agencies",
  "Ecommerce & Retail": "Ecommerce",
  "Domains & Web Assets": "Domains",
  "Games & Entertainment": "Games",
  "People & Profiles": "People",
  "Productivity & Personal Tools": "Productivity",
  "Product Management": "Product",
  "Design & Creative": "Design",
  "Writing & Content": "Writing",
  "Directories, Launch & Discovery": "Directories",
  "AI Media Generation": "AI Media",
  "Audio, Voice & Podcasting": "Audio",
  "Sales & Lead Generation": "Sales",
  "Travel, Local & Lifestyle": "Local & Lifestyle",
  "Real Estate & Property": "Real Estate",
  "Media & News": "Media",
};

export function shortNiche(value: string): string {
  return SHORT[value] ?? value;
}
