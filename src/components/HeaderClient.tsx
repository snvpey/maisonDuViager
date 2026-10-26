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
      <nav aria-label="Navigation mobile" className="absolute inset-x-0 top-full border-b border-gray-100 bg-white shadow-lg" onKeyDown={(e) => e.key === "Escape" && close()}>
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

/** « Mon compte » ou « Se connecter » selon la session (lu côté navigateur pour garder les pages en cache). */
export function AccountLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const [logged, setLogged] = useState(false);
  const pathname = usePathname(); // revérifie après chaque navigation (connexion/déconnexion faites côté serveur)
  useEffect(() => {
    const sb = browserClient();
    sb.auth.getUser().then(({ data }) => setLogged(!!data.user)); // vérifié auprès de Supabase, pas seulement le cookie
    const { data } = sb.auth.onAuthStateChange((event, session) => event !== "INITIAL_SESSION" && setLogged(!!session));
    return () => data.subscription.unsubscribe();
  }, [pathname]);
  return (
    <Link href={logged ? "/mon-compte" : "/mon-compte/connexion"} onClick={onClick} className={className}>
      {logged ? "Mon compte" : "Se connecter"}
    </Link>
  );
}
