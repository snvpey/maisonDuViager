import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/AdminForm";
import { requireStaff } from "@/lib/admin";
import { listingPath } from "@/lib/format";
import { deleteMessage, setRead } from "../actions";

export default async function Message({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireStaff();
  const id = Number((await params).id);
  const { data: m } = await supabase.from("messages").select("*, listings(ref, slug, label, city)").eq("id", id).maybeSingle();
  if (!m) notFound();
  // Ouvrir un message le marque comme lu.
  if (!m.read) await supabase.from("messages").update({ read: true }).eq("id", id);
  const listing = m.listings as { ref: string; slug: string; label: string; city: string } | null;
  return (
    <div className="max-w-3xl">
      <p><Link href="/admin/messages" className="text-green-800 underline">← Tous les messages</Link></p>
      <h1 className="mt-2 text-2xl font-semibold">{m.subject || "(sans objet)"}</h1>
      <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-2 rounded-xl bg-white p-5 shadow-sm">
        <dt className="text-brown-600">Reçu le</dt>
        <dd>{new Date(m.created_at).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" })}</dd>
        <dt className="text-brown-600">Nom</dt>
        <dd>{m.name}</dd>
        <dt className="text-brown-600">E-mail</dt>
        <dd><a href={`mailto:${m.email}`} className="text-green-800 underline">{m.email}</a></dd>
        {m.phone && (
          <>
            <dt className="text-brown-600">Téléphone</dt>
            <dd><a href={`tel:${m.phone}`} className="text-green-800 underline">{m.phone}</a></dd>
          </>
        )}
        {m.postal_code && (
          <>
            <dt className="text-brown-600">Code postal</dt>
            <dd>{m.postal_code}</dd>
          </>
        )}
        {listing && (
          <>
            <dt className="text-brown-600">Annonce</dt>
            <dd><a href={listingPath(listing)} target="_blank" className="text-green-800 underline">Réf. {listing.ref} — {listing.label} {listing.city} ↗</a></dd>
          </>
        )}
      </dl>
      <div className="mt-4 whitespace-pre-line rounded-xl bg-white p-5 text-lg shadow-sm">{m.message}</div>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re : " + (m.subject || "votre message"))}`} className="btn btn-brown">Répondre par e-mail</a>
        <form action={setRead}>
          <input type="hidden" name="id" value={m.id} />
          <input type="hidden" name="read" value="0" />
          <button className="btn btn-outline">Marquer comme non lu</button>
        </form>
        <form action={deleteMessage}>
          <input type="hidden" name="id" value={m.id} />
          <ConfirmButton message="Supprimer définitivement ce message ?">Supprimer</ConfirmButton>
        </form>
      </div>
    </div>
  );
}
