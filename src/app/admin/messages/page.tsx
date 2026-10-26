import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import { requireStaff } from "@/lib/admin";

const PER_PAGE = 30;

export default async function AdminMessages({ searchParams }: { searchParams: Promise<{ statut?: string; page?: string }> }) {
  const { supabase } = await requireStaff();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  let q = supabase
    .from("messages")
    .select("id, created_at, name, email, subject, read, listings(ref)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (sp.statut === "non-lu") q = q.eq("read", false);
  const { data, count } = await q;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-semibold">Messages reçus</h1>
      <nav className="mt-4 flex gap-2" aria-label="Filtre">
        <Link href="/admin/messages" aria-current={!sp.statut ? "page" : undefined} className={"btn " + (!sp.statut ? "btn-brown" : "btn-outline")}>Tous</Link>
        <Link href="/admin/messages?statut=non-lu" aria-current={sp.statut ? "page" : undefined} className={"btn " + (sp.statut ? "btn-brown" : "btn-outline")}>Non lus</Link>
      </nav>
      <ul className="mt-4 divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
        {(data ?? []).map((m) => (
          <li key={m.id}>
            <Link href={`/admin/messages/${m.id}`} className="grid gap-1 p-4 hover:bg-green-50 sm:grid-cols-[1fr_auto]">
              <span className={m.read ? "" : "font-semibold"}>
                {!m.read && <span className="mr-2 rounded bg-green-300 px-1.5 text-xs">Non lu</span>}
                {m.name} &lt;{m.email}&gt; — {m.subject || "(sans objet)"}
                {(m.listings as unknown as { ref: string } | null) && <span className="ml-2 text-sm text-brown-600">annonce réf. {(m.listings as unknown as { ref: string }).ref}</span>}
              </span>
              <time className="text-sm text-brown-600">{new Date(m.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</time>
            </Link>
          </li>
        ))}
        {!data?.length && <li className="p-4 text-brown-600">Aucun message.</li>}
      </ul>
      <Pagination page={page} pages={pages} href={(n) => `/admin/messages?${new URLSearchParams({ ...sp, page: String(n) } as Record<string, string>)}`} />
    </div>
  );
}
