# La Maison du Viager — refonte

Refonte de https://www.la-maison-du-viager.fr : même contenu, mêmes URLs, design moderne et mobile, interface d'administration pour le gérant.

- Audit du site d'origine : [AUDIT.md](AUDIT.md)
- Direction graphique : [DESIGN.md](DESIGN.md)
- Informations manquantes : [TODO.md](TODO.md)
- Fonctionnement du code, stack et services : [ARCHITECTURE.md](ARCHITECTURE.md)

**Stack** : Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, Supabase (Postgres, authentification, stockage des images), déploiement Vercel.

## Installation locale

Prérequis : Node.js 20+ et Docker Desktop (pour Supabase en local).

```bash
npm install
npx supabase start          # base locale + migrations + contenu initial (supabase/seed.sql)
```

Créez `.env.local` à partir de `.env.example` avec les valeurs affichées par `npx supabase status` (`API_URL`, `ANON_KEY`, `SERVICE_ROLE_KEY`).

```bash
node --env-file=.env.local scripts/import-listings.mjs     # importe les annonces du site actuel
node --env-file=.env.local scripts/create-admin.mjs vous@exemple.fr "mot-de-passe-de-12-caracteres"
npm run dev                                               # http://localhost:3000 — admin : /admin
npm test                                                  # tests des URLs de recherche
node --env-file=.env.local scripts/mask-phones.mjs        # démo : remplace tous les numéros par 88 88 88 88 88 (à relancer après un import)
```

L'import lit le site public à raison d'une page toutes les 300 ms et met le résultat en cache dans `scripts/.cache/` ; relancé, il met à jour les annonces existantes (clé : référence).

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique (lecture du site, connexion admin) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secrète**, serveur uniquement : formulaires de contact, gestion des comptes |
| `NEXT_PUBLIC_SITE_URL` | URL publique (canonical, sitemap, Open Graph) |
| `NEXT_PUBLIC_DEMO` | `1` : bandeau « démonstration » et site **non indexé** (`robots.txt` bloque tout). À retirer pour le site officiel |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM` | Facultatif : e-mail à l'agence à chaque message reçu |

## Déploiement

1. Créer un projet sur supabase.com, puis appliquer le schéma et le contenu (sans `<` ni `>` autour de la référence, visible dans l'URL du tableau de bord) :
   ```bash
   npx supabase login
   npx supabase link --project-ref gdwznukjwfaodlpsfdkc
   npx supabase db push --include-seed
   ```
   Pour les migrations ajoutées ensuite : `npx supabase db push` (sans `--include-seed`, sinon les textes initiaux seraient réinsérés).
2. Créer `.env.production.local` (clés de Project Settings › API), puis importer les annonces et créer le premier administrateur :
   ```bash
   node --env-file=.env.production.local scripts/import-listings.mjs
   node --env-file=.env.production.local scripts/create-admin.mjs vous@exemple.fr "mot-de-passe"
   ```
   Dans PowerShell, mettez le mot de passe entre **apostrophes** `'…'` : entre guillemets `"…"`, le caractère `` ` `` est supprimé.

   **Attention** : `next build` / `next start` lancés en local chargent automatiquement `.env.production.local`, donc la base **en ligne**. Pour tester la version de production en local sur la base locale : `node --env-file=.env.local node_modules/next/dist/bin/next build` (idem pour `start`).
3. **Comptes clients** (Supabase › Authentication) :
   - *URL Configuration* : Site URL = l'URL du site (Vercel ou domaine), et ajouter `https://<url-du-site>/auth/confirm` dans *Redirect URLs*.
   - *Sign In / Providers › Email* : laisser « Confirm email » activé ; mot de passe 8 caractères minimum.
   - *SMTP Settings* : brancher Resend (hôte `smtp.resend.com`, port 465, utilisateur `resend`, mot de passe = clé API Resend, expéditeur sur un domaine vérifié). Le service d'e-mail par défaut de Supabase est limité à quelques envois par heure.
   - Facultatif, pour que le lien marche depuis un autre appareil que celui de l'inscription : *Emails › Confirm signup*, remplacer le lien par `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/mon-compte`.
4. Sur vercel.com, importer le dépôt, renseigner les variables d'environnement, déployer.
   - **Démo** : projet nommé par ex. `la-maison-du-viager-demo` (URL `la-maison-du-viager-demo.vercel.app`), `NEXT_PUBLIC_DEMO=1`. Ne jamais la présenter comme le site officiel.
   - **Site officiel** : `NEXT_PUBLIC_DEMO` absent, domaine `www.la-maison-du-viager.fr` ajouté dans Vercel, `NEXT_PUBLIC_SITE_URL=https://www.la-maison-du-viager.fr`.
5. Avant la bascule officielle : copier les photos dans Supabase Storage (voir TODO.md), compléter les mentions légales, soumettre `/sitemap.xml` dans Google Search Console.

## Création du premier compte administrateur

```bash
node --env-file=.env.local scripts/create-admin.mjs gerant@exemple.fr "un-mot-de-passe-long"
```

Les comptes suivants se créent depuis **Admin › Utilisateurs**.

## Architecture

- `src/app/(site)/` : site public. `[page]` gère toutes les URLs `.htm` à la racine (catégories, fiches, pages de contenu) ; `recherche/[...parts]` les recherches.
- `src/app/admin/` : administration (protégée par `src/middleware.ts` + `requireStaff()` + RLS Postgres).
- `src/lib/data.ts` : lecture des données ; `src/lib/search.ts` : format des URLs de recherche d'origine.
- `supabase/migrations/` : schéma et règles d'accès (RLS) ; `supabase/seed.sql` : textes repris du site.
- Les pages publiques sont mises en cache (ISR, 1 h) et republiées immédiatement à chaque enregistrement dans l'admin (`revalidatePath`), sans redéploiement.

---

## Guide du gérant

Connectez-vous sur **/admin** avec votre e-mail et votre mot de passe.

**Annonces**
- *+ Nouvelle annonce* : remplissez la référence, le type, la ville, le code postal et les prix, puis *Enregistrer*. Une nouvelle annonce est un **brouillon** : elle n'apparaît pas sur le site.
- Ajoutez les photos (bouton *Ajouter des photos*). La première est la photo principale. Faites glisser les photos, ou utilisez les flèches, pour changer l'ordre.
- *Aperçu* ouvre l'annonce telle qu'elle apparaîtra. *Publier* la met en ligne ; *Retirer du site* la masque sans la supprimer (pratique quand un bien est vendu).
- Cochez *Mettre à la une* pour l'afficher dans le carrousel de l'accueil.

**Messages** : tous les messages des formulaires arrivent ici. Les non lus sont signalés par un compteur. Ouvrir un message le marque comme lu ; *Répondre par e-mail* ouvre votre messagerie.

**Page d'accueil** : modifiez le titre, le texte, le bouton et l'image de chaque section ; changez l'ordre avec ↑ ↓ ; masquez une section en décochant *Afficher*.

**Pages et SEO** : texte de chaque page, titre et description qui s'affichent dans Google.

Pour l'accueil et les pages : *Enregistrer le brouillon* garde vos changements sans les publier, *Aperçu* les montre dans un nouvel onglet (bandeau rouge « Mode aperçu »), *Publier* les met en ligne.

**Coordonnées et horaires** (administrateurs) : téléphone, adresse, horaires, **fermetures exceptionnelles** (un bandeau s'affiche automatiquement pendant la période), réseaux sociaux, lien de prise de rendez-vous, identifiant Google Analytics.

**Utilisateurs** (administrateurs) : créez un compte *Éditeur* (annonces, pages, messages) ou *Administrateur* (tout).

**Messages de clients inscrits** : l'objet se termine par « (client inscrit) » ; les coordonnées viennent de leur compte.

**Espace client (visiteurs)** : les visiteurs peuvent créer un compte (`/mon-compte/inscription`) avec leurs coordonnées, leur recherche et un message prédéfini. Sur une annonce, « Contacter un conseiller » leur propose alors « Avec mon compte » (envoi en un clic, message prédéfini ou personnalisé) ou « Manuellement » (formulaire en bas de page). Ils peuvent modifier ou supprimer leur compte dans `/mon-compte`.

Toute suppression demande une confirmation. En cas d'erreur, un message en rouge explique quoi corriger ; vos saisies sont conservées.
