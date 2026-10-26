import Image from "next/image";
import Link from "next/link";
import { ContactAdvisor } from "@/components/ContactAdvisor";
import { ContactForm } from "@/components/ContactForm";
import { MapEmbed } from "@/components/MapEmbed";
import { categoryBySlug } from "@/lib/categories";
import { getSettings, type Listing } from "@/lib/data";
import { euros, listingPath, photoUrl, SITE_URL, telHref } from "@/lib/format";

export async function ListingView({ l }: { l: Listing }) {
  const settings = await getSettings();
  const cat = categoryBySlug(l.category);
  const details: [string, string | number | null][] = [
    ["Type", l.label],
    ["Bien", l.property_kind],
    ["Surface habitable", l.surface && `${l.surface} m²`],
    ["Nombre de pièces", l.rooms],
    ["Nombre de chambres", l.bedrooms],
    ["Étage", l.floor],
    ["État", l.condition],
    ["Valeur du bien", l.property_value && euros(l.property_value)],
    ["Bouquet", euros(l.bouquet)],
    ["Rente", l.rente ? `${euros(l.rente)}/mois` : "Sans rente"],
    ["Âge femme", l.age_woman && `${l.age_woman} ans`],
    ["Âge homme", l.age_man && `${l.age_man} ans`],
    ["Référence", l.ref],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: `${l.label} ${l.city} — réf. ${l.ref}`,
    url: SITE_URL + listingPath(l),
    image: l.listing_photos.map((p) => photoUrl(p.path)),
    datePosted: l.created_at.slice(0, 10),
    description: l.description.slice(0, 500),
    offers: { "@type": "Offer", price: l.bouquet, priceCurrency: "EUR", availability: "https://schema.org/InStock" },
    contentLocation: { "@type": "Place", address: { "@type": "PostalAddress", postalCode: l.postal_code, addressLocality: l.city, addressCountry: "FR" } },
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      {!l.published && <p className="mb-4 rounded bg-red-600 p-3 font-semibold text-white">Aperçu : cette annonce n&apos;est pas publiée.</p>}
      <nav aria-label="Fil d'Ariane" className="mb-3 text-sm text-brown-600">
        <Link href="/" className="underline">Accueil</Link> ›{" "}
        <Link href={`/${l.category}.htm`} className="underline">{cat?.label}</Link> › Réf. {l.ref}
      </nav>
      <h1 className="text-3xl font-semibold sm:text-4xl">
        {l.label} à {l.city} <span className="text-brown-600">({l.postal_code})</span>
      </h1>
      <p className="mt-1 text-brown-600">Viager réf. {l.ref}{l.surface ? ` · ${l.surface} m²` : ""}{l.rooms ? ` · ${l.rooms} pièces` : ""}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <Gallery l={l} />
          {l.video_url ? (
            <div className="mt-6 aspect-video overflow-hidden rounded-xl">
              <iframe src={l.video_url} title={`Visite vidéo — réf. ${l.ref}`} className="size-full" allowFullScreen loading="lazy" />
            </div>
          ) : (
            <p className="mt-3 text-sm text-brown-600">Aucune visite vidéo pour ce bien.</p>
          )}

          <h2 className="mt-10 text-2xl font-semibold">Détails du viager</h2>
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-gray-100 bg-gray-100 sm:grid-cols-3">
            {details
              .filter(([, v]) => v != null && v !== "")
              .map(([k, v]) => (
                <div key={k} className="bg-white p-3">
                  <dt className="text-sm text-brown-600">{k}</dt>
                  <dd className="font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
          </dl>

          <h2 className="mt-10 text-2xl font-semibold">Description</h2>
          <div className="mt-3 space-y-4 text-lg">
            {l.description
              .split(/\n\s*\n+/)
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} className="whitespace-pre-line">{para}</p>
              ))}
          </div>

          <h2 className="mt-10 text-2xl font-semibold">Localisation du viager</h2>
          <MapEmbed city={l.city} postalCode={l.postal_code} lat={l.lat} lng={l.lng} />

          <section id="conseiller" className="mt-10 scroll-mt-24 rounded-xl border border-gray-100 p-5 sm:p-6">
            <h2 className="text-2xl font-semibold">Envoyer un message pour cette annonce</h2>
            <div className="mt-4">
              <ContactForm listingId={l.id} defaultSubject={`Annonce réf. ${l.ref} — ${l.label} ${l.city}`} />
            </div>
          </section>
        </div>

        <aside className="order-first lg:sticky lg:top-24 lg:order-last lg:h-fit">
          <div className="rounded-xl bg-green-50 p-6">
            <dl className="grid grid-cols-2 gap-4 tabular-nums lg:grid-cols-1">
              <div>
                <dt className="text-sm font-semibold uppercase tracking-wide text-brown-600">Bouquet</dt>
                <dd className="text-2xl font-semibold text-brown-800 sm:text-3xl">{euros(l.bouquet)}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold uppercase tracking-wide text-brown-600">Rente</dt>
                <dd className="text-2xl font-semibold text-brown-800 sm:text-3xl">{l.rente ? <>{euros(l.rente)}<span className="block text-base sm:inline">/mois</span></> : "Sans rente"}</dd>
              </div>
              {l.property_value && (
                <div className="col-span-2 lg:col-span-1">
                  <dt className="text-sm text-brown-600">Valeur du bien</dt>
                  <dd className="font-semibold">{euros(l.property_value)}</dd>
                </div>
              )}
            </dl>
            <div className="mt-5 grid gap-2">
              {settings.phone && (
                <a href={telHref(settings.phone)} className="btn btn-brown">Appeler · {settings.phone}</a>
              )}
              <ContactAdvisor listingId={l.id} listingLabel={`${l.label} à ${l.city} — réf. ${l.ref}`} />
            </div>
          </div>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </article>
  );
}

/** Galerie sans JavaScript : défilement horizontal aimanté + vignettes ancrées. */
function Gallery({ l }: { l: Listing }) {
  const photos = l.listing_photos;
  if (!photos.length) return <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-gray-100 text-brown-600">Photos à venir</div>;
  return (
    <div>
      <ul className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-xl" aria-label="Photos du bien">
        {photos.map((p, i) => (
          <li key={p.id} id={`photo-${i + 1}`} className="relative aspect-[4/3] w-full shrink-0 snap-center bg-gray-100">
            <Image src={photoUrl(p.path)} alt={p.alt || `Photo ${i + 1}`} fill sizes="(min-width:1024px) 720px, 100vw" className="object-cover" priority={i === 0} />
            <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-sm text-white">
              {i + 1}/{photos.length}
            </span>
          </li>
        ))}
      </ul>
      {photos.length > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <li key={p.id} className="shrink-0">
              <a href={`#photo-${i + 1}`} className="relative block h-16 w-20 overflow-hidden rounded-md sm:h-20 sm:w-28" aria-label={`Voir la photo ${i + 1}`}>
                <Image src={photoUrl(p.path)} alt="" fill sizes="112px" className="object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
