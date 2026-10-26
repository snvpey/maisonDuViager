"use client";

import { useActionState, useEffect, useTransition } from "react";
import type { ActionState } from "@/lib/admin";

/**
 * Formulaire admin : envoie l'action serveur sans vider les champs (onSubmit + transition),
 * transmet le bouton cliqué (name="intent") et affiche le résultat en français.
 */
export function AdminForm({ action, children, className = "" }: { action: (s: ActionState, f: FormData) => Promise<ActionState>; children: React.ReactNode; className?: string }) {
  const [state, dispatch] = useActionState(action, {});
  const [pending, start] = useTransition();
  useEffect(() => {
    if (state.preview) window.open(state.preview, "_blank");
  }, [state]);
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const data = new FormData(e.currentTarget, submitter);
        start(() => dispatch(data));
      }}
    >
      {state.error && (
        <p role="alert" className="mb-4 rounded-md border-2 border-red-600 bg-white p-3 font-semibold text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && !pending && (
        <p role="status" className="mb-4 rounded-md bg-green-50 p-3 font-semibold text-green-800">
          {state.ok}{" "}
          {state.preview && (
            <a href={state.preview} target="_blank" className="underline">
              Ouvrir l&apos;aperçu ↗
            </a>
          )}
        </p>
      )}
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {pending && <p role="status" className="mt-2 text-sm text-brown-600">Enregistrement…</p>}
    </form>
  );
}

/** Bouton de suppression avec confirmation. */
export function ConfirmButton({ message, children, className = "btn btn-outline border-red-600 text-red-600", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { message: string }) {
  return (
    <button {...rest} className={className} onClick={(e) => !confirm(message) && e.preventDefault()}>
      {children}
    </button>
  );
}
