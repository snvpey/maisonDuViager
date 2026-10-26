import type { MetadataRoute } from "next";
import { CATEGORIES, PER_PAGE } from "@/lib/categories";
import { listingPath, SITE_URL } from "@/lib/format";
import { REGIONS } from "@/lib/regions";
import { publicClient } from "@/lib/supabase/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = publicClient();
  const [{ data: pages }, { data: listings }] = await Promise.all([
    db.from("pages").select("path, updated_at"),
    db.from("listings").select("slug, ref, category, updated_at").eq("published", true).range(0, 9999),
  ]);
  const url = (path: string, lastModified?: string) => ({ url: SITE_URL + path, lastModified });
  const perCat = (slug: string) => (listings ?? []).filter((l) => l.category === slug).length;
  return [
    ...(pages ?? []).map((p) => url(p.path, p.updated_at)),
    ...CATEGORIES.flatMap((c) => Array.from({ length: Math.max(0, Math.ceil(perCat(c.slug) / PER_PAGE) - 1) }, (_, i) => url(`/${c.slug}-${i + 2}.htm`))),
    ...REGIONS.map((r) => url(`/recherche/${r.slug}/viager.htm`)),
    ...(listings ?? []).map((l) => url(listingPath(l), l.updated_at)),
  ];
}
