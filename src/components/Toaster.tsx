"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const COOKIE = "mdv_flash"; // même nom que FLASH_COOKIE (src/lib/flash.ts)
const DURATION = 5000;

/** Notification de confirmation (connexion, déconnexion, suppression…) déposée par le serveur dans un cookie éphémère. */
export function Toaster() {
  const pathname = usePathname();
  const [toast, setToast] = useState<{ text: string; id: number; leaving: boolean } | null>(null);

  useEffect(() => {
    const raw = document.cookie.split("; ").find((c) => c.startsWith(COOKIE + "="));
    if (!raw) return;
    document.cookie = `${COOKIE}=; Max-Age=0; path=/`;
    const id = Date.now();
    setToast({ text: decodeURIComponent(raw.slice(COOKIE.length + 1)), id, leaving: false });
    const leave = setTimeout(() => setToast((t) => (t?.id === id ? { ...t, leaving: true } : t)), DURATION);
    const remove = setTimeout(() => setToast((t) => (t?.id === id ? null : t)), DURATION + 300);
    return () => {
      clearTimeout(leave);
      clearTimeout(remove);
    };
  }, [pathname]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex justify-center sm:inset-x-auto sm:right-4">
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={
            "pointer-events-auto flex max-w-sm items-start gap-3 rounded-xl border border-green-300 bg-white p-4 shadow-2xl transition duration-300 motion-reduce:transition-none " +
            (toast.leaving ? "translate-y-[-0.75rem] opacity-0 ease-in" : "ease-out starting:translate-y-[-0.75rem] starting:opacity-0")
          }
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 fill-green-600">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.2-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7Z" />
          </svg>
          <p className="font-semibold text-ink">{toast.text}</p>
          <button type="button" onClick={() => setToast({ ...toast, leaving: true })} className="-m-1 ml-auto rounded p-1 text-brown-600 hover:bg-green-50" aria-label="Fermer la notification">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
