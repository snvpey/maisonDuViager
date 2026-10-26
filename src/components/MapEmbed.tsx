"use client";

import { useState } from "react";

/** Google Maps dépose des cookies : la carte n'est chargée qu'au clic (RGPD). */
export function MapEmbed({ city, postalCode, lat, lng }: { city: string; postalCode: string; lat: number | null; lng: number | null }) {
  const [shown, setShown] = useState(false);
  const q = lat != null && lng != null ? `${lat},${lng}` : `${postalCode} ${city}, France`;
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=12&hl=fr&output=embed`;
  const link = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  return (
    <div className="mt-3">
      {shown ? (
        <iframe src={src} title={`Plan : ${city} (${postalCode})`} className="aspect-[16/10] w-full rounded-xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <div className="flex aspect-[16/10] flex-col items-center justify-center gap-3 rounded-xl bg-green-50 p-6 text-center">
          <p>
            {city} ({postalCode}) — localisation approximative (commune).
          </p>
          <button onClick={() => setShown(true)} className="btn btn-outline">
            Afficher la carte Google Maps
          </button>
          <p className="text-sm text-brown-600">Google Maps peut déposer des cookies.</p>
        </div>
      )}
      <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-green-800 underline">
        Agrandir le plan
      </a>
    </div>
  );
}
