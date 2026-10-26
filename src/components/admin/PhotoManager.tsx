"use client";

import { useState } from "react";
import { photosChanged } from "@/app/admin/annonces/actions";
import type { Photo } from "@/lib/data";
import { photoUrl } from "@/lib/format";
import { browserClient } from "@/lib/supabase/browser";

const MAX_MB = 10;

/** Photos d'une annonce : envoi, glisser-déposer, flèches (clavier), texte alternatif, suppression. */
export function PhotoManager({ listingId, initial, defaultAlt }: { listingId: number; initial: Photo[]; defaultAlt: string }) {
  const [photos, setPhotos] = useState(initial);
  const [dragged, setDragged] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const sb = browserClient();

  async function run(label: string, job: () => Promise<void>) {
    setError("");
    setStatus(label);
    try {
      await job();
      await photosChanged();
      setStatus("Modifications enregistrées.");
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : "Erreur inconnue.");
    }
  }

  const upload = (files: FileList) =>
    run("Envoi des photos…", async () => {
      const added: Photo[] = [];
      for (const [i, file] of [...files].entries()) {
        if (!file.type.startsWith("image/")) throw new Error(`« ${file.name} » n'est pas une image.`);
        if (file.size > MAX_MB * 1024 * 1024) throw new Error(`« ${file.name} » dépasse ${MAX_MB} Mo.`);
        const path = `listings/${listingId}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() ?? "jpg"}`;
        const up = await sb.storage.from("photos").upload(path, file, { contentType: file.type });
        if (up.error) throw new Error(`Envoi impossible de « ${file.name} » : ${up.error.message}`);
        const { data, error } = await sb
          .from("listing_photos")
          .insert({ listing_id: listingId, path, alt: `${defaultAlt} — photo ${photos.length + i + 1}`, position: photos.length + i })
          .select()
          .single();
        if (error) throw new Error(error.message);
        added.push(data);
      }
      setPhotos((p) => [...p, ...added]);
    });

  const reorder = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setPhotos(next);
    return run("Enregistrement de l'ordre…", async () => {
      const results = await Promise.all(next.map((p, position) => sb.from("listing_photos").update({ position }).eq("id", p.id)));
      const failed = results.find((r) => r.error);
      if (failed?.error) throw new Error(failed.error.message);
    });
  };

  const remove = (p: Photo) => {
    if (!confirm("Supprimer définitivement cette photo ?")) return;
    return run("Suppression…", async () => {
      const { error } = await sb.from("listing_photos").delete().eq("id", p.id);
      if (error) throw new Error(error.message);
      if (!/^https?:/.test(p.path)) await sb.storage.from("photos").remove([p.path]);
      setPhotos((all) => all.filter((x) => x.id !== p.id));
    });
  };

  const saveAlt = (p: Photo, alt: string) =>
    alt !== p.alt &&
    run("Enregistrement…", async () => {
      const { error } = await sb.from("listing_photos").update({ alt }).eq("id", p.id);
      if (error) throw new Error(error.message);
      setPhotos((all) => all.map((x) => (x.id === p.id ? { ...x, alt } : x)));
    });

  return (
    <div className="mt-4">
      <label className="btn btn-primary cursor-pointer">
        + Ajouter des photos
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => e.target.files?.length && upload(e.target.files).then(() => (e.target.value = ""))} />
      </label>
      <p className="mt-2 text-sm text-brown-600">JPEG, PNG ou WebP, {MAX_MB} Mo maximum par photo.</p>
      <p role="status" className="mt-2 min-h-6 text-sm text-green-800">{status}</p>
      {error && <p role="alert" className="mt-2 font-semibold text-red-600">{error}</p>}
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p, i) => (
          <li
            key={p.id}
            draggable
            onDragStart={() => setDragged(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => dragged !== null && reorder(dragged, i)}
            onDragEnd={() => setDragged(null)}
            className={"rounded-lg border-2 bg-white p-2 " + (dragged === i ? "border-green-600 opacity-50" : "border-gray-100")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- aperçu admin, pas besoin d'optimisation */}
            <img src={photoUrl(p.path)} alt="" className="aspect-[4/3] w-full cursor-move rounded object-cover" />
            <p className="mt-1 text-sm font-semibold">{i === 0 ? "Photo principale" : `Photo ${i + 1}`}</p>
            <label className="mt-1 block text-sm">
              Description (texte alternatif)
              <input defaultValue={p.alt} onBlur={(e) => saveAlt(p, e.target.value.trim())} className="field mt-1 text-sm" />
            </label>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => reorder(i, i - 1)} disabled={i === 0} className="btn btn-outline min-w-11 px-2" aria-label="Déplacer avant">←</button>
              <button type="button" onClick={() => reorder(i, i + 1)} disabled={i === photos.length - 1} className="btn btn-outline min-w-11 px-2" aria-label="Déplacer après">→</button>
              <button type="button" onClick={() => remove(p)} className="btn btn-outline ml-auto border-red-600 px-3 text-red-600">Supprimer</button>
            </div>
          </li>
        ))}
      </ol>
      {!photos.length && <p className="mt-4 text-brown-600">Aucune photo pour le moment.</p>}
    </div>
  );
}
