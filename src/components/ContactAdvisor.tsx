"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { sendWithAccount } from "@/app/actions";
import { browserClient } from "@/lib/supabase/browser";

type Profile = { first_name: string; last_name: string; email: string; phone: string; default_message: string };

/**
 * « Contacter un conseiller » sur une fiche.
 * Visiteur : lien vers le formulaire en bas de page.
 * Client connecté : le bouton s'ouvre en deux choix (« Avec mon compte » / « Manuellement »).
 */
export function ContactAdvisor({ listingId, listingLabel }: { listingId: number; listingLabel: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [split, setSplit] = useState(false);
  const [opened, setOpened] = useState(0); // nouvelle clé à chaque ouverture : la fenêtre repart vierge
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const sb = browserClient();
    sb.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: c } = await sb.from("customers").select("first_name, last_name, email, phone, default_message").eq("id", data.user.id).maybeSingle();
      setProfile(c);
    });
  }, []);

  const manual = (
    <a href="#conseiller" className="btn btn-primary">
      {split ? "Manuellement" : "Contacter un conseiller"}
    </a>
  );
  if (!profile) return manual;

  if (!split)
    return (
      <button type="button" onClick={() => setSplit(true)} aria-expanded={false} className="btn btn-primary">
        Contacter un conseiller
      </button>
    );

  return (
    <>
      <div role="group" aria-label="Contacter un conseiller" className="grid grid-cols-2 gap-2">
        {/* Apparition en « ease-in » des deux choix (désactivée si l'utilisateur limite les animations) */}
        <button
          type="button"
          onClick={() => {
            setOpened((n) => n + 1);
            dialog.current?.showModal();
          }}
          className="btn btn-brown px-2 transition duration-300 ease-in starting:-translate-x-3 starting:opacity-0 motion-reduce:transition-none"
        >
          Avec mon compte
        </button>
        <a href="#conseiller" className="btn btn-primary px-2 transition duration-300 ease-in starting:translate-x-3 starting:opacity-0 motion-reduce:transition-none">
          Manuellement
        </a>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="advisor-title"
        className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-xl p-0 shadow-2xl transition duration-200 ease-out backdrop:bg-black/50 open:starting:scale-95 open:starting:opacity-0"
      >
        <AccountMessage key={opened} profile={profile} listingId={listingId} listingLabel={listingLabel} onClose={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}

function AccountMessage({ profile, listingId, listingLabel, onClose }: { profile: Profile; listingId: number; listingLabel: string; onClose: () => void }) {
  const id = useId();
  const hasDefault = profile.default_message.length >= 10;
  const [mode, setMode] = useState<"default" | "custom">(hasDefault ? "default" : "custom");
  const [text, setText] = useState(profile.default_message);
  const [result, setResult] = useState<{ ok?: boolean; error?: string }>({});
  const [pending, start] = useTransition();

  const send = () => start(async () => setResult(await sendWithAccount(listingId, mode === "default" ? profile.default_message : text)));

  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 id="advisor-title" className="text-2xl font-semibold">Contacter un conseiller</h2>
        <button type="button" onClick={onClose} className="btn btn-outline min-w-11 px-2" aria-label="Fermer">✕</button>
      </div>
      <p className="mt-1 text-brown-600">{listingLabel}</p>

      {result.ok ? (
        <div className="mt-6">
          <p role="status" className="rounded-md bg-green-50 p-4 font-semibold text-green-800">Message envoyé. Un conseiller vous recontacte rapidement.</p>
          <button type="button" onClick={onClose} className="btn btn-brown mt-4">Fermer</button>
        </div>
      ) : (
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <fieldset className="space-y-3">
            <legend className="sr-only">Message à envoyer</legend>
            <label className={"flex gap-3 rounded-lg border-2 p-3 " + (mode === "default" ? "border-green-600 bg-green-50" : "border-gray-100") + (hasDefault ? "" : " opacity-60")}>
              <input type="radio" name={id + "mode"} checked={mode === "default"} onChange={() => setMode("default")} disabled={!hasDefault} className="mt-1 size-5" />
              <span>
                <strong>Mon message prédéfini</strong>
                <span className="mt-1 block whitespace-pre-line text-sm text-brown-600">
                  {hasDefault ? profile.default_message : <>Aucun message prédéfini. <Link href="/mon-compte" className="underline">Le définir dans mon compte</Link></>}
                </span>
              </span>
            </label>
            <label className={"flex gap-3 rounded-lg border-2 p-3 " + (mode === "custom" ? "border-green-600 bg-green-50" : "border-gray-100")}>
              <input type="radio" name={id + "mode"} checked={mode === "custom"} onChange={() => setMode("custom")} className="mt-1 size-5" />
              <strong>Personnaliser mon message</strong>
            </label>
          </fieldset>
          {mode === "custom" && (
            <div>
              <label htmlFor={id + "text"} className="mb-1 block font-semibold">Votre message</label>
              <textarea id={id + "text"} value={text} onChange={(e) => setText(e.target.value)} rows={5} required minLength={10} autoFocus className="field" />
            </div>
          )}
          <p className="text-sm text-brown-600">
            Envoyé au nom de {profile.first_name} {profile.last_name} ({profile.email}
            {profile.phone && `, ${profile.phone}`}).
          </p>
          {result.error && <p role="alert" className="font-semibold text-red-600">{result.error}</p>}
          <button disabled={pending} className="btn btn-brown w-full">{pending ? "Envoi…" : "Envoyer"}</button>
        </form>
      )}
    </div>
  );
}
