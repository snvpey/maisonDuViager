import { categoryBySlug, type CategorySlug } from "./categories";
import { regionBySlug } from "./regions";

// Format d'URL du site d'origine (js/common.js) :
// /recherche[/{region}]/{type|viager}[_{lieu}][_bouquet-{min}-{max}][_rente-{min}-{max}][-p{page}].htm
export type Search = {
  region?: string;
  category?: CategorySlug;
  q?: string;
  bouquet?: [number, number];
  rente?: [number, number];
  page: number;
};

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function parseSearch(parts: string[]): Search | null {
  if (parts.length < 1 || parts.length > 2) return null;
  const last = parts[parts.length - 1];
  const m = /^(.+?)(?:-p(\d+))?\.htm$/.exec(last);
  if (!m) return null;
  const s: Search = { page: m[2] ? Number(m[2]) : 1 };
  if (parts.length === 2) {
    if (!regionBySlug(parts[0])) return null;
    s.region = parts[0];
  }
  const [type, ...rest] = m[1].split("_");
  if (type !== "viager") {
    if (!categoryBySlug(type)) return null;
    s.category = type as CategorySlug;
  }
  for (const t of rest) {
    const range = /^(bouquet|rente)-(\d+)-(\d+)$/.exec(t);
    if (range) s[range[1] as "bouquet" | "rente"] = [Number(range[2]), Number(range[3])];
    else if (t) s.q = t;
  }
  return s;
}

export function searchPath(s: Omit<Search, "page"> & { page?: number }) {
  let seg = s.category ?? "viager";
  if (s.q) seg += "_" + slugify(s.q);
  if (s.bouquet && (s.bouquet[0] || s.bouquet[1])) seg += `_bouquet-${s.bouquet[0]}-${s.bouquet[1]}`;
  if (s.rente && (s.rente[0] || s.rente[1])) seg += `_rente-${s.rente[0]}-${s.rente[1]}`;
  if (s.page && s.page > 1) seg += `-p${s.page}`;
  return `/recherche${s.region ? "/" + s.region : ""}/${seg}.htm`;
}
