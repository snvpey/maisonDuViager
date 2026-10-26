"use server";

import { redirect } from "next/navigation";
import { numOrNull, previewUrl, requireStaff, revalidateSite, str, type ActionState } from "@/lib/admin";
import { categoryBySlug } from "@/lib/categories";
import { listingPath } from "@/lib/format";
import { regionBySlug, regionOfPostalCode } from "@/lib/regions";
import { slugify } from "@/lib/search";

export async function saveListing(_: ActionState, f: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff();
  const id = Number(f.get("id")) || null;
  const intent = str(f, "intent");

  const postal_code = str(f, "postal_code");
  const city = str(f, "city");
  const row = {
    ref: str(f, "ref"),
    category: str(f, "category"),
    label: str(f, "label") || categoryBySlug(str(f, "category"))?.label || "",
    property_kind: str(f, "property_kind") || null,
    city,
    postal_code,
    slug: slugify(str(f, "slug") || city),
    region: str(f, "region") || regionOfPostalCode(postal_code),
    surface: numOrNull(f, "surface"),
    rooms: numOrNull(f, "rooms"),
    bedrooms: numOrNull(f, "bedrooms"),
    floor: str(f, "floor") || null,
    condition: str(f, "condition") || null,
    property_value: numOrNull(f, "property_value"),
    bouquet: numOrNull(f, "bouquet") ?? 0,
    rente: numOrNull(f, "rente") ?? 0,
    age_woman: numOrNull(f, "age_woman"),
    age_man: numOrNull(f, "age_man"),
    description: str(f, "description"),
    video_url: str(f, "video_url") || null,
    featured: f.get("featured") === "on",
    updated_at: new Date().toISOString(),
  };

  if (!/^[\w-]{1,20}$/.test(row.ref)) return { error: "La référence est obligatoire (lettres, chiffres ou tirets, 20 caractères maximum)." };
  if (!categoryBySlug(row.category)) return { error: "Choisissez un type de viager." };
  if (!city) return { error: "La ville est obligatoire." };
  if (!/^\d{5}$/.test(postal_code)) return { error: "Le code postal doit contenir 5 chiffres." };
  if (!regionBySlug(row.region)) return { error: "Région inconnue." };
  const numbers = { surface: "Surface", rooms: "Pièces", bedrooms: "Chambres", property_value: "Valeur du bien", bouquet: "Bouquet", rente: "Rente", age_woman: "Âge femme", age_man: "Âge homme" } as const;
  for (const [k, label] of Object.entries(numbers)) {
    const v = row[k as keyof typeof numbers];
    if (v !== null && (Number.isNaN(v) || v < 0)) return { error: `« ${label} » doit être un nombre positif (ex. 125000).` };
  }
  if (row.video_url && !/^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)\//.test(row.video_url))
    return { error: "La vidéo doit être un lien d'intégration YouTube ou Vimeo commençant par https:// (ex. https://www.youtube.com/embed/…)." };

  // La publication ne change que via les boutons « Publier » / « Retirer du site ». Nouvelle annonce = brouillon.
  const published = intent === "publish" ? true : intent === "unpublish" ? false : undefined;
  const { data, error } = id
    ? await supabase.from("listings").update({ ...row, published }).eq("id", id).select("id, slug, ref, published").single()
    : await supabase.from("listings").insert({ ...row, published: published ?? false }).select("id, slug, ref, published").single();
  if (error) return { error: error.code === "23505" ? `La référence ${row.ref} existe déjà.` : `Enregistrement impossible : ${error.message}` };

  revalidateSite();
  if (intent === "preview") return { ok: "Enregistré. L'aperçu s'ouvre dans un nouvel onglet.", preview: previewUrl(listingPath(data)) };
  if (!id) redirect(`/admin/annonces/${data.id}?cree=1`);
  return { ok: data.published ? "Annonce enregistrée et en ligne." : "Brouillon enregistré (non visible sur le site)." };
}

export async function deleteListing(f: FormData) {
  const { supabase } = await requireStaff();
  const id = Number(f.get("id"));
  const { data: photos } = await supabase.from("listing_photos").select("path").eq("listing_id", id);
  const stored = (photos ?? []).map((p) => p.path).filter((p) => !/^https?:/.test(p));
  if (stored.length) await supabase.storage.from("photos").remove(stored);
  await supabase.from("listings").delete().eq("id", id);
  revalidateSite();
  redirect("/admin/annonces");
}

/** Appelé par le gestionnaire de photos après modification (les écritures passent par la RLS côté navigateur). */
export async function photosChanged() {
  await requireStaff();
  revalidateSite();
}
