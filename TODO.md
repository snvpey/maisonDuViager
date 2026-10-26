# TODO — informations à obtenir du gérant

- [ ] **Numéro de téléphone officiel** : 01 43 43 43 77 (bandeau, fiches), 01 83 80 26 00 (meta accueil) ou 01 71 23 40 36 (contact) ?
- [ ] Adresse exacte : « 53 rue du Sahel » ou « rue de Sahel », 75012 Paris. Horaires d'ouverture de l'agence (absents du site actuel).
- [ ] Email de contact (vide dans les mentions légales) et destinataire des formulaires.
- [ ] Logo en version vectorielle (SVG/AI/PDF) et en haute définition ; favicon HD.
- [ ] Hébergeur, n° CNIL/DPO, garant financier et n° carte T à jour (loi Hoguet) pour les mentions légales.
- [ ] Barème d'honoraires (obligatoire pour une agence immobilière, à afficher).
- [ ] Source des annonces : logiciel de transaction utilisé (Outil Gestion Pro ? Hektor ? Apimo ?) et possibilité d'export / flux XML ; sinon import depuis le site actuel.
- [ ] Bleus `#96B4D7` / `#B9CDE6` : couleur de marque ou simple style de liens ?
- [ ] Réseaux sociaux éventuels (aucun sur le site actuel).
- [ ] Page `/conditions-generales.htm` (404) : à recréer ou à retirer ?
- [ ] Pages « Liens du net » : garder ?
- [ ] Photos d'ambiance (équipe, agence) pour l'accueil et la section « Vendre ».
- [ ] Accès Google Analytics (GA4 `G-PDYN3321VW`) et Google Search Console.

## Ajouté pendant la refonte

- [ ] **Photos des annonces** : elles sont encore servies depuis l'ancien site (`www.la-maison-du-viager.fr/img/...`). Avant la mise en production, les copier dans Supabase Storage (sinon elles disparaîtront avec l'ancien hébergement).
- [ ] **Mise à jour des annonces** : l'import est ponctuel (`scripts/import-listings.mjs`). Décider si le gérant saisit désormais les annonces dans l'admin, ou si on branche un flux du logiciel de transaction.
- [ ] Textes rédigés pour la démo, à valider : bandeau d'accueil, encart « Vendre en viager », page `/vendre-en-viager.htm`.
- [ ] Mentions légales, politique de confidentialité et barème d'honoraires : champs `[À COMPLÉTER]` + relecture juridique.
- [ ] Horaires d'ouverture : vides (à saisir dans Admin › Coordonnées et horaires).
- [ ] E-mail de notification des messages : créer un compte Resend (ou équivalent), renseigner `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM` (domaine vérifié).
- [ ] Mot de passe oublié : configurer l'envoi d'e-mails Supabase (SMTP) si le gérant doit pouvoir réinitialiser seul ; sinon un administrateur recrée le compte.
- [ ] **Lighthouse mobile** : mesures locales non fiables (machine chargée, indice CPU 321–494 : accueil 61, fiche 34–52 ; accessibilité 100, bonnes pratiques 100). À re-mesurer sur l'URL Vercel avec PageSpeed Insights ; objectif > 90.
- [ ] Compteurs de la carte : l'ancien site affichait aussi des annonces archivées (ex. IDF 1 370) ; la refonte n'affiche que les annonces en ligne (IDF 429).

## Comptes clients (ajout du 26/10/2026)

- [ ] Production : `npx supabase db push` pour la migration `20261027000000_customers.sql`.
- [ ] Production : Supabase › Authentication › URL Configuration (Site URL + `/auth/confirm`) et SMTP Resend (voir README, étape 3).
- [ ] Production : ajouter le paragraphe « Compte client » dans Admin › Pages › Confidentialité (le seed ne met à jour que la base locale).
- [ ] Admin : pas encore de liste des clients inscrits dans `/admin` (les messages indiquent « client inscrit »). À ajouter si l'agence veut exploiter les profils acheteurs.
- [ ] Mot de passe oublié pour les clients : pas encore de page dédiée.
