# Audit — la-maison-du-viager.fr

Audit réalisé le 26/10/2026 sur https://www.la-maison-du-viager.fr/

- **Commerce** : La Maison du Viager — agence immobilière spécialisée viager (BM FINANCE SARL, Paris 12e).
- **Secteur** : immobilier / viager (schema.org `RealEstateAgent`).
- **Action principale** : appeler un conseiller / contacter pour une annonce ; rechercher un bien.
- **Techno actuelle** : site PHP sur mesure (agence Outil Gestion Pro), jQuery, pas de balise `viewport` → **non responsive**.

Légende : `[x]` à reproduire dans la refonte, `[x]` reproduit et vérifié.

---

## 1. Pages et URLs

| Page | URL | Title | Meta description | H1 |
|---|---|---|---|---|
| [x] Accueil | `/` | Vendre et acheter en viager | Besoin de vendre ou d'acheter en Viager ? Découvrez les annonces du Leader Viager en France. Contactez directement nos experts Viager au: 01.83.80.26.00 | ACHETER ET VENDRE EN VIAGER SUR LA-MAISON-DU-VIAGER.FR |
| [x] Viager libre | `/viager-libre.htm` (+ `/viager-libre-{n}.htm`, 10 pages) | Viager libre \| Annonces | Découvrez tous nos biens immobiliers (maisons et appartements) en viager libre que vous propose le site La-maison-du-viager.fr | Viager libre |
| [x] Viager occupé | `/viager-occupe.htm` (+ `-{n}.htm`, 40 pages) | Viager occupé \| Annonces | Découvrez notre sélection de biens immobiliers en viager occupé présents sur toute la France. | Viager occupé |
| [x] Viager sans rente | `/viager-sans-rente.htm` (1 page, 7 annonces) | Viager sans rente \| Annonces | Toutes les annonces immobilières sur le viager sans rente pour toute la France. | Viager sans rente |
| [x] Vente à terme | `/vente-a-terme.htm` (+ `-{n}.htm`, 3 pages) | Vente à terme \| Annonces | Découvrez toutes les annonces de ventes à terme de La-maison-du-viager.fr | Vente à terme |
| [x] Nue propriété | `/nue-propriete.htm` (+ `-{n}.htm`, 15 pages) | Nue propriété \| Annonces | Consultez la liste des biens immobiliers en nue propriété, que vous propose le site La-maison-du-viager.fr | Nue Propriété |
| [x] Fiche annonce | `/viager-{ville}_{ref}.htm` (ex. `/viager-paris_2949.htm`) | `Viager occupé paris - bouquet 100 000€ - viager 2949` | `Annonce viager 2949. Viager occupé situé à paris avec un bouquet de 100000€ + rente de 10000€/mois.` | idem title |
| [x] Recherche par région | `/recherche/{region}/viager.htm` (19 régions) | `Recherche viager ile de france` | Texte généré : nb de biens, villes, fourchette bouquet/rente | idem |
| [x] Recherche filtrée | `/recherche/{region}/{type}_{ville}_bouquet-{min}-{max}_rente-{min}-{max}.htm` ; `/recherche/viager_{ville}.htm` | — | — | — |
| [x] Contact | `/contact.htm` | Contacter la maison du viager | Besoin d'informations ou de conseils sur le viager ? Contactez nos experts viager au 01 71 23 40 36 ou depuis le formulaire de contact. | Contacter la maison du viager |
| [x] Liens du net | `/liens-du-net.htm` | Liens du net - La-maison-du-viager.fr | — | Liens du net |
| [x] Mentions légales | `/mentions-legales.htm` | Mentions légales de LaMaisonDuViager | — | Mentions légales |
| [x] ~~Conditions générales~~ | `/conditions-generales.htm` | **404** sur l'ancien site → **301 vers `/mentions-legales.htm`** | | |

Régions (slugs) : auvergne-rhone-alpes, bourgogne-franche-comte, bretagne, centre-val-de-loire, corse, grand-est, guadeloupe, guyane, hauts-de-france, ile-de-france, la-reunion, martinique, mayotte, normandie, nouvelle-aquitaine, occitanie, outre-mer, pays-de-la-loire, provence-alpes-cote-d-azur.

## 2. Fonctionnalités

- [x] **Menu principal** : Accueil, Viager libre, Viager occupé, Viager sans rente, Vente à terme, Nue propriété, Contact.
- [x] **Bandeau téléphone** « Réseau national 01.43.43.43.77 — coût d'un appel local » (image cliquable vers `/contact.htm`).
- [x] **Slider d'accueil** : 6 annonces en vedette (photo + « TYPE VILLE - BOUQUET x€ - RENTE y€ »). Présent aussi en haut de chaque page catégorie (6 annonces de la catégorie).
- [x] **Grille d'annonces** : 9 cartes/page (type + CP + ville, photo, badge type, bouquet, rente).
- [x] **Pagination** : Début / Page suivante / Fin + numéros (`/{categorie}-{n}.htm`).
- [x] **Texte explicatif par catégorie** (« Description du viager libre », etc.) avec liens croisés vers les autres catégories.
- [x] **Moteur de recherche rapide** (bloc latéral, toutes pages) : champ « Ville, Région ou dpt » → `/recherche/viager_{ville}.htm`.
- [x] **Recherche détaillée** : type de bien (6), région (19), bouquet min/max, rente mensuelle min/max → URL SEO `/recherche/...htm`. Entrée clavier = lancer.
- [x] **Carte de France cliquable** (image map, 13 régions métropole) avec nombre d'annonces au survol.
- [x] **Liste « Recherche par région »** (19 liens).
- [x] **Texte SEO auto-généré** sur les pages région (« Description de la page » + date de publication).
- [x] **Fiche annonce** :
  - [x] photo principale + vignettes (galerie, 4 photos sur l'exemple) ;
  - [x] emplacement « visite vidéo » (« aucune visite vidéo » si absente) ;
  - [x] encart Bouquet / Rente (€/mois) + bouton « Contacter un conseiller » (ancre `#conseiller`) ;
  - [x] tableau détails : Type, Surface habitable, Nb pièces, Nb chambres, Étage, État, Valeur du bien, Bouquet, Rente, Âge femme, Âge homme, Réf ;
  - [x] description longue (texte libre) ;
  - [x] **formulaire de contact par annonce** (E-mail, Tél, Nom, Sujet, Message ; honeypot `website` ; jeton CSRF `token`) ;
  - [x] **plan Google Maps** (iframe embed, ville seulement) + lien « Agrandir le plan ».
- [x] **Formulaire de contact général** (`/contact.htm`) : E-mail, Tél, Nom, Code postal, Objet (Demande d'informations / Webmaster / Autre(s)), Message ; honeypot + token.
- [x] **Coordonnées** : 53 rue du Sahel, 75012 Paris — 01 71 23 40 36.
- [x] **Pied de page** : menu + Liens du net + Mentions légales.
- [x] **Google Analytics** (GA4 `G-PDYN3321VW` + anciens `ga.js` / `analytics.js` UA) — **sans bandeau cookies** (non conforme RGPD).
- Pas de : newsletter, paiement, réseaux sociaux, réservation en ligne, espace client, formulaire « vendre mon bien » dédié, simulateur de viager.

## 3. Contenu

- **Annonces** : ~600–700 actives estimées (viager occupé 40 p., nue propriété 15 p., viager libre 10 p., vente à terme 3 p., sans rente 7) × 9. Les compteurs de la carte (IDF 1 370, PACA 556, N.-Aquitaine 174, Occitanie 117, ARA 42, Normandie 37, BFC 37, Hauts-de-France 15, Corse 14, Bretagne 13, Centre 18, PDL 12, Grand-Est 6) semblent inclure des annonces archivées.
- **Photos annonces** : `/img/viager/{id}/full/...jpg` et `/mini/...jpg`, nommage SEO (`appartement-viager-75006-paris-ref-2949-photo-34753-0.jpg`). Alt vides sur les fiches.
- **Textes éditoriaux** : 5 descriptions de catégorie (reprises dans le site actuel, à conserver mot pour mot puis relire — fautes : « ne peux pas », « instutionnel », « apres »).
- **Liens du net** : Printimmo, Annuaire.pro Immobilier, Classement des meilleurs sites.
- **Mentions légales** : BM FINANCE SARL capital 10 000 €, gérant M. Benjamin Mabille, siège 27 av. de l'Opéra 75001 Paris, établissement secondaire 53 rue du Sahel 75012 Paris, carte T n° 08-048, SIRET 450 419 080 00053, NAF 6831Z. Email et téléphone **vides**, CNIL « ... », hébergeur **absent**.

## 4. SEO

- [x] Title / meta description par page : présents (voir tableau). Accueil title court.
- [x] H1 unique par page : oui.
- [x] Données structurées : **aucune** (pas de JSON-LD).
- [x] Open Graph / Twitter : **aucun**.
- [x] Canonical : **absent**.
- [x] `sitemap.xml` : 9 URLs statiques en `http://`, inclut une 404 (`conditions-generales.htm`), **aucune annonce ni région**.
- [x] `robots.txt` : `Disallow: /ajax/ /cache/ /scripts/` + blocage d'une trentaine de bots (Semrush, Ahrefs, MJ12, DotBot, BLEXBot…). Pas de ligne `Sitemap:`.
- Images : alts génériques ou vides.

## 5. Identité visuelle

- **Logo** : `/img/design/logo-maison-du-viager.png` (241×142, PNG, fond blanc) — feuilles de vigne vertes + « LA MAISON DU VIAGER » brun. Favicon `/favicon.png` (16×16). Bandeau téléphone `/img/design/contacter-la-maison-du-viager.png` (335×90). **Pas de version SVG/vectorielle** → TODO.
- **Palette** (extraite de `common.css` et du logo) :

| Rôle | Hex |
|---|---|
| Vert principal (titres, h1, boutons) | `#749B00` |
| Vert hover | `#82AD00` |
| Vert clair (menu, logo feuilles) | `#9FC96A` (logo : `#9FC869`) |
| Brun fond de page | `#633735` |
| Brun logo (texte) | `#785F48` |
| Gris fond | `#E8E8E8` |
| Gris bordure | `#C1C1C1` |
| Bleu (liens secondaires) | `#96B4D7`, `#B9CDE6` |
| Rouge (erreurs) | `#CD1F1F` |

- **Police** : Verdana (système), aucune webfont.

## 6. Incohérences à faire trancher par le gérant

- **3 numéros différents** : 01.43.43.43.77 (bandeau + fiches), 01.83.80.26.00 (meta accueil), 01 71 23 40 36 (contact). → TODO.
- Adresse : « rue de Sahel » (contact) vs « rue du Sahel » (mentions).
- `/conditions-generales.htm` en 404 mais dans le sitemap.
- Alt des photos « Viager occupE PARIS » alors que le bien est à Sainte-Hélène (71390) : données ville/photo incohérentes dans le slider.

---

## 7. Correspondance dans la refonte (vérifiée le 26/10/2026, build de production local)

| Élément d'origine | Refonte | Vérifié |
|---|---|---|
| URLs `.htm` (accueil, 5 catégories + pages `-{n}`, fiches, régions, recherches, contact, liens, mentions) | Mêmes URLs (`src/app/(site)/[page]`, `src/app/(site)/recherche/[...parts]`) | 30 URLs testées : 200 / 404 attendus |
| `/conditions-generales.htm` (404) | Redirection 301 vers `/mentions-legales.htm` | ✓ |
| Fiche avec mauvais nom de ville dans l'URL | Redirection 301 vers l'URL canonique | ✓ |
| Bandeau téléphone | Bouton « Appeler » dans l'en-tête + barre fixe « Appeler / Écrire » sur mobile | ✓ |
| Slider d'accueil | Carrousel « À la une » (annonces cochées « à la une » dans l'admin, 6 reprises du site d'origine) | ✓ |
| Grille 9 annonces + pagination Début / Suivante / Fin | Identique (9 par page pour garder les URLs `-40.htm`) | ✓ |
| Recherche rapide + détaillée (Entrée = lancer) | Formulaire unique, critères détaillés repliables, même format d'URL | ✓ tests unitaires `npm test` |
| Carte de France cliquable | SVG accessible au clavier, polygones repris de l'image map, compteurs réels | ✓ |
| Texte « Description de la page » des recherches | Généré (types, villes, fourchettes bouquet/rente) | ✓ |
| Fiche : galerie, vidéo, tableau, description, formulaire, plan | Tous présents ; plan Google Maps chargé au clic (RGPD) | ✓ |
| Formulaires (honeypot + jeton) | Validation serveur, pot de miel, 5 messages / 10 min / IP, protection CSRF native des Server Actions | ✓ |
| Google Analytics sans consentement | Chargé seulement après « Accepter » (identifiant à saisir dans l'admin ; vide sur la démo) | ✓ |
| Données importées | 611 annonces, 3 116 photos (compteurs par catégorie identiques au site d'origine) | ✓ |
| Ajouts | JSON-LD `RealEstateAgent` + `RealEstateListing`, Open Graph, canonical, sitemap complet, page « Vendre en viager », confidentialité, honoraires, 404 | ✓ |
