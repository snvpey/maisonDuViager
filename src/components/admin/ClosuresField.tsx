"use client";

import { useState } from "react";

type Closure = { from: string; to: string; label: string };

export function ClosuresField({ initial }: { initial: Closure[] }) {
  const [rows, setRows] = useState(initial.map((c, i) => ({ ...c, key: i })));
  return (
    <div className="mt-3 space-y-3">
      {rows.map((c, i) => (
        <fieldset key={c.key} className="grid gap-2 rounded-lg border border-gray-100 p-3 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end">
          <legend className="sr-only">Fermeture {i + 1}</legend>
          <label className="text-sm font-semibold">
            Du
            <input type="date" name="closure_from" defaultValue={c.from} required className="field mt-1" />
          </label>
          <label className="text-sm font-semibold">
            Au
            <input type="date" name="closure_to" defaultValue={c.to} required className="field mt-1" />
          </label>
          <label className="text-sm font-semibold">
            Motif
            <input name="closure_label" defaultValue={c.label} placeholder="Congés d'été" className="field mt-1" />
          </label>
          <button type="button" onClick={() => confirm("Supprimer cette fermeture ?") && setRows(rows.filter((r) => r.key !== c.key))} className="btn btn-outline border-red-600 text-red-600">
            Supprimer
          </button>
        </fieldset>
      ))}
      <button type="button" onClick={() => setRows([...rows, { from: "", to: "", label: "", key: Date.now() }])} className="btn btn-outline">
        + Ajouter une fermeture
      </button>
    </div>
  );
}
