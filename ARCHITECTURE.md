# Comment fonctionne le site — guide technique

Ce document explique le code de la refonte de La Maison du Viager : le stack, les services externes, l'organisation des fichiers et le parcours d'une requête. Pour installer et déployer, voir [README.md](README.md).

---

## 1. Vue d'ensemble

```
 Visiteur ──► Vercel (Next.js) ──► Supabase (Postgres + Auth + Storage)
                 │                         ▲
                 │ formulaire de contact   │ annonces, pages, réglages, messages, photos
                 ├──► Resend (e-mail à l'agence, facultatif)
                 └──► Google Analytics (seulement après accord cookies, facultatif)

 Gérant ──► /admin (même application Next.js) ──► Supabase (avec sa session)
```

- **Le site public** lit ses données dans Supabase et les met en cache (une page générée sert à tous les visiteurs pendant 1 h, ou jusqu'à la prochaine modification dans l'admin).
- **L'admin** est dans la même application, sous `/admin`. Il écrit dans Supabase avec la session de l'utilisateur connecté ; la base vérifie elle-même ses droits.
- **Aucun serveur à gérer** : Vercel exécute le code, Supabase héberge la base.

---

## 2. Stack technique

| Brique | Rôle | Pourquoi |
|---|---|---|
| **Next.js 15** (App Router) | Framework React : génère les pages côté serveur, gère les routes, le cache, les formulaires (Server Actions) | Pages rapides et bien référencées (HTML complet envoyé à Google), cache et revalidation intégrés |
| **React 19** | Bibliothèque d'interface | Composants réutilisables (carte d'annonce, formulaire…) |
| **TypeScript** | JavaScript typé | Détecte les erreurs avant l'exécution |
| **Tailwind CSS 4** | Styles par classes utilitaires | Palette de la marque définie une seule fois (`src/app/globals.css`) |
| **@supabase/supabase-js**, **@supabase/ssr** | Clients pour parler à Supabase depuis le serveur et le navigateur | Officiels ; `ssr` gère la session dans les cookies |
| **next/image** | Optimisation des images | Redimensionne, convertit en AVIF/WebP, charge à la demande |
| **next/font** | Polices Figtree et Source Serif 4 | Polices hébergées avec le site, sans appel à Google côté visiteur |
| **cheerio** (dev) | Lecture du HTML de l'ancien site | Utilisé seulement par le script d'import |
| **tsx** (dev) | Lance les tests TypeScript | `npm test` |
| **Supabase CLI** (dev) | Base locale (Docker), migrations, déploiement du schéma | `npx supabase …` |

---

## 3. Les services externes

### Supabase — base de données, comptes, fichiers

Supabase est un service hébergé qui fournit une base **PostgreSQL** et des briques autour d'elle :

| Brique Supabase | Utilisation ici |
|---|---|
| **Database** (Postgres) | Toutes les données : annonces, photos (liste), pages, sections de l'accueil, réglages, messages, profils |
| **Auth** | Comptes de l'admin (e-mail + mot de passe). Les visiteurs n'ont pas de compte |
| **Storage** | Bucket public `photos` : photos ajoutées depuis l'admin et images de l'accueil |
| **API REST** (PostgREST) | Le code interroge la base via `supabase-js`, pas en SQL direct |
| **RLS** (Row Level Security) | Règles dans la base qui décident qui peut lire/écrire chaque ligne (voir §6) |

Deux clés :
- **anon / publishable** (publique) : utilisée par le site et le navigateur. Ne donne que les droits prévus par la RLS.
- **service_role** (secrète) : contourne la RLS. Utilisée **uniquement côté serveur** pour enregistrer les messages du formulaire, créer des comptes, et par les scripts. Jamais envoyée au navigateur.

### Vercel — hébergement

Vercel construit le projet à chaque `git push` sur la branche de production, puis l'exécute :
- les pages en cache sont servies depuis son CDN (réseau mondial) ;
- le code serveur (pages dynamiques, Server Actions, middleware) tourne en fonctions serverless ;
- HTTPS automatique, domaine personnalisé possible.

### Resend — e-mails (facultatif)

À chaque message reçu, le serveur appelle l'API de Resend pour prévenir l'agence par e-mail (`src/app/actions.ts`, fonction `notify`). Sans clé `RESEND_API_KEY`, rien n'est envoyé : les messages restent consultables dans `/admin/messages`.

### Google Analytics — statistiques (facultatif)

Mesure d'audience. Le script Google n'est chargé **qu'après** que le visiteur a cliqué « Accepter » dans le bandeau cookies (`src/components/CookieConsent.tsx`). L'identifiant `G-…` se saisit dans l'admin ; vide = pas de bandeau, pas de suivi.

### Google Maps — plan des annonces

Simple iframe d'intégration (sans clé API), chargée **au clic** sur « Afficher la carte » car elle dépose des cookies (`src/components/MapEmbed.tsx`).

### L'ancien site

- Source des données importées une fois par `scripts/import-listings.mjs`.
- Les photos importées sont encore affichées depuis ses URLs (voir TODO.md) : `next.config.ts` autorise ce domaine pour `next/image`.

---

## 4. Organisation des fichiers

```
src/
├── app/
│   ├── layout.tsx              Racine HTML : langue, polices, métadonnées par défaut
│   ├── globals.css             Palette (tokens), styles de base, boutons, champs
│   ├── (site)/                 Site public (le groupe « (site) » n'apparaît pas dans l'URL)
│   │   ├── layout.tsx          En-tête, pied de page, barre d'appel mobile, bandeau cookies, JSON-LD de l'agence
│   │   ├── page.tsx            Accueil : affiche les sections définies dans l'admin
│   │   ├── [page]/page.tsx     Toutes les URLs « .htm » à la racine (catégories, fiches, pages de contenu)
│   │   └── recherche/[...parts]/page.tsx   Recherches (/recherche/...htm)
│   │   └── mon-compte/         Espace client : inscription, connexion, profil (+ actions.ts)
│   ├── auth/confirm/route.ts   Lien de confirmation d'e-mail de l'inscription
│   ├── actions.ts              Server Actions des messages (formulaire, « avec mon compte »)
│   ├── admin/                  Administration (une page par écran + son fichier actions.ts)
│   ├── api/preview/route.ts    Active/désactive le mode aperçu
│   ├── sitemap.ts, robots.ts   sitemap.xml et robots.txt générés
│   ├── opengraph-image.tsx     Image de partage réseaux sociaux (1200×630)
│   ├── apple-icon.tsx          Icône iPhone
│   └── not-found.tsx           Page 404
├── components/                 Composants du site (carte d'annonce, formulaire, carte de France…)
│   └── admin/                  Composants de l'admin (formulaire générique, photos, images…)
├── lib/
│   ├── data.ts                 Toutes les lectures de données du site public
│   ├── search.ts               Lecture/écriture des URLs de recherche (+ search.test.ts)
│   ├── regions.ts              Régions, départements, polygones de la carte
│   ├── categories.ts           Les 5 types de viager, 9 annonces par page
│   ├── format.ts               Prix en €, URL des photos, URL d'une fiche, mode démo
│   ├── admin.ts                Contrôle d'accès admin, revalidation, aides formulaires
│   └── supabase/               Les 4 clients Supabase (voir §5)
└── middleware.ts               Redirige vers la connexion si /admin sans session

supabase/
├── migrations/…_init.sql       Schéma complet : tables, RLS, bucket photos, vue des compteurs
├── seed.sql                    Contenu initial (textes des pages, réglages, sections d'accueil)
└── config.toml                 Configuration de la base locale

scripts/
├── import-listings.mjs         Import des annonces depuis l'ancien site
└── create-admin.mjs            Création du premier administrateur
```

---

## 5. Les quatre clients Supabase

| Fichier | Clé | Session | Utilisé pour |
|---|---|---|---|
| `lib/supabase/public.ts` | anon | aucune | Lecture du site public. Sans cookies, donc compatible avec le cache |
| `lib/supabase/server.ts` | anon | celle de l'utilisateur (cookies) | Admin côté serveur, et mode aperçu |
| `lib/supabase/browser.ts` | anon | celle de l'utilisateur | Admin dans le navigateur : connexion, envoi de photos |
| `lib/supabase/service.ts` | service_role | — | Messages du formulaire, création de comptes. Marqué `server-only` : le build échoue s'il est importé côté navigateur |

---

## 6. Base de données

### Tables

| Table | Contenu |
|---|---|
| `listings` | Une annonce : référence, type (`category`), libellé, ville, code postal, région, surface, pièces, prix (bouquet, rente, valeur), âges, description, vidéo, coordonnées GPS, `featured` (à la une), `published` (en ligne ou brouillon) |
| `listing_photos` | Photos d'une annonce : chemin (Storage ou URL absolue), texte alternatif, ordre |
| `pages` | Une page éditable : chemin (`/contact.htm`), H1, texte, titre et description SEO, `draft` (brouillon non publié) |
| `home_sections` | Sections de l'accueil : type, titre, texte, bouton, image, ordre, visible, `draft` |
| `settings` | Une seule ligne : téléphone, adresse, horaires, fermetures, réseaux sociaux, lien de rendez-vous, ID Google Analytics |
| `messages` | Messages des formulaires : coordonnées, texte, annonce liée, client lié (`customer_id`), empreinte de l'IP (anti-spam), lu/non lu |
| `profiles` | Comptes admin : lien vers `auth.users`, rôle `admin` ou `editor` |
| `customers` | Comptes visiteurs : coordonnées, budget, types et régions recherchés, message prédéfini. Un compte client n'a **pas** de ligne dans `profiles`, donc aucun accès admin |
| vue `region_counts` | Nombre d'annonces en ligne par région et par type (cartes de France de l'accueil et des catégories) |

### Droits (RLS)

Deux fonctions SQL, `is_staff()` (connecté avec un profil) et `is_admin()` (rôle admin), servent dans les règles :

| Table | Lecture | Écriture |
|---|---|---|
| `listings`, `listing_photos` | Tout le monde si publiée ; l'équipe voit tout | Équipe |
| `pages`, `home_sections` | Tout le monde | Équipe |
| `settings` | Tout le monde | Admin seulement |
| `messages` | Équipe | Équipe (les visiteurs passent par le serveur, clé service) |
| `profiles` | Soi-même, ou admin | Admin |
| `customers` | Soi-même, ou équipe | Soi-même (création par le serveur à l'inscription) |
| Storage `photos` | Tout le monde | Équipe |

Même si quelqu'un récupère la clé publique, il ne peut ni lire les messages, ni modifier quoi que ce soit.

---

## 7. Comment une page publique est construite

Exemple : un visiteur ouvre `/viager-paris_2949.htm`.

1. Vercel reçoit la requête. Si la page est déjà en cache (générée il y a moins d'1 h et rien publié depuis), elle est servie immédiatement.
2. Sinon, Next.js exécute `src/app/(site)/[page]/page.tsx`. La fonction `route()` reconnaît le format `viager-{ville}_{ref}.htm` et en extrait la référence `2949`.
3. `getListing("2949")` (`lib/data.ts`) lit l'annonce et ses photos dans Supabase.
4. Si la ville de l'URL ne correspond pas, redirection 301 vers la bonne adresse. Si l'annonce n'existe pas : page 404.
5. `ListingView` affiche la fiche ; `generateMetadata` produit le titre, la description, l'URL canonique et l'image de partage ; un bloc JSON-LD décrit l'annonce pour Google.
6. Le HTML est mis en cache pour les visiteurs suivants.

Les autres URLs suivent le même chemin :

| URL | Reconnue par | Données |
|---|---|---|
| `/viager-occupe.htm`, `/viager-occupe-2.htm` | `[page]` (catégorie + page) | `listListings({ category, page })` + texte de la table `pages` |
| `/contact.htm`, `/mentions-legales.htm`… | `[page]` (cherche le chemin dans `pages`) | `getPage()` ; formulaire ajouté pour contact et vendre |
| `/recherche/ile-de-france/viager-occupe_paris_bouquet-0-200000-p2.htm` | `recherche/[...parts]` + `parseSearch()` | `listListings()` avec les filtres |

Le format des URLs de recherche est celui de l'ancien site (`js/common.js` d'origine), reproduit dans `lib/search.ts` et vérifié par `npm test`.

---

## 8. Comment l'admin publie sans redéploiement

1. Le gérant modifie une page et clique **Publier**.
2. Le formulaire (`components/admin/AdminForm.tsx`) appelle une **Server Action** (fonction serveur, ex. `savePage` dans `app/admin/pages/actions.ts`).
3. L'action vérifie la session et le rôle (`requireStaff()`), valide les champs, écrit dans Supabase.
4. Elle appelle `revalidateSite()` → `revalidatePath("/", "layout")` : Next.js jette toutes les pages en cache.
5. Le visiteur suivant reçoit une page régénérée avec le nouveau contenu.

**Brouillon et aperçu** : « Enregistrer le brouillon » écrit dans la colonne `draft` au lieu des colonnes publiées. « Aperçu » ouvre `/api/preview?path=…`, qui active le *draft mode* de Next.js (un cookie) ; en mode aperçu, `lib/data.ts` lit avec la session de l'admin et fusionne `draft` par-dessus le contenu publié. Un bandeau rouge le signale.

**Photos** : `components/admin/PhotoManager.tsx` envoie les fichiers directement du navigateur vers Supabase Storage (avec la session, donc la RLS s'applique), enregistre l'ordre dans `listing_photos`, puis appelle `photosChanged()` pour revalider le site.

---

## 9. Formulaire de contact

`src/components/ContactForm.tsx` (navigateur) → `sendMessage` dans `src/app/actions.ts` (serveur) :

1. Validation serveur de chaque champ (messages d'erreur en français, saisie conservée).
2. **Pot de miel** : champ caché `website` ; s'il est rempli (robot), on répond « envoyé » sans rien enregistrer.
3. **Limite** : 5 messages par 10 minutes par IP. L'IP n'est pas stockée en clair : seulement une empreinte (hash).
4. Enregistrement avec la clé service (les visiteurs n'ont aucun droit d'écriture direct).
5. E-mail via Resend si configuré.

Les Server Actions de Next.js vérifient aussi l'origine de la requête (protection CSRF intégrée).

---

## 10. Comptes clients

1. **Inscription** (`mon-compte/actions.ts › signUp`) : validation serveur, `supabase.auth.signUp` avec la session (cookies), puis création de la ligne `customers` avec la clé service (le compte n'est pas encore confirmé, il ne peut donc pas l'écrire lui-même). Si cette création échoue, le compte Auth est supprimé pour ne pas laisser de compte orphelin.
2. **Confirmation** : Supabase envoie un e-mail ; le lien arrive sur `/auth/confirm`, qui valide le code (`exchangeCodeForSession` ou `verifyOtp`) et ouvre la session.
3. **En-tête** : la pastille en haut à gauche (`AccountChip`, `components/HeaderClient.tsx`) affiche le prénom ou « Se connecter ». Elle vérifie la session dans le navigateur à chaque changement de page : les pages publiques restent ainsi en cache, identiques pour tous les visiteurs.
4. **Notifications** : les actions serveur (connexion, déconnexion, inscription, confirmation, suppression) déposent un message dans un cookie éphémère (`lib/flash.ts`) ; `components/Toaster.tsx` l'affiche en haut de la page suivante puis l'efface.
5. **Lien de confirmation** : Supabase confirme l'adresse dès le clic. `/auth/confirm` ouvre ensuite la session si le lien est ouvert dans le navigateur de l'inscription ; sinon il renvoie vers la connexion avec « Adresse confirmée ». Un lien expiré ou déjà utilisé arrive avec `error_code` et affiche une erreur.
6. **Bouton conseiller** (`components/ContactAdvisor.tsx`) : si l'utilisateur connecté a une fiche `customers`, le bouton se dédouble (animation CSS `ease-in` via `@starting-style`, désactivée si le visiteur limite les animations). « Avec mon compte » ouvre un `<dialog>` natif et appelle `sendWithAccount`, qui relit la fiche côté serveur (le navigateur n'envoie que le texte et l'annonce) puis passe par les mêmes contrôles anti-spam que le formulaire.
7. **Suppression** : déconnexion puis suppression du compte Auth (la fiche `customers` suit en cascade, les messages restent avec `customer_id` vide).

Le mode aperçu (`/api/preview`) vérifie le rôle équipe : un client connecté ne peut pas voir les brouillons.

**Animations** : transitions `ease-out` à l'apparition (pages via `app/(site)/template.tsx`, menu, fenêtres, notifications, survol des cartes) et `ease-in` à la disparition (notifications). Toutes sont coupées si le visiteur a activé « réduire les animations » (`globals.css`).

## 11. SEO, accessibilité, RGPD

- **Métadonnées** : chaque page définit titre, description et URL canonique (`generateMetadata`). Les recherches filtrées par prix sont en `noindex`.
- **Données structurées** : `RealEstateAgent` (toutes les pages) et `RealEstateListing` (fiches).
- **sitemap.xml** : pages, pages de catégories, régions et toutes les annonces en ligne.
- **robots.txt** : en démo (`NEXT_PUBLIC_DEMO=1`), tout est bloqué ; en production, bloque `/admin`, `/api` et les robots que l'ancien site bloquait.
- **Accessibilité** : lien « Aller au contenu », contrastes AA (boutons verts en texte noir), labels sur tous les champs, carte de France utilisable au clavier, zones cliquables de 44 px.
- **RGPD** : Google Analytics et Google Maps ne se chargent qu'avec l'accord du visiteur.

---

## 12. Variables d'environnement

| Variable | Où | Rôle |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | navigateur + serveur | Adresse du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | navigateur + serveur | Clé publique |
| `SUPABASE_SERVICE_ROLE_KEY` | **serveur seulement** | Clé secrète |
| `NEXT_PUBLIC_SITE_URL` | serveur | URL publique (canonical, sitemap, partage) |
| `NEXT_PUBLIC_DEMO` | navigateur + serveur | `1` = bandeau démo + non indexé |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM` | serveur | E-mails de notification |

Le préfixe `NEXT_PUBLIC_` rend une variable visible dans le navigateur : il ne doit jamais être mis sur une clé secrète.

---

## 13. Commandes utiles

| Commande | Effet |
|---|---|
| `npm run dev` | Site en local sur http://localhost:3000 |
| `npm run build` puis `npm start` | Version de production en local |
| `npm test` | Tests des URLs de recherche et des régions |
| `npm run lint` | Vérification du code |
| `npx supabase start` / `stop` | Démarre / arrête la base locale (Docker) |
| `npx supabase db reset` | Recrée la base locale à partir des migrations et du seed |
| `npx supabase db push` | Applique les nouvelles migrations au projet Supabase en ligne |

Pour modifier le schéma : créer un nouveau fichier dans `supabase/migrations/` (ne jamais modifier une migration déjà appliquée), tester avec `npx supabase db reset`, puis `npx supabase db push`.
