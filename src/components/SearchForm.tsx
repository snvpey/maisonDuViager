"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { REGIONS } from "@/lib/regions";
import { searchPath, type Search } from "@/lib/search";

const int = (v: FormDataEntryValue | null) => Math.max(0, parseInt(String(v ?? ""), 10) || 0);

/** Recherche rapide (lieu) + critères détaillés (type, région, bouquet, rente), mêmes URLs que le site d'origine. */
export function SearchForm({ initial, compact = false }: { initial?: Partial<Search>; compact?: boolean }) {
  const router = useRouter();
  const id = useId();
  const detailed = !!(initial?.category || initial?.region || initial?.bouquet || initial?.rente);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const path = searchPath({
      q: String(f.get("q") ?? "").trim() || undefined,
      category: (f.get("type") || undefined) as CategorySlug | undefined,
      region: String(f.get("region") ?? "") || undefined,
      bouquet: [int(f.get("bmin")), int(f.get("bmax"))],
      rente: [int(f.get("rmin")), int(f.get("rmax"))],
    });
    router.push(path);
  }

  return (
    <form onSubmit={submit} role="search" aria-label="Recherche d'annonces" className="rounded-xl bg-white p-4 text-ink shadow-lg sm:p-5">
      <div className={"flex flex-col gap-3 " + (compact ? "" : "sm:flex-row sm:items-end")}>
        <div className="flex-1">
          <label htmlFor={id + "q"} className="mb-1 block text-sm font-semibold">
            Ville, département ou région
          </label>
          <input id={id + "q"} name="q" defaultValue={initial?.q?.replace(/-/g, " ") ?? ""} placeholder="Ex. Paris, 92, Bretagne" className="field" />
        </div>
        <button className="btn btn-primary">Rechercher</button>
      </div>
      <details className="mt-3" open={detailed}>
        <summary className="cursor-pointer py-1 text-sm font-semibold text-green-800">Recherche détaillée</summary>
        <div className={"mt-3 grid animate-fade-up gap-3 " + (compact ? "" : "sm:grid-cols-2 lg:grid-cols-4")}>
          <div>
            <label htmlFor={id + "type"} className="mb-1 block text-sm font-semibold">Type de bien</label>
            <select id={id + "type"} name="type" defaultValue={initial?.category ?? ""} className="field">
              <option value="">Tous</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={id + "region"} className="mb-1 block text-sm font-semibold">Région</label>
            <select id={id + "region"} name="region" defaultValue={initial?.region ?? ""} className="field">
              <option value="">Toutes</option>
              {REGIONS.map((r) => (
                <option key={r.slug} value={r.slug}>{r.name}</option>
              ))}
            </select>
          </div>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Bouquet (€)</legend>
            <div className="flex gap-2">
              <input name="bmin" inputMode="numeric" aria-label="Bouquet minimum" placeholder="Min" defaultValue={initial?.bouquet?.[0] || ""} className="field" />
              <input name="bmax" inputMode="numeric" aria-label="Bouquet maximum" placeholder="Max" defaultValue={initial?.bouquet?.[1] || ""} className="field" />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Rente mensuelle (€)</legend>
            <div className="flex gap-2">
              <input name="rmin" inputMode="numeric" aria-label="Rente minimum" placeholder="Min" defaultValue={initial?.rente?.[0] || ""} className="field" />
              <input name="rmax" inputMode="numeric" aria-label="Rente maximum" placeholder="Max" defaultValue={initial?.rente?.[1] || ""} className="field" />
            </div>
          </fieldset>
        </div>
      </details>
    </form>
  );
}
