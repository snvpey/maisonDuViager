"use client";

import { useState } from "react";
import { photoUrl } from "@/lib/format";
import { browserClient } from "@/lib/supabase/browser";

/** Champ image : envoi dans Supabase Storage, le chemin est transmis au formulaire via un champ caché. */
export function ImageField({ name, initial, label }: { name: string; initial: string | null; label: string }) {
  const [path, setPath] = useState(initial ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setError("");
    if (!file.type.startsWith("image/")) return setError("Choisissez une image (JPEG, PNG ou WebP).");
    if (file.size > 10 * 1024 * 1024) return setError("Image trop lourde : 10 Mo maximum.");
    setBusy(true);
    const p = `site/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() ?? "jpg"}`;
    const { error } = await browserClient().storage.from("photos").upload(p, file, { contentType: file.type });
    setBusy(false);
    if (error) return setError(`Envoi impossible : ${error.message}`);
    setPath(p);
  }

  return (
    <div>
      <p className="mb-1 font-semibold">{label}</p>
      <input type="hidden" name={name} value={path} />
      {path && (
        // eslint-disable-next-line @next/next/no-img-element -- aperçu admin
        <img src={photoUrl(path)} alt="" className="mb-2 aspect-[16/9] w-full max-w-sm rounded object-cover" />
      )}
      <div className="flex flex-wrap gap-2">
        <label className="btn btn-outline cursor-pointer">
          {busy ? "Envoi…" : path ? "Remplacer l'image" : "Choisir une image"}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
        {path && (
          <button type="button" onClick={() => confirm("Retirer cette image ?") && setPath("")} className="btn btn-outline border-red-600 text-red-600">
            Retirer
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-1 font-semibold text-red-600">{error}</p>}
    </div>
  );
}
