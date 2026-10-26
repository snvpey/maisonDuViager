import Link from "next/link";
import { requireStaff } from "@/lib/admin";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { supabase } = await requireStaff();
  const { error } = await searchParams;
  const [listings, unpublished, unread, recent] = await Promise.all([
    supabase.from("listings").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("listings").select("id", { count: "exact", head: true }).eq("published", false),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("read", false),
    supabase.from("messages").select("id, name, subject, created_at, read").order("created_at", { ascending: false }).limit(5),
  ]);
  const tiles = [
    { label: "Annonces en ligne", value: listings.count ?? 0, href: "/admin/annonces" },
    { label: "Brouillons", value: unpublished.count ?? 0, href: "/admin/annonces?statut=brouillon" },
    { label: "Messages non lus", value: unread.count ?? 0, href: "/admin/messages?statut=non-lu" },
  ];
  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-semibold">Tableau de bord</h1>
      {error === "role" && (
        <p role="alert" className="mt-4 rounded border-2 border-red-600 bg-white p-3 text-red-600">
          Cette page est réservée aux administrateurs.
        </p>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="block rounded-xl bg-white p-5 shadow-sm hover:shadow">
              <span className="block text-4xl font-semibold tabular-nums text-brown-800">{t.value}</span>
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/annonces/nouvelle" className="btn btn-primary">+ Nouvelle annonce</Link>
        <Link href="/admin/accueil" className="btn btn-outline">Modifier la page d&apos;accueil</Link>
      </div>
      <h2 className="mt-10 text-xl font-semibold">Derniers messages</h2>
      <ul className="mt-3 divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
        {(recent.data ?? []).map((m) => (
          <li key={m.id}>
            <Link href={`/admin/messages/${m.id}`} className="flex justify-between gap-3 p-4 hover:bg-green-50">
              <span className={m.read ? "" : "font-semibold"}>
                {m.read ? "" : "● "}
                {m.name} — {m.subject || "(sans objet)"}
              </span>
              <time className="shrink-0 text-sm text-brown-600">{new Date(m.created_at).toLocaleDateString("fr-FR")}</time>
            </Link>
          </li>
        ))}
        {!recent.data?.length && <li className="p-4 text-brown-600">Aucun message pour le moment.</li>}
      </ul>
    </div>
  );
}
