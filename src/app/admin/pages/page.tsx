import Link from "next/link";
import { requireStaff } from "@/lib/admin";

export default async function AdminPages() {
  const { supabase } = await requireStaff();
  const { data } = await supabase.from("pages").select("key, path, label, meta_title, draft").order("label");
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold">Pages et SEO</h1>
      <p className="mt-2 text-brown-600">Textes de chaque page, titre et description affichés dans Google.</p>
      <ul className="mt-6 divide-y divide-gray-100 rounded-xl bg-white shadow-sm">
        {(data ?? []).map((p) => (
          <li key={p.key}>
            <Link href={`/admin/pages/${p.key}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-green-50">
              <span>
                <strong>{p.label}</strong> <span className="text-sm text-brown-600">{p.path}</span>
                <br />
                <span className="text-sm">{p.meta_title}</span>
              </span>
              {p.draft && <span className="rounded bg-green-300 px-2 text-sm font-semibold">Brouillon en cours</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
