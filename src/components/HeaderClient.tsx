"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

/** Menu mobile : se replie dès qu'on choisit une page. */
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => ref.current?.removeAttribute("open");
  return (
    <details ref={ref} className="group xl:hidden">
      <summary className="btn btn-outline cursor-pointer list-none" aria-label="Menu">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 stroke-current" fill="none" strokeWidth="2">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </summary>
      <nav aria-label="Navigation mobile" className="absolute inset-x-0 top-full border-b border-gray-100 bg-white shadow-lg transition duration-200 ease-out starting:-translate-y-2 starting:opacity-0" onKeyDown={(e) => e.key === "Escape" && close()}>
        <ul className="mx-auto max-w-6xl px-4 py-2">
          {links.map((n) => (
            <li key={n.href}>
              <Link href={n.href} onClick={close} className="block rounded-md px-3 py-3 text-lg hover:bg-green-50">
                {n.label}
              </Link>
            </li>
          ))}
          <li>
            <AccountLink onClick={close} className="block rounded-md px-3 py-3 text-lg font-semibold text-green-800 hover:bg-green-50" />
          </li>
        </ul>
      </nav>
    </details>
  );
}

/**
 * Session lue côté navigateur (les pages restent en cache, identiques pour tous) et revérifiée à chaque navigation,
 * car connexion et déconnexion se font côté serveur. null = visiteur ; sinon le prénom (ou le début de l'e-mail pour l'équipe).
 */
function useAccountName() {
  const [name, setName] = useState<string | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    const sb = browserClient();
    const load = async () => {
      const { data } = await sb.auth.getUser(); // vérifié auprès de Supabase, pas seulement le cookie
      if (!data.user) return setName(null);
      const { data: c } = await sb.from("customers").select("first_name").eq("id", data.user.id).maybeSingle();
      setName(c?.first_name ?? data.user.email?.split("@")[0] ?? "Mon compte");
    };
    load();
    const { data } = sb.auth.onAuthStateChange((event) => event !== "INITIAL_SESSION" && load());
    return () => data.subscription.unsubscribe();
  }, [pathname]);
  return name;
}

/** Lien du menu mobile : « Mon compte » ou « Se connecter ». */
export function AccountLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const name = useAccountName();
  return (
    <Link href={name ? "/mon-compte" : "/mon-compte/connexion"} onClick={onClick} className={className}>
      {name ? "Mon compte" : "Se connecter"}
    </Link>
  );
}

/** Pastille en haut à gauche : prénom du visiteur connecté, sinon « Se connecter ». */
export function AccountChip() {
  const name = useAccountName();
  return name ? (
    <Link
      href="/mon-compte"
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-green-300 bg-white py-1 pl-1 pr-3 text-sm font-semibold text-brown-800 transition duration-200 ease-out hover:border-green-600 starting:opacity-0"
    >
      <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-brown-800 text-white">
        {name.charAt(0).toUpperCase()}
      </span>
      <span>
        <span className="sr-only">Mon compte : </span>
        {name}
      </span>
    </Link>
  ) : (
    <Link
      href="/mon-compte/connexion"
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-brown-600 bg-white px-3 py-1 text-sm font-semibold text-brown-800 transition duration-200 ease-out hover:bg-green-50"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-current">
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" />
      </svg>
      Se connecter
    </Link>
  );
}
