// Importe les annonces publiques de www.la-maison-du-viager.fr dans Supabase.
//   node --env-file=.env.local scripts/import-listings.mjs
// Étape 1 : lit le site (1 requête / 300 ms) et met le résultat en cache dans scripts/.cache/listings.json.
// Étape 2 : insère / met à jour les annonces (clé : ref) et remplace leurs photos.
// shortcut: les photos restent des URL du site d'origine (hotlink) ; à copier dans Supabase Storage avant la mise en production.
import * as cheerio from "cheerio";
import { createClient } from "@supabase/supabase-js";
import { regionOfPostalCode } from "../src/lib/regions.ts";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const BASE = "https://www.la-maison-du-viager.fr";
const CACHE = new URL("./.cache/listings.json", import.meta.url);
const CATEGORIES = ["viager-libre", "viager-occupe", "viager-sans-rente", "vente-a-terme", "nue-propriete"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  await sleep(300);
  const res = await fetch(BASE + path, { headers: { "user-agent": "MaisonDuViager-refonte-import/1.0" } });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return cheerio.load(await res.text());
}

const num = (s) => {
  const n = Number(String(s ?? "").replace(/[^\d,]/g, "").replace(",", "."));
  return Number.isFinite(n) && String(s ?? "").match(/\d/) ? n : null;
};

async function scrape() {
  const cards = new Map(); // ref -> infos de la carte
  for (const category of CATEGORIES) {
    for (let page = 1, last = 1; page <= last; page++) {
      const $ = await get(page === 1 ? `/${category}.htm` : `/${category}-${page}.htm`);
      $("a").each((_, a) => {
        const m = new RegExp(`/${category}-(\\d+)\\.htm$`).exec($(a).attr("href") ?? "");
        if (m) last = Math.max(last, Number(m[1]));
      });
      $(".prod").each((_, el) => {
        const href = $(el).find("h3 a").attr("href") ?? "";
        const m = /\/viager-(.+)_([^_/]+)\.htm$/.exec(href);
        if (!m) return;
        const [label, rest] = $(el).find("h3 a").html().split("<br>").map((s) => cheerio.load(s).text().trim());
        const [, postal] = /-\s*(\w+)$/.exec(label) ?? [];
        cards.set(m[2], { ref: m[2], slug: m[1], category, label: label.replace(/\s*-\s*\w+$/, ""), postal_code: postal ?? "", city: rest ?? "" });
      });
      console.log(`${category} p${page}/${last} — ${cards.size} annonces`);
    }
  }

  const $home = await get("/");
  const featured = new Set();
  $home(".slider img").each((_, img) => {
    const m = /_([^_\s]+)\s*$/.exec($home(img).attr("alt") ?? "");
    if (m) featured.add(m[1]);
  });

  const out = [];
  for (const card of cards.values()) {
    try {
      const $ = await get(`/viager-${card.slug}_${card.ref}.htm`);
      const d = {};
      $(".details table tr").each((_, tr) => (d[$(tr).find("th").text().replace(":", "").trim()] = $(tr).find("td").text().trim()));
      const photos = [...new Set($("img").map((_, i) => $(i).attr("src")).get().filter((s) => s.includes("/img/viager/") && !s.includes("noimg")).map((s) => s.replace("/mini/", "/full/")))];
      const map = $("iframe[src*='maps']").attr("src") ?? "";
      const ll = /[?&]ll=([-\d.]+),([-\d.]+)/.exec(map);
      const video = $(".video iframe").attr("src") ?? null;
      const p = $(".details .fright p").first().html() ?? "";
      out.push({
        ...card,
        property_kind: /\/full\/(.+?)-viager-/.exec(photos[0] ?? "")?.[1]?.replace(/-/g, " ") ?? null,
        surface: num(d["Surface Habitable"]),
        rooms: num(d["Nombre de Pièces"]),
        bedrooms: num(d["Nombre de chambres"]),
        floor: d["Etage"] || null,
        condition: d["Etat"] || null,
        property_value: num(d["Valeur du bien"]),
        bouquet: num(d["Bouquet"]) ?? 0,
        rente: num(d["Rente"]) ?? 0,
        age_woman: num(d["Age Femme"]),
        age_man: num(d["Age Homme"]),
        description: cheerio.load(p.replace(/<br\s*\/?>/g, "\n")).text().replace(/[ \t]+/g, " ").replace(/\n /g, "\n").trim(),
        video_url: video,
        // Le site d'origine inverse lat/lng dans le paramètre ll.
        lng: ll ? Number(ll[1]) : null,
        lat: ll ? Number(ll[2]) : null,
        featured: featured.has(card.ref),
        photos,
      });
      console.log(`fiche ${out.length}/${cards.size} — ${card.ref}`);
    } catch (e) {
      console.warn(`ignorée ${card.ref}: ${e.message}`);
    }
  }
  return out;
}

let listings;
if (existsSync(CACHE)) listings = JSON.parse(readFileSync(CACHE, "utf8"));
else {
  listings = await scrape();
  mkdirSync(new URL("./.cache/", import.meta.url), { recursive: true });
  writeFileSync(CACHE, JSON.stringify(listings, null, 1));
}

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
// Les plus anciennes refs d'abord : created_at croissant = ordre d'affichage du site d'origine (plus récentes en tête).
const sorted = [...listings].sort((a, b) => parseInt(a.ref) - parseInt(b.ref) || a.ref.localeCompare(b.ref));
const t0 = Date.now() - sorted.length * 60_000;
for (const [i, { photos, ...l }] of sorted.entries()) {
  const row = { ...l, region: regionOfPostalCode(l.postal_code), created_at: new Date(t0 + i * 60_000).toISOString() };
  const { data, error } = await sb.from("listings").upsert(row, { onConflict: "ref" }).select("id").single();
  if (error) throw new Error(`${l.ref}: ${error.message}`);
  await sb.from("listing_photos").delete().eq("listing_id", data.id);
  const alt = `${l.label} à ${l.city} (${l.postal_code})`;
  if (photos.length) {
    const { error: e2 } = await sb.from("listing_photos").insert(photos.map((path, position) => ({ listing_id: data.id, path, position, alt: `${alt} — photo ${position + 1}` })));
    if (e2) throw new Error(`${l.ref} photos: ${e2.message}`);
  }
}
console.log(`${sorted.length} annonces importées.`);
