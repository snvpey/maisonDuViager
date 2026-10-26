"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

const KEY = "mdv-consent"; // « granted » | « denied »

/** Bandeau RGPD : Google Analytics n'est chargé qu'après acceptation. Lien « #cookies » pour rouvrir le choix. */
export function CookieConsent({ gaId }: { gaId: string }) {
  const [choice, setChoice] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const read = () => {
      try {
        setChoice(localStorage.getItem(KEY));
      } catch {
        setChoice(null);
      }
    };
    read();
    const reopen = () => location.hash === "#cookies" && setChoice(null);
    window.addEventListener("hashchange", reopen);
    return () => window.removeEventListener("hashchange", reopen);
  }, []);

  const decide = (v: "granted" | "denied") => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    setChoice(v);
    if (location.hash === "#cookies") history.replaceState(null, "", location.pathname);
  };

  return (
    <>
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {choice === null && (
        <div role="dialog" aria-label="Cookies" className="fixed inset-x-2 bottom-20 z-50 mx-auto max-w-xl rounded-xl border border-gray-300 bg-white p-5 shadow-2xl sm:bottom-4">
          <p>
            Nous utilisons des cookies de mesure d&apos;audience (Google Analytics) pour améliorer le site. Ils ne sont déposés qu&apos;avec votre accord.{" "}
            <a href="/politique-de-confidentialite.htm" className="underline">En savoir plus</a>
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={() => decide("denied")} className="btn btn-outline flex-1">Refuser</button>
            <button onClick={() => decide("granted")} className="btn btn-brown flex-1">Accepter</button>
          </div>
        </div>
      )}
    </>
  );
}
