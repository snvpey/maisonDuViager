// Régions du site actuel (slugs et ordre identiques), avec les polygones de la carte de France
// repris de l'image map d'origine (repère 220×220).
export type Region = { slug: string; name: string; depts: string[]; poly?: string };

export const REGIONS: Region[] = [
  { slug: "auvergne-rhone-alpes", name: "Auvergne-Rhône-Alpes", depts: ["01", "03", "07", "15", "26", "38", "42", "43", "63", "69", "73", "74"], poly: "115,114,124,107,133,109,137,118,144,122,151,118,156,113,161,117,182,113,187,121,190,138,177,142,164,157,166,163,143,161,140,150,128,147,124,154,121,149,113,155,111,145,116,136,117,124" },
  { slug: "bourgogne-franche-comte", name: "Bourgogne-Franche-Comté", depts: ["21", "25", "39", "58", "70", "71", "89", "90"], poly: "121,73,129,70,133,76,143,79,148,75,152,80,154,86,163,86,169,78,185,86,169,113,162,114,156,109,152,115,146,115,140,114,135,106,125,104,122,86,124,78" },
  { slug: "bretagne", name: "Bretagne", depts: ["22", "29", "35", "56"], poly: "5,63,31,56,36,61,51,61,55,67,58,74,57,81,47,81,38,86,11,78,6,72" },
  { slug: "centre-val-de-loire", name: "Centre-Val de Loire", depts: ["18", "28", "36", "37", "41", "45"], poly: "91,62,100,60,105,71,113,72,117,78,118,88,123,101,116,105,113,112,97,113,88,101,81,101,78,95,80,88,87,83,88,73" },
  { slug: "corse", name: "Corse", depts: ["20"], poly: "198,187,208,180,212,175,216,194,210,210,203,207" },
  { slug: "grand-est", name: "Grand Est", depts: ["08", "10", "51", "52", "54", "55", "57", "67", "68", "88"], poly: "141,34,148,29,150,35,199,51,194,70,193,85,188,88,184,81,170,76,163,83,154,82,150,76,143,77,136,77,130,69,130,61,133,49,139,45" },
  { slug: "guadeloupe", name: "Guadeloupe", depts: ["971"] },
  { slug: "guyane", name: "Guyane", depts: ["973"] },
  { slug: "hauts-de-france", name: "Hauts-de-France", depts: ["02", "59", "60", "62", "80"], poly: "99,31,102,14,113,6,139,25,138,32,137,43,130,49,128,57,124,51,105,48" },
  { slug: "ile-de-france", name: "Île-de-France", depts: ["75", "77", "78", "91", "92", "93", "94", "95"], poly: "103,51,122,54,129,60,126,68,121,69,118,74,113,72,107,70,100,58" },
  { slug: "la-reunion", name: "La Réunion", depts: ["974"] },
  { slug: "martinique", name: "Martinique", depts: ["972"] },
  { slug: "mayotte", name: "Mayotte", depts: ["976"] },
  { slug: "normandie", name: "Normandie", depts: ["14", "27", "50", "61", "76"], poly: "49,36,60,36,61,44,81,44,79,36,98,32,101,48,98,54,98,60,86,62,88,71,80,67,74,64,55,64" },
  { slug: "nouvelle-aquitaine", name: "Nouvelle-Aquitaine", depts: ["16", "17", "19", "23", "24", "33", "40", "47", "64", "79", "86", "87"], poly: "65,102,75,98,79,105,85,103,94,116,113,115,114,128,109,145,98,145,87,166,72,170,68,177,72,187,69,196,50,188,51,178,57,118,67,115" },
  { slug: "occitanie", name: "Occitanie", depts: ["09", "11", "12", "30", "31", "32", "34", "46", "48", "65", "66", "81", "82"], poly: "100,147,108,148,111,155,119,151,124,156,129,149,137,153,139,162,146,164,151,170,144,179,125,187,126,202,106,205,72,197,75,184,70,177,74,172,88,170" },
  { slug: "outre-mer", name: "Outre-mer", depts: ["975", "977", "978", "980", "984", "986", "987", "988"] },
  { slug: "pays-de-la-loire", name: "Pays de la Loire", depts: ["44", "49", "53", "72", "85"], poly: "61,67,73,66,80,70,87,73,86,81,79,84,76,96,63,98,65,115,58,114,43,103,39,90,56,83,63,78" },
  { slug: "provence-alpes-cote-d-azur", name: "Provence-Alpes-Côte d'Azur", depts: ["04", "05", "06", "13", "83", "84"], poly: "153,163,168,166,168,159,183,144,191,149,187,154,193,163,202,161,184,186,172,189,146,180,153,174" },
];

export const regionBySlug = (slug: string) => REGIONS.find((r) => r.slug === slug);

/** Département (« 75 », « 20 », « 974 ») d'un code postal. */
export const deptOf = (postalCode: string) => (/^9[78]/.test(postalCode) ? postalCode.slice(0, 3) : postalCode.slice(0, 2));

export const regionOfPostalCode = (postalCode: string) => REGIONS.find((r) => r.depts.includes(deptOf(postalCode)))?.slug ?? "outre-mer";
