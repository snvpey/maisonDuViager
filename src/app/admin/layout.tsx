import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { sessionClient } from "@/lib/supabase/server";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Administration — La Maison du Viager", robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/annonces", label: "Annonces" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/accueil", label: "Page d'accueil" },
  { href: "/admin/pages", label: "Pages et SEO" },
  { href: "/admin/coordonnees", label: "Coordonnées et horaires", admin: true },
  { href: "/admin/utilisateurs", label: "Utilisateurs", admin: true },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle() : { data: null };
  if (!profile) return <main className="min-h-screen bg-gray-100/50">{children}</main>;
  const { count: unread } = await supabase.from("messages").select("id", { count: "exact", head: true }).eq("read", false);

  return (
    <div className="min-h-screen bg-gray-100/50 lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-brown-800 text-white">
        <div className="flex items-center justify-between gap-3 p-4 lg:block">
          <Link href="/admin" className="block rounded bg-white p-2">
            <Image src="/logo-maison-du-viager.png" alt="La Maison du Viager — administration" width={241} height={142} className="mx-auto h-10 w-auto lg:h-14" />
          </Link>
          <p className="text-sm lg:mt-3">
            {user!.email}
            <br />
            <span className="opacity-80">{profile.role === "admin" ? "Administrateur" : "Éditeur"}</span>
          </p>
        </div>
        <nav aria-label="Administration" className="overflow-x-auto px-2 pb-3">
          <ul className="flex gap-1 lg:block">
            {NAV.filter((n) => !n.admin || profile.role === "admin").map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block whitespace-nowrap rounded px-3 py-2.5 hover:bg-white/10">
                  {n.label}
                  {n.href === "/admin/messages" && !!unread && <span className="ml-2 rounded-full bg-green-300 px-2 text-sm font-semibold text-black">{unread}</span>}
                </Link>
              </li>
            ))}
            <li>
              <a href="/" target="_blank" className="block whitespace-nowrap rounded px-3 py-2.5 hover:bg-white/10">
                Voir le site ↗
              </a>
            </li>
            <li>
              <form action={logout}>
                <button className="block w-full whitespace-nowrap rounded px-3 py-2.5 text-left hover:bg-white/10">Se déconnecter</button>
              </form>
            </li>
          </ul>
        </nav>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
