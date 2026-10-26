import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm, ConfirmButton } from "@/components/admin/AdminForm";
import { PhotoManager } from "@/components/admin/PhotoManager";
import { requireStaff } from "@/lib/admin";
import { CATEGORIES } from "@/lib/categories";
import type { Listing } from "@/lib/data";
import { listingPath } from "@/lib/format";
import { REGIONS } from "@/lib/regions";
import { deleteListing, saveListing } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> };

export default async function EditListing({ params, searchParams }: Props) {
  const { supabase } = await requireStaff();
  const { id } = await params;
  const { cree } = await searchParams;
  let l: Partial<Listing> = { published: false, featured: false, listing_photos: [] };
  if (id !== "nouvelle") {
    const { data } = await supabase.from("listings").select("*, listing_photos(*)").eq("id", Number(id)).order("position", { referencedTable: "listing_photos" }).maybeSingle();
    if (!data) notFound();
    l = data;
  }

  const input = (name: keyof Listing, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="mb-1 block font-semibold">{label}</label>
      <input id={name} name={name} defaultValue={(l[name] as string | number | null) ?? ""} className="field" {...props} />
    </div>
  );

  return (
    <div className="max-w-4xl">
      <p><Link href="/admin/annonces" className="text-green-800 underline">← Toutes les annonces</Link></p>
      <h1 className="mt-2 text-3xl font-semibold">{l.id ? `Annonce réf. ${l.ref}` : "Nouvelle annonce"}</h1>
      {l.id && (
        <p className="mt-1">
          {l.published ? "En ligne : " : "Brouillon — "}
          <a href={l.published ? listingPath(l as Listing) : `/api/preview?path=${encodeURIComponent(listingPath(l as Listing))}`} target="_blank" className="text-green-800 underline">
            {l.published ? "voir sur le site ↗" : "aperçu ↗"}
          </a>
        </p>
      )}
      {cree && <p role="status" className="mt-4 rounded-md bg-green-50 p-3 font-semibold text-green-800">Annonce créée. Ajoutez maintenant les photos.</p>}

      <AdminForm action={saveListing} className="mt-6 space-y-6">
        {l.id && <input type="hidden" name="id" value={l.id} />}
        <section className="grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">Informations principales</h2>
          {input("ref", "Référence *", { required: true, pattern: "[\\w-]{1,20}" })}
          <div>
            <label htmlFor="category" className="mb-1 block font-semibold">Type de viager *</label>
            <select id="category" name="category" defaultValue={l.category ?? "viager-occupe"} className="field">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            </select>
          </div>
          {input("label", "Libellé affiché (ex. « Vente à terme occupée »)", { placeholder: "Par défaut : le type" })}
          {input("property_kind", "Nature du bien", { placeholder: "appartement, maison…" })}
          {input("city", "Ville *", { required: true })}
          {input("postal_code", "Code postal *", { required: true, pattern: "\\d{5}", inputMode: "numeric" })}
          <div>
            <label htmlFor="region" className="mb-1 block font-semibold">Région</label>
            <select id="region" name="region" defaultValue={l.region ?? ""} className="field">
              <option value="">Automatique (selon le code postal)</option>
              {REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
            </select>
          </div>
          {input("slug", "Adresse de la page (partie ville)", { placeholder: "Par défaut : la ville" })}
        </section>

        <section className="grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-3">
          <h2 className="text-xl font-semibold sm:col-span-3">Prix</h2>
          {input("bouquet", "Bouquet (€)", { inputMode: "numeric" })}
          {input("rente", "Rente mensuelle (€)", { inputMode: "numeric" })}
          {input("property_value", "Valeur du bien (€)", { inputMode: "numeric" })}
        </section>

        <section className="grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-3">
          <h2 className="text-xl font-semibold sm:col-span-3">Caractéristiques</h2>
          {input("surface", "Surface (m²)", { inputMode: "decimal" })}
          {input("rooms", "Pièces", { inputMode: "numeric" })}
          {input("bedrooms", "Chambres", { inputMode: "numeric" })}
          {input("floor", "Étage")}
          {input("condition", "État")}
          <div />
          {input("age_woman", "Âge femme", { inputMode: "numeric" })}
          {input("age_man", "Âge homme", { inputMode: "numeric" })}
        </section>

        <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold">Description et vidéo</h2>
          <div>
            <label htmlFor="description" className="mb-1 block font-semibold">Description</label>
            <textarea id="description" name="description" rows={12} defaultValue={l.description ?? ""} className="field" />
          </div>
          {input("video_url", "Lien de la visite vidéo (YouTube ou Vimeo, format « embed »)", { type: "url", placeholder: "https://www.youtube.com/embed/…" })}
          <label className="flex items-center gap-3">
            <input type="checkbox" name="featured" defaultChecked={l.featured} className="size-5" /> Mettre à la une sur la page d&apos;accueil
          </label>
        </section>

        <div className="sticky bottom-0 flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow-lg">
          <button name="intent" value="save" className="btn btn-brown">Enregistrer</button>
          <button name="intent" value="preview" className="btn btn-outline">Aperçu</button>
          {!l.published && <button name="intent" value="publish" className="btn btn-primary">Publier</button>}
          {l.published && <button name="intent" value="unpublish" className="btn btn-outline">Retirer du site</button>}
        </div>
      </AdminForm>

      {l.id && (
        <>
          <section className="mt-8 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold">Photos</h2>
            <p className="text-sm text-brown-600">La première photo est la photo principale. Glissez-déposez pour réorganiser (ou utilisez les flèches).</p>
            <PhotoManager listingId={l.id} initial={l.listing_photos ?? []} defaultAlt={`${l.label} à ${l.city} (${l.postal_code})`} />
          </section>
          <form action={deleteListing} className="mt-8">
            <input type="hidden" name="id" value={l.id} />
            <ConfirmButton message={`Supprimer définitivement l'annonce réf. ${l.ref} et ses photos ?`}>Supprimer l&apos;annonce</ConfirmButton>
          </form>
        </>
      )}
    </div>
  );
}
