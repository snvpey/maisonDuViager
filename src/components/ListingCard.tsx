import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/lib/data";
import { euros, listingPath, photoUrl } from "@/lib/format";

export function ListingCard({ l, priority = false }: { l: Listing; priority?: boolean }) {
  const photo = l.listing_photos[0];
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-gray-100">
        {photo ? (
          <Image src={photoUrl(photo.path)} alt={photo.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" priority={priority} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-brown-600">Photo à venir</div>
        )}
        <span className="absolute left-3 top-3 rounded bg-white px-2 py-0.5 text-sm font-semibold text-brown-800 shadow">{l.label}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-sans text-lg font-semibold text-ink">
          <Link href={listingPath(l)} className="after:absolute after:inset-0">
            {l.city} <span className="font-normal text-brown-600">({l.postal_code})</span>
          </Link>
        </h3>
        <p className="text-sm text-brown-600">
          {[l.property_kind, l.surface && `${l.surface} m²`, l.rooms && `${l.rooms} pièces`].filter(Boolean).join(" · ")}
          {" · "}Réf. {l.ref}
        </p>
        <dl className="mt-auto grid grid-cols-2 gap-2 pt-4 tabular-nums">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-brown-600">Bouquet</dt>
            <dd className="text-xl font-semibold text-brown-800">{euros(l.bouquet)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-brown-600">Rente</dt>
            <dd className="text-xl font-semibold text-brown-800">{l.rente ? `${euros(l.rente)}/mois` : "Sans rente"}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

export function ListingGrid({ items }: { items: Listing[] }) {
  if (!items.length) return <p className="rounded-lg bg-green-50 p-6">Aucune annonce ne correspond à cette recherche pour le moment.</p>;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((l, i) => (
        <ListingCard key={l.id} l={l} priority={i < 3} />
      ))}
    </div>
  );
}
