export const CATEGORIES = [
  { slug: "viager-libre", label: "Viager libre" },
  { slug: "viager-occupe", label: "Viager occupé" },
  { slug: "viager-sans-rente", label: "Viager sans rente" },
  { slug: "vente-a-terme", label: "Vente à terme" },
  { slug: "nue-propriete", label: "Nue propriété" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export const PER_PAGE = 9; // identique au site d'origine : garde les URLs de pagination valides
