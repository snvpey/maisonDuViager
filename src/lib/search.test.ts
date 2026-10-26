import assert from "node:assert/strict";
import { test } from "node:test";
import { regionOfPostalCode } from "./regions";
import { parseSearch, searchPath } from "./search";

test("parse les URLs de recherche du site d'origine", () => {
  assert.deepEqual(parseSearch(["ile-de-france", "viager.htm"]), { page: 1, region: "ile-de-france" });
  assert.deepEqual(parseSearch(["viager_paris-p2.htm"]), { page: 2, q: "paris" });
  assert.deepEqual(parseSearch(["ile-de-france", "viager-occupe_paris_bouquet-0-200000_rente-100-900.htm"]), {
    page: 1,
    region: "ile-de-france",
    category: "viager-occupe",
    q: "paris",
    bouquet: [0, 200000],
    rente: [100, 900],
  });
  assert.equal(parseSearch(["region-inconnue", "viager.htm"]), null);
  assert.equal(parseSearch(["type-inconnu.htm"]), null);
  assert.equal(parseSearch(["viager.html"]), null);
});

test("searchPath produit des URLs relisibles par parseSearch", () => {
  const s = { region: "occitanie", category: "nue-propriete" as const, q: "Saint-Tropez", bouquet: [10, 0] as [number, number], page: 3 };
  const path = searchPath(s);
  assert.equal(path, "/recherche/occitanie/nue-propriete_saint-tropez_bouquet-10-0-p3.htm");
  assert.deepEqual(parseSearch(path.split("/").slice(2)), { ...s, q: "saint-tropez" });
  assert.equal(searchPath({}), "/recherche/viager.htm");
});

test("région déduite du code postal", () => {
  assert.equal(regionOfPostalCode("75012"), "ile-de-france");
  assert.equal(regionOfPostalCode("20137"), "corse");
  assert.equal(regionOfPostalCode("97400"), "la-reunion");
  assert.equal(regionOfPostalCode("83990"), "provence-alpes-cote-d-azur");
});
