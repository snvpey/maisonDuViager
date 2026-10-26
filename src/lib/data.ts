import { draftMode } from "next/headers";
import { cache } from "react";
import { PER_PAGE, type CategorySlug } from "./categories";
import { regionBySlug } from "./regions";
import { publicClient } from "./supabase/public";
import { sessionClient } from "./supabase/server";
import type { Search } from "./search";

export type Photo = { id: number; path: string; alt: string; position: number };
export type Listing = {
  id: number;
  ref: string;
  slug: string;
  category: CategorySlug;
  label: string;
  property_kind: string | null;
  city: string;
  postal_code: string;
  region: string;
  surface: number | null;
  rooms: number | null;
  bedrooms: number | null;
  floor: string | null;
  condition: string | null;
  property_value: number | null;
  bouquet: number;
  rente: number;
  age_woman: number | null;
  age_man: number | null;
  description: string;
  video_url: string | null;
  lat: number | null;
  lng: number | null;
  featured: boolean;
  published: boolean;
  created_at: string;
  listing_photos: Photo[];
};
export type Page = { key: string; path: string; label: string; h1: string; body: string; meta_title: string; meta_description: string };
export type Section = {
  id: number;
  kind: "hero" | "text" | "listings" | "categories" | "regions" | "sell";
  title: string;
  body: string;
  cta_label: string;
  cta_url: string;
  image_path: string | null;
  position: number;
  visible: boolean;
};
export type Settings = {
  phone: string;
  email: string;
  address: string;
  postal_code: string;
  city: string;
  opening_hours: { day: number; open: string; close: string }[];
  closures: { from: string; to: string; label: string }[];
  socials: Record<string, string>;
  estimation_url: string;
  ga_id: string;
};

/** En mode aperçu (admin), on lit avec la session pour voir brouillons et annonces non publiées. */
async function db() {
  return (await draftMode()).isEnabled ? sessionClient() : publicClient();
}

const PHOTO_ORDER = { referencedTable: "listing_photos", ascending: true } as const;

export const getSettings = cache(async (): Promise<Settings> => {
  const { data, error } = await publicClient().from("settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return data;
});

export const getPage = cache(async (key: string): Promise<Page | null> => {
  const { data } = await (await db()).from("pages").select("*").eq("key", key).maybeSingle();
  if (!data) return null;
  return (await draftMode()).isEnabled && data.draft ? { ...data, ...data.draft } : data;
});

export const getSections = cache(async (): Promise<Section[]> => {
  const draft = (await draftMode()).isEnabled;
  const { data, error } = await (await db()).from("home_sections").select("*").order("position");
  if (error) throw error;
  return data.map((s) => (draft && s.draft ? { ...s, ...s.draft } : s)).filter((s) => s.visible);
});

export async function listListings(s: Partial<Search> & { featured?: boolean; limit?: number }) {
  const limit = s.limit ?? PER_PAGE;
  const from = ((s.page ?? 1) - 1) * limit;
  let q = (await db())
    .from("listings")
    .select("*, listing_photos(*)", { count: "exact" })
    .eq("published", true)
    .order("created_at", { ascending: false })
    .order("position", PHOTO_ORDER)
    .range(from, from + limit - 1);
  if (s.category) q = q.eq("category", s.category);
  if (s.region) q = q.eq("region", s.region);
  if (s.featured) q = q.eq("featured", true);
  if (s.bouquet?.[0]) q = q.gte("bouquet", s.bouquet[0]);
  if (s.bouquet?.[1]) q = q.lte("bouquet", s.bouquet[1]);
  if (s.rente?.[0]) q = q.gte("rente", s.rente[0]);
  if (s.rente?.[1]) q = q.lte("rente", s.rente[1]);
  if (s.q) {
    // Lieu saisi : code postal, département, région ou ville.
    if (/^\d{5}$/.test(s.q)) q = q.eq("postal_code", s.q);
    else if (/^(\d{2,3}|2a|2b)$/.test(s.q)) q = q.like("postal_code", (/^2[ab]$/.test(s.q) ? "20" : s.q) + "%");
    else if (regionBySlug(s.q)) q = q.eq("region", s.q);
    else q = q.ilike("city", "%" + s.q.replace(/[-\s]+/g, "_") + "%");
  }
  const { data, count, error } = await q;
  if (error?.code === "PGRST103") return { items: [], total: 0, pages: 0 }; // page au-delà de la dernière
  if (error) throw error;
  return { items: data as Listing[], total: count ?? 0, pages: Math.max(1, Math.ceil((count ?? 0) / limit)) };
}

export const getListing = cache(async (ref: string): Promise<Listing | null> => {
  const { data } = await (await db())
    .from("listings")
    .select("*, listing_photos(*)")
    .eq("ref", ref)
    .order("position", PHOTO_ORDER)
    .maybeSingle();
  return data;
});

/** Annonces en ligne par région, toutes catégories ou une seule. */
export const regionCounts = cache(async (category?: CategorySlug): Promise<Record<string, number>> => {
  let q = publicClient().from("region_counts").select("region, total");
  if (category) q = q.eq("category", category);
  const { data, error } = await q;
  if (error) throw error;
  const counts: Record<string, number> = {};
  for (const r of data) counts[r.region] = (counts[r.region] ?? 0) + r.total;
  return counts;
});
