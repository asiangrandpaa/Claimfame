export const NICHES = [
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
] as const;

export type Niche = (typeof NICHES)[number];

/** Short labels for chips and row meta. */
export const NICHE_SHORT: Record<Niche, string> = {
  "AI & Tech": "AI & Tech",
  "Finance & Money": "Finance",
  "Business & Make Money Online": "Business",
  "Vlogging & Travel": "Travel",
  "Beauty & Fashion": "Beauty",
  Food: "Food",
  "Fitness & Wellness": "Fitness",
  "Gaming & Streaming": "Gaming",
  "Comedy & Entertainment": "Comedy",
  "Education & Skills": "Education",
  "Faceless & Theme Pages": "Faceless",
  "Art & Design": "Art",
};

export function isNiche(value: string): value is Niche {
  return (NICHES as readonly string[]).includes(value);
}

export function shortNiche(value: string): string {
  return isNiche(value) ? NICHE_SHORT[value] : value;
}
