-- Contenu initial repris du site actuel (orthographe corrigée). Les annonces sont importées par scripts/import-listings.mjs.

insert into public.settings (id, phone, email, address, postal_code, city) values
  (1, '88 88 88 88 88', '', '53 rue du Sahel', '75012', 'Paris');

insert into public.pages (key, path, label, h1, meta_title, meta_description, body) values
('home', '/', 'Accueil', 'Acheter et vendre en viager',
 'Vendre et acheter en viager | La Maison du Viager',
 'Besoin de vendre ou d''acheter en viager ? Découvrez nos annonces de viager occupé, viager libre, nue propriété et vente à terme partout en France.',
 ''),
('viager-libre', '/viager-libre.htm', 'Viager libre', 'Viager libre',
 'Viager libre | Annonces | La Maison du Viager',
 'Découvrez tous nos biens immobiliers (maisons et appartements) en viager libre que vous propose le site La-maison-du-viager.fr',
 E'Le viager libre est un bien vendu en viager et dont l''acquéreur peut immédiatement profiter. Dans le cas d''un viager libre, l''acquéreur devient, dès le paiement du bouquet (capital initial), pleinement propriétaire du bien et de son usufruit. Le propriétaire assure toutefois le versement de la rente mensuelle au vendeur jusqu''au décès de celui-ci.\n\nNos experts vous conseillent de consulter aussi les offres en [viager occupé](/viager-occupe.htm), une alternative au viager libre.'),
('viager-occupe', '/viager-occupe.htm', 'Viager occupé', 'Viager occupé',
 'Viager occupé | Annonces | La Maison du Viager',
 'Découvrez notre sélection de biens immobiliers en viager occupé présents sur toute la France.',
 E'Le viager occupé est un bien vendu en viager et dont l''acquéreur doit attendre le décès du vendeur pour bénéficier de la pleine propriété. Dans le cas d''un viager occupé, l''acquéreur devient, dès le paiement du bouquet (capital initial), partiellement propriétaire du bien et ne bénéficie donc pas de son usufruit. Le propriétaire assure le versement de la rente mensuelle au vendeur jusqu''au décès de celui-ci.\n\nDeux alternatives au viager occupé proposées par La Maison du Viager : le [viager libre](/viager-libre.htm) et le [viager sans rente](/viager-sans-rente.htm).'),
('viager-sans-rente', '/viager-sans-rente.htm', 'Viager sans rente', 'Viager sans rente',
 'Viager sans rente | Annonces | La Maison du Viager',
 'Toutes les annonces immobilières sur le viager sans rente pour toute la France.',
 E'Le viager sans rente est un bien généralement vendu par une personne âgée, qui conserve, selon son désir, le droit d''y rester vivre. Dans le cas d''un viager sans rente, l''acheteur ne paie qu''un bouquet (capital initial) et devient le plein propriétaire du bien dès le décès de la personne âgée.\n\nLes experts de La Maison du Viager vous invitent à consulter les deux autres alternatives intéressantes que sont le [viager libre](/viager-libre.htm) et la [nue propriété](/nue-propriete.htm).'),
('vente-a-terme', '/vente-a-terme.htm', 'Vente à terme', 'Vente à terme',
 'Vente à terme | Annonces | La Maison du Viager',
 'Découvrez toutes les annonces de ventes à terme de La-maison-du-viager.fr',
 E'La vente à terme est un bien vendu en viager et dont la rente est mensuellement versée jusqu''à la fin d''une période définie. Dans le cas d''une vente à terme, l''acheteur paie un bouquet (capital initial) en plus d''une rente mensuelle, et ne devient le plein propriétaire du bien qu''à la fin de la période définie, même si le vendeur décède avant cette période.\n\nLa Maison du Viager vous propose de consulter aussi les annonces en [nue propriété](/nue-propriete.htm) et en [viager libre](/viager-libre.htm).'),
('nue-propriete', '/nue-propriete.htm', 'Nue propriété', 'Nue propriété',
 'Nue propriété | Annonces | La Maison du Viager',
 'Consultez la liste des biens immobiliers en nue propriété que vous propose le site La-maison-du-viager.fr',
 E'La nue propriété est un bien dont la propriété n''est, pour une période déterminée, que partiellement acquise par l''investisseur. Le nu-propriétaire (l''investisseur) ne peut pas user du bien, ni en percevoir les fruits, puisque cet usufruit est acheté en même temps par un bailleur institutionnel. La pleine propriété est acquise par le nu-propriétaire à l''issue de la période déterminée.\n\nNos experts vous invitent à consulter deux autres alternatives à la nue propriété : la [vente à terme](/vente-a-terme.htm) et le [viager libre](/viager-libre.htm).'),
('contact', '/contact.htm', 'Contact', 'Contacter La Maison du Viager',
 'Contacter La Maison du Viager',
 'Besoin d''informations ou de conseils sur le viager ? Contactez nos experts viager par téléphone ou depuis le formulaire de contact.',
 ''),
('vendre', '/vendre-en-viager.htm', 'Vendre en viager', 'Vendre votre bien en viager',
 'Vendre en viager | La Maison du Viager',
 'Vous envisagez de vendre votre bien en viager ? Contactez un conseiller de La Maison du Viager.',
 E'Viager occupé, viager libre, vente à terme ou nue propriété : nos conseillers vous présentent la formule adaptée à votre situation.\n\nLaissez-nous vos coordonnées avec le formulaire ci-dessous ou appelez-nous : un conseiller vous recontacte.'),
('liens-du-net', '/liens-du-net.htm', 'Liens du net', 'Liens du net',
 'Liens du net | La Maison du Viager', 'Liens utiles sélectionnés par La Maison du Viager.',
 E'- [Annuaire immobilier Printimmo, tout sur le secteur immobilier](http://annuaire-immobilier.printimmo.com/)\n- [Annuaire.pro Immobilier](http://annuaire.pro/immobilier/)\n- [Classement des meilleurs sites](http://www.weborama.fr/)'),
('mentions-legales', '/mentions-legales.htm', 'Mentions légales', 'Mentions légales',
 'Mentions légales | La Maison du Viager', 'Mentions légales du site La Maison du Viager, édité par BM FINANCE.',
 E'## Éditeur\n\nLe site « La Maison du Viager » est édité par BM FINANCE, S.A.R.L. au capital de 10 000 €.\n\n- Gérant : M. Benjamin Mabille\n- Siège social : 27 avenue de l''Opéra, 75001 Paris\n- Établissement secondaire : 53 rue du Sahel, 75012 Paris\n- E-mail : [À COMPLÉTER]\n- Téléphone : [À COMPLÉTER]\n- Carte professionnelle T n° 08-048, délivrée par [À COMPLÉTER : CCI]\n- Garant financier : [À COMPLÉTER]\n- SIRET : 450 419 080 00053 — SIREN : 450 419 080 — Code NAF : 6831Z\n- Directeur de la publication : [À COMPLÉTER]\n\n## Hébergement\n\n[À COMPLÉTER : nom, adresse et téléphone de l''hébergeur, par exemple Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis]\n\n## Données personnelles\n\nVoir notre [politique de confidentialité](/politique-de-confidentialite.htm).'),
('confidentialite', '/politique-de-confidentialite.htm', 'Confidentialité', 'Politique de confidentialité',
 'Politique de confidentialité | La Maison du Viager', 'Comment La Maison du Viager collecte et utilise vos données personnelles.',
 E'**Modèle à faire valider par un juriste avant publication.**\n\n## Responsable du traitement\n\nBM FINANCE, 53 rue du Sahel, 75012 Paris. Contact : [À COMPLÉTER : e-mail].\n\n## Données collectées\n\n- Formulaires de contact : nom, e-mail, téléphone, code postal, message, annonce concernée. Finalité : répondre à votre demande. Base légale : votre demande (mesures précontractuelles). Conservation : 3 ans après le dernier contact.\n- Compte client (facultatif) : e-mail, mot de passe (chiffré), nom, prénom, téléphone, code postal, ville, critères de recherche et message prédéfini. Finalité : faciliter vos demandes. Base légale : votre consentement à l''inscription. Conservation : jusqu''à la suppression du compte (bouton « Supprimer mon compte »).
- Mesure d''audience (Google Analytics), uniquement si vous l''acceptez dans le bandeau cookies. Conservation : 13 mois maximum.\n- Carte Google Maps sur les annonces, chargée uniquement si vous cliquez sur « Afficher la carte ».\n\n## Destinataires\n\nL''équipe de La Maison du Viager et ses sous-traitants techniques (hébergement : [À COMPLÉTER] ; base de données : Supabase).\n\n## Vos droits\n\nVous pouvez demander l''accès, la rectification, l''effacement ou la limitation de vos données, et vous opposer à leur traitement en écrivant à [À COMPLÉTER : e-mail]. Vous pouvez saisir la CNIL (www.cnil.fr).\n\n## Cookies\n\nVous pouvez modifier votre choix à tout moment via le lien « Gérer les cookies » en bas de page.'),
('honoraires', '/honoraires.htm', 'Honoraires', 'Barème des honoraires',
 'Barème des honoraires | La Maison du Viager', 'Barème des honoraires de transaction de La Maison du Viager.',
 E'[À COMPLÉTER : barème des honoraires de l''agence, obligatoire pour les professionnels de l''immobilier.]');

insert into public.home_sections (kind, title, body, cta_label, cta_url, position) values
('hero', 'Acheter et vendre en viager', 'Viager occupé, viager libre, nue propriété, vente à terme : nos annonces partout en France.', 'Vendre mon bien en viager', '/vendre-en-viager.htm', 1),
('listings', 'Nos dernières annonces', '', 'Voir toutes les annonces', '/recherche/viager.htm', 2),
('categories', 'Les formules du viager', '', '', '', 3),
('sell', 'Vous souhaitez vendre en viager ?', 'Nos conseillers étudient votre projet et vous présentent la formule adaptée : viager occupé ou libre, vente à terme, nue propriété.', 'Être rappelé par un conseiller', '/vendre-en-viager.htm', 4),
('regions', 'Recherche par région', '', '', '', 5);
