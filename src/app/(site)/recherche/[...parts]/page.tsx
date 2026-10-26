import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingGrid } from "@/components/ListingCard";
import { Pagination } from "@/components/Pagination";
import { SearchForm } from "@/components/SearchForm";
import { categoryBySlug } from "@/lib/categories";
import { listListings, type Listing } from "@/lib/data";
import { euros } from "@/lib/format";
import { regionBySlug } from "@/lib/regions";
import { parseSearch, searchPath, type Search } from "@/lib/search";

export const revalidate = 3600;
// Pages générées à la première visite puis mises en cache (ISR), purgées à chaque publication depuis l'admin.
export const generateStaticParams = async () => [];

type Props = { params: Promise<{ parts: string[] }> };

function heading(s: Search) {
  const what = s.category ? categoryBySlug(s.category)!.label.toLowerCase() : "viager";
  const where = s.q ? ` situés dans ${s.q.replace(/-/g, " ")}` : s.region ? ` ${regionBySlug(s.region)!.name}` : "";
  return `Recherche ${what}${where}`;
}

/** Texte de page généré, comme sur le site d'origine (« Description de la page »). */
function describe(s: Search, items: Listing[]) {
  if (!items.length) return "";
  const range = (vals: number[]) => `${euros(Math.min(...vals))} à ${euros(Math.max(...vals))}`;
  const kinds = [...new Set(items.map((l) => l.label.toLowerCase()))].join(", ");
  const cities = [...new Set(items.map((l) => l.city))].slice(0, 4).join(", ");
  const nth = s.page === 1 ? "1ère" : `${s.page}e`;
  return `Cette ${nth} page présente des biens immobiliers vendus en ${kinds}${s.region ? ` situés en ${regionBySlug(s.region)!.name}` : ""}, notamment à ${cities}, dont le bouquet varie de ${range(items.map((l) => l.bouquet))} et dont la rente est de ${range(items.map((l) => l.rente))}.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = parseSearch((await params).parts);
  if (!s) return {};
  const { items } = await listListings(s);
  const title = heading(s) + (s.page > 1 ? ` — page ${s.page}` : "");
  // Les recherches avec fourchettes de prix ne sont pas indexées (contenu dupliqué).
  const filtered = !!(s.bouquet || s.rente);
  return { title, description: describe(s, items) || title, alternates: { canonical: searchPath(s) }, robots: filtered ? { index: false } : undefined };
}

export default async function SearchPage({ params }: Props) {
  const s = parseSearch((await params).parts);
  if (!s) notFound();
  const { items, total, pages } = await listListings(s);
  if (s.page > pages) notFound();
  const text = describe(s, items);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Fil d'Ariane" className="mb-3 text-sm text-brown-600">
        <Link href="/" className="underline">Accueil</Link> › Recherche
      </nav>
      <h1 className="text-4xl font-semibold">{heading(s)}</h1>
      <p className="mt-2 text-brown-600">
        {total} annonce{total > 1 ? "s" : ""}
      </p>
      <div className="my-8">
        <SearchForm initial={s} />
      </div>
      <ListingGrid items={items} />
      <Pagination page={s.page} pages={pages} href={(page) => searchPath({ ...s, page })} />
      {text && (
        <section className="mt-12 rounded-lg bg-gray-100/60 p-5 text-sm">
          <h2 className="font-sans text-base font-semibold">Description de la page</h2>
          <p className="mt-2">{text}</p>
        </section>
      )}
    </div>
  );
}
