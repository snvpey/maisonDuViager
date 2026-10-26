# Direction graphique — La Maison du Viager

## 1. Sites de référence

| Site | Type | Ce qui fonctionne |
|---|---|---|
| [Renée Costes Viager](https://www.costes-viager.com/) | Leader viager | Accueil scindé **Acheter / Vendre** dès le hero. CTA « Demander mon estimation » + téléphone dans le header. Cartes annonce très lisibles : badge type (occupé, libre, nue-propriété…), réf., pièces, surface, ville, puis **bouquet / rente / valeur du bien**. Bloc chiffres-clés + témoignages + presse. Navigation par région/département/ville très SEO. |
| [Viagimmo](https://www.viagimmo.fr/) | Réseau viager | Filtres taillés pour le viager : **bouquet**, **rente**, valeur vénale, type de vente, rayon autour d'une ville, tri. CTA « Étude viagère gratuite » permanent en haut. Tuiles thématiques avec compteur (« petit budget 421 », « bord de mer 34 »). Numéro vert visible. |
| [Junot](https://www.junot.fr/) | Indépendant haut de gamme (Paris) | Barre de recherche à onglets Acheter / Vendre avec bouton « Estimer » à côté de « Rechercher ». Cartes avec galerie photo swipable, badges (Nouveau, Exclusivité, Vendu), faits clés en icônes (m², chambres, étage). Titres sobres avec un mot en italique. |
| [Barnes](https://www.barnes-international.com/fr) | Marque luxe internationale | Hero plein écran photo, une seule phrase forte, recherche directement dessous. Beaucoup de blanc, hiérarchie typographique nette (display + sans). « Demander une estimation » en CTA secondaire récurrent. |
| [Émile Garcin](https://www.emilegarcin.com/) | Indépendant haut de gamme | Panneau « Je souhaite… » (Acheter / Louer) + lieu groupé par région + budget max : recherche en 3 champs seulement. Tuiles région illustrées vers des pages locales. Labels en capitales espacées. |
| [Daniel Féau](https://www.danielfeau.com/) | Indépendant haut de gamme (Paris) | Recherche avec « Plus de critères » repliable : formulaire court par défaut, complet à la demande. **Alerte email** sur une recherche. Tuiles éditoriales par catégorie. |

### Enseignements retenus
1. **Deux portes d'entrée** dès le hero : « Acheter en viager » (recherche) / « Vendre en viager » (contact conseiller).
2. **Téléphone cliquable toujours visible** (header sticky sur mobile + bouton flottant « Appeler »), car c'est l'action n°1 du site actuel.
3. **Recherche courte** (lieu + type) avec « Plus de critères » (bouquet min/max, rente min/max) — garde exactement les filtres actuels.
4. **Carte annonce viager** : photo 4:3, badge type, ville + CP, réf., puis Bouquet / Rente en gros chiffres. Valeur du bien, surface, pièces si dispo.
5. **Fiche annonce** : galerie swipable, encart prix sticky avec « Appeler » et « Envoyer un message », tableau de caractéristiques en grille, âges des crédirentiers mis en avant, carte.
6. **Pages catégorie** avec texte pédagogique court + liens croisés (déjà présent, à mettre en forme).
7. Navigation par **région** (carte de France SVG interactive + liste) conservée.

## 2. Direction proposée : « Maison de famille, chiffres clairs »

Sobre, chaleureux, rassurant (public vendeur senior + investisseurs), pas de luxe ostentatoire. Beaucoup de blanc, photos grandes, chiffres très lisibles.

### Palette (couleurs actuelles conservées)

| Token | Hex | Usage | Contraste |
|---|---|---|---|
| `green-600` (principal actuel) | `#749B00` | Boutons, badges, accents, bordures actives | Blanc dessus 3,3:1 → **uniquement texte ≥ 18,7 px gras** ; noir dessus 6,4:1 ✅ |
| `green-700` (dérivé, hover) | `#82AD00` actuel → hover devient `#5F7F00` | Hover / état actif | |
| `green-800` (dérivé, texte) | `#4F6A00` | Liens et texte vert sur fond blanc | ≈ 6,3:1 ✅ AA |
| `green-300` (vert clair actuel) | `#9FC96A` | Fonds de section, puces, illustrations | Brun dessus 5,2:1 ✅ |
| `green-50` (dérivé) | `#F3F8EA` | Fonds de cartes / bandeaux doux | |
| `brown-800` (brun actuel) | `#633735` | Header/footer, titres, CTA téléphone | Blanc dessus 9,9:1 ✅ |
| `brown-600` (brun logo) | `#785F48` | Texte secondaire, filets | Blanc dessus ≈ 6:1 ✅ |
| `gray-100` | `#E8E8E8` | Fonds alternés | |
| `gray-300` | `#C1C1C1` | Bordures | |
| `red-600` | `#CD1F1F` | Erreurs formulaire | |

Les bleus `#96B4D7` / `#B9CDE6` (liens secondaires du site actuel) ne sont pas repris : ils ne figurent pas dans le logo et n'ont pas de rôle de marque (à confirmer avec le gérant, noté dans TODO).

### Logo
Logo PNG actuel utilisé tel quel (aucune modification), sur fond blanc dans le header. Version vectorielle à demander (TODO).

### Typographie
- **Titres** : *Source Serif 4* (Google Fonts, variable) — serif lisible, évoque la pierre/le patrimoine, cohérent avec « Maison ». Un mot clé en italique dans les H1/H2 (à la Junot).
- **Texte et chiffres** : *Figtree* — sans-serif ronde et très lisible, chiffres tabulaires pour bouquet/rente. Remplace Verdana (même esprit lisible, plus moderne).
- Corps 17 px mobile / 18 px desktop (public senior), interligne 1,6.

### Composants clés
- **Header** : logo à gauche, nav à droite ; sur mobile, logo + bouton « Appeler » (brun) + menu burger. Sticky.
- **Hero accueil** : grande photo d'un bien vedette (slider actuel → carrousel accessible avec pause), titre H1, onglets « Acheter / Vendre », champ « Ville, département, région » + type + « Rechercher ». CTA téléphone visible sans scroll sur mobile.
- **Cartes annonce** : coins 8 px, ombre légère, badge type couleur (occupé = `green-600`, libre = `brown-800`, etc. avec texte conforme AA), Bouquet / Rente en Figtree 600.
- **Bloc « Vendre en viager »** : fond `green-50`, texte rassurant, bouton « Être rappelé ».
- **Carte de France** : SVG régions, survol/focus = `green-300`, compteur d'annonces, accessible clavier ; liste de régions à côté.
- **Footer** brun `#633735`, texte blanc : coordonnées, menu, régions, mentions légales, confidentialité, cookies.

### Mobile
- Bouton flottant bas d'écran « Appeler » + « Message » sur les fiches annonce.
- Filtres en bottom sheet.
- Galerie plein écran swipe.
