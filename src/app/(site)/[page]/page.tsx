import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { FranceMap } from "@/components/FranceMap";
import { ListingGrid } from "@/components/ListingCard";
import { ListingView } from "@/components/ListingView";
import { Pagination } from "@/components/Pagination";
import { Prose } from "@/components/Prose";
import { SearchForm } from "@/components/SearchForm";
import { categoryBySlug, type CategorySlug } from "@/lib/categories";
import { getListing, getPage, getSettings, listListings } from "@/lib/data";
import { euros, listingPath, photoUrl, telHref } from "@/lib/format";
import { publicClient } from "@/lib/supabase/public";

export const revalidate = 3600;
// Pages générées à la première visite puis mises en cache (ISR), purgées à chaque publication depuis l'admin.
export const generateStaticParams = async () => [];

// Toutes les URLs d'origine en « .htm » à la racine :
//   /viager-occupe.htm, /viager-occupe-2.htm      catégorie (+ page)
//   /viager-paris_2949.htm                        fiche annonce
//   /contact.htm, /mentions-legales.htm, ...      pages éditables (table pages)
type Route =
  | { kind: "category"; category: CategorySlug; page: number }
  | { kind: "listing"; ref: string; slug: string }
  | { kind: "content"; path: string };

function route(param: string): Route | null {
  const p = decodeURIComponent(param);
  const cat = /^(viager-libre|viager-occupe|viager-sans-rente|vente-a-terme|nue-propriete)(?:-(\d+))?\.htm$/.exec(p);
  if (cat) return { kind: "category", category: cat[1] as CategorySlug, page: Number(cat[2] ?? 1) };
  const listing = /^viager-(.+)_([^_]+)\.htm$/.exec(p);
  if (listing) return { kind: "listing", slug: listing[1], ref: listing[2] };
  if (/^[a-z0-9-]+\.htm$/.test(p)) return { kind: "content", path: "/" + p };
  return null;
}

async function contentPageByPath(path: string) {
  const { data } = await publicClient().from("pages").select("key").eq("path", path).maybeSingle();
  return data ? getPage(data.key) : null;
}

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = route((await params).page);
  if (!r) return {};
  if (r.kind === "category") {
    const p = await getPage(r.category);
    const suffix = r.page > 1 ? ` — page ${r.page}` : "";
    return {
      title: (p?.meta_title ?? "") + suffix,
      description: p?.meta_description,
      alternates: { canonical: r.page > 1 ? `/${r.category}-${r.page}.htm` : `/${r.category}.htm` },
    };
  }
  if (r.kind === "listing") {
    const l = await getListing(r.ref);
    if (!l) return {};
    const title = `${l.label} ${l.city} - bouquet ${euros(l.bouquet)} - viager ${l.ref}`;
    const description = `Annonce viager ${l.ref}. ${l.label} situé à ${l.city} (${l.postal_code}) avec un bouquet de ${euros(l.bouquet)}${l.rente ? ` + rente de ${euros(l.rente)}/mois` : ""}.`;
    const img = l.listing_photos[0];
    return {
      title,
      description,
      alternates: { canonical: listingPath(l) },
      openGraph: { title, description, url: listingPath(l), images: img ? [photoUrl(img.path)] : undefined },
    };
  }
  const p = await contentPageByPath(r.path);
  return p ? { title: p.meta_title, description: p.meta_description, alternates: { canonical: p.path } } : {};
}

export default async function Page({ params }: Props) {
  const r = route((await params).page);
  if (!r) notFound();
  if (r.kind === "category") return <Category category={r.category} page={r.page} />;
  if (r.kind === "listing") {
    const l = await getListing(r.ref);
    if (!l) notFound();
    if (l.slug !== r.slug) permanentRedirect(listingPath(l));
    return <ListingView l={l} />;
  }
  const p = await contentPageByPath(r.path);
  if (!p) notFound();
  const settings = await getSettings();
  const withForm = p.key === "contact" || p.key === "vendre";
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-semibold">{p.h1}</h1>
      <div className={withForm ? "mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]" : "mt-6 max-w-3xl"}>
        <div>
          {p.body && <Prose text={p.body} className="mb-8 text-lg" />}
          {withForm && (
            <ContactForm
              withPostalCode
              subjects={p.key === "contact" ? ["Demande d'informations", "Vendre en viager", "Acheter en viager", "Webmaster", "Autre(s)"] : undefined}
              defaultSubject={p.key === "vendre" ? "Vendre en viager" : "Demande d'informations"}
            />
          )}
        </div>
        {withForm && (
          <aside className="h-fit rounded-xl bg-green-50 p-6">
            <h2 className="text-xl font-semibold">Nous joindre</h2>
            {settings.phone && (
              <a href={telHref(settings.phone)} className="btn btn-brown mt-4 w-full">
                {settings.phone}
              </a>
            )}
            {settings.estimation_url && (
              <a href={settings.estimation_url} className="btn btn-outline mt-2 w-full">
                Prendre rendez-vous
              </a>
            )}
            <address className="mt-4 not-italic">
              La Maison du Viager
              <br />
              {settings.address}
              <br />
              {settings.postal_code} {settings.city}
            </address>
          </aside>
        )}
      </div>
    </div>
  );
}

async function Category({ category, page }: { category: CategorySlug; page: number }) {
  const [p, { items, pages }] = await Promise.all([getPage(category), listListings({ category, page })]);
  if (page > pages) notFound();
  const href = (n: number) => (n > 1 ? `/${category}-${n}.htm` : `/${category}.htm`);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Fil d'Ariane" className="mb-3 text-sm text-brown-600">
        <Link href="/" className="underline">Accueil</Link> › {categoryBySlug(category)?.label}
      </nav>
      <h1 className="text-4xl font-semibold">{p?.h1}</h1>
      {page === 1 && p?.body && <Prose text={p.body} className="mt-4 max-w-3xl text-lg" />}
      <div className="my-8">
        <SearchForm initial={{ category }} />
      </div>
      <ListingGrid items={items} />
      <Pagination page={page} pages={pages} href={href} />
      <section className="mt-14">
        <h2 className="mb-6 text-2xl font-semibold">{categoryBySlug(category)?.label} par région</h2>
        <FranceMap category={category} />
      </section>
    </div>
  );
}
