import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FranceMap } from "@/components/FranceMap";
import { ListingCard, ListingGrid } from "@/components/ListingCard";
import { Prose } from "@/components/Prose";
import { SearchForm } from "@/components/SearchForm";
import { CATEGORIES } from "@/lib/categories";
import { getPage, getSections, getSettings, listListings, type Section } from "@/lib/data";
import { photoUrl, telHref } from "@/lib/format";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("home");
  return { title: p?.meta_title, description: p?.meta_description, alternates: { canonical: "/" } };
}

export default async function Home() {
  const [sections, page] = await Promise.all([getSections(), getPage("home")]);
  return (
    <>
      {sections.map((s) => (
        <HomeSection key={s.id} s={s} h1={page?.h1} />
      ))}
    </>
  );
}

async function HomeSection({ s, h1 }: { s: Section; h1?: string }) {
  switch (s.kind) {
    case "hero":
      return <Hero s={s} h1={h1} />;
    case "listings": {
      const { items } = await listListings({ limit: 9 });
      return (
        <Block title={s.title}>
          {s.body && <Prose text={s.body} className="mb-6 max-w-3xl" />}
          <ListingGrid items={items} />
          {s.cta_url && (
            <p className="mt-8 text-center">
              <Link href={s.cta_url} className="btn btn-outline">{s.cta_label || "Voir toutes les annonces"}</Link>
            </p>
          )}
        </Block>
      );
    }
    case "categories":
      return (
        <Block title={s.title}>
          {s.body && <Prose text={s.body} className="mb-6 max-w-3xl" />}
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}.htm`} className="flex h-full items-center justify-between gap-2 rounded-lg border-2 border-green-300 px-4 py-4 font-semibold hover:border-green-600 hover:bg-green-50">
                  {c.label} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Block>
      );
    case "regions":
      return (
        <Block title={s.title}>
          {s.body && <Prose text={s.body} className="mb-6 max-w-3xl" />}
          <FranceMap />
        </Block>
      );
    case "sell":
      return <Sell s={s} />;
    default:
      return (
        <Block title={s.title}>
          <Prose text={s.body} className="max-w-3xl" />
          {s.cta_url && <Link href={s.cta_url} className="btn btn-primary mt-4">{s.cta_label}</Link>}
        </Block>
      );
  }
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      {title && <h2 className="mb-6 text-3xl font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

async function Hero({ s, h1 }: { s: Section; h1?: string }) {
  const [{ items: featured }, settings] = await Promise.all([listListings({ featured: true, limit: 6 }), getSettings()]);
  const cover = s.image_path ? photoUrl(s.image_path) : featured[0]?.listing_photos[0] ? photoUrl(featured[0].listing_photos[0].path) : null;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brown-800">
        {cover && <Image src={cover} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-25" />}
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:pb-16 sm:pt-16">
          <h1 className="max-w-3xl text-4xl font-semibold text-white sm:text-5xl">{h1 || s.title}</h1>
          {s.body && <p className="mt-3 max-w-2xl text-lg text-white">{s.body}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {settings.phone && (
              <a href={telHref(settings.phone)} className="btn btn-primary">
                Appeler un conseiller · {settings.phone}
              </a>
            )}
            {s.cta_url && (
              <Link href={s.cta_url} className="btn border-2 border-white text-white hover:bg-white/10">
                {s.cta_label}
              </Link>
            )}
          </div>
          <div className="mt-6 max-w-4xl">
            <SearchForm />
          </div>
        </div>
      </section>
      {featured.length > 0 && (
        <section aria-label="Annonces à la une" className="mx-auto max-w-6xl px-4 pt-10">
          <h2 className="mb-4 text-2xl font-semibold">À la une</h2>
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
            {featured.map((l) => (
              <li key={l.id} className="w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]">
                <ListingCard l={l} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Sell({ s }: { s: Section }) {
  return (
    <section className="bg-green-50">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold">{s.title}</h2>
          <Prose text={s.body} className="mt-4 text-lg" />
          {s.cta_url && <Link href={s.cta_url} className="btn btn-brown mt-2">{s.cta_label}</Link>}
        </div>
        {s.image_path && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image src={photoUrl(s.image_path)} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}
