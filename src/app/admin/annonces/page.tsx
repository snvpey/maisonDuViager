import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import { requireStaff } from "@/lib/admin";
import { CATEGORIES } from "@/lib/categories";
import { euros } from "@/lib/format";

const PER_PAGE = 30;

type Props = { searchParams: Promise<{ q?: string; statut?: string; type?: string; page?: string }> };

export default async function AdminListings({ searchParams }: Props) {
  const { supabase } = await requireStaff();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  let q = supabase
    .from("listings")
    .select("id, ref, label, city, postal_code, bouquet, rente, published, featured, updated_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (sp.q) q = /^\w+$/.test(sp.q) && /\d/.test(sp.q) ? q.or(`ref.eq.${sp.q},postal_code.like.${sp.q}%`) : q.ilike("city", `%${sp.q.replace(/[%,()]/g, "")}%`);
  if (sp.statut === "brouillon") q = q.eq("published", false);
  if (sp.statut === "en-ligne") q = q.eq("published", true);
  if (sp.type) q = q.eq("category", sp.type);
  const { data, count } = await q;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const href = (n: number) => "/admin/annonces?" + new URLSearchParams({ ...sp, page: String(n) } as Record<string, string>);

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Annonces</h1>
        <Link href="/admin/annonces/nouvelle" className="btn btn-primary">+ Nouvelle annonce</Link>
      </div>
      <form className="mt-6 grid gap-3 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto_auto_auto]">
        <label className="sr-only" htmlFor="q">Rechercher</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="Réf., ville ou code postal" className="field" />
        <label className="sr-only" htmlFor="type">Type</label>
        <select id="type" name="type" defaultValue={sp.type ?? ""} className="field">
          <option value="">Tous les types</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
        <label className="sr-only" htmlFor="statut">Statut</label>
        <select id="statut" name="statut" defaultValue={sp.statut ?? ""} className="field">
          <option value="">Tous les statuts</option>
          <option value="en-ligne">En ligne</option>
          <option value="brouillon">Brouillons</option>
        </select>
        <button className="btn btn-brown">Filtrer</button>
      </form>
      <p className="mt-4 text-brown-600">{count ?? 0} annonce(s)</p>
      <div className="mt-2 overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="border-b border-gray-100 text-sm text-brown-600">
            <tr>
              <th className="p-3">Réf.</th>
              <th className="p-3">Annonce</th>
              <th className="p-3 text-right">Bouquet</th>
              <th className="p-3 text-right">Rente</th>
              <th className="p-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(data ?? []).map((l) => (
              <tr key={l.id} className="hover:bg-green-50">
                <td className="p-3 tabular-nums">{l.ref}</td>
                <td className="p-3">
                  <Link href={`/admin/annonces/${l.id}`} className="font-semibold text-green-800 underline">
                    {l.label} — {l.city} ({l.postal_code})
                  </Link>
                  {l.featured && <span className="ml-2 rounded bg-green-300 px-1.5 text-xs font-semibold">À la une</span>}
                </td>
                <td className="p-3 text-right tabular-nums">{euros(l.bouquet)}</td>
                <td className="p-3 text-right tabular-nums">{euros(l.rente)}</td>
                <td className="p-3">{l.published ? "En ligne" : <strong className="text-red-600">Brouillon</strong>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} href={href} />
    </div>
  );
}
