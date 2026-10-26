import Link from "next/link";
import type { CategorySlug } from "@/lib/categories";
import { regionCounts } from "@/lib/data";
import { REGIONS } from "@/lib/regions";

/** Carte de France cliquable : polygones repris de l'image map du site d'origine. */
export async function FranceMap({ category }: { category?: CategorySlug } = {}) {
  const counts = await regionCounts(category);
  const href = (region: string) => `/recherche/${region}/${category ?? "viager"}.htm`;
  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
      <svg viewBox="0 0 220 215" className="w-full max-w-sm" role="group" aria-label="Carte de France des annonces par région">
        {REGIONS.filter((r) => r.poly).map((r) => (
          <Link key={r.slug} href={href(r.slug)} aria-label={`${r.name} : ${counts[r.slug] ?? 0} annonces`} className="group outline-none">
            <polygon
              points={r.poly}
              className="fill-green-300 stroke-white transition-colors group-hover:fill-green-600 group-focus-visible:fill-brown-800"
              strokeWidth="1.5"
            >
              <title>{`${r.name} (${counts[r.slug] ?? 0} annonces)`}</title>
            </polygon>
          </Link>
        ))}
      </svg>
      <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {REGIONS.map((r) => (
          <li key={r.slug}>
            <Link href={href(r.slug)} className="flex justify-between gap-3 rounded px-2 py-1.5 hover:bg-green-50">
              <span>{r.name}</span>
              <span className="tabular-nums text-brown-600">{counts[r.slug] ?? 0}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
