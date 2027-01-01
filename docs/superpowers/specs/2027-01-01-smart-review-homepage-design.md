# Design Spec — Refonte Page d'Accueil Bilingue & Démo Interactive Smart Review

- **Date :** 2027-01-01
- **Statut :** En attente de validation utilisateur avant implémentation
- **Objectif :** Remplacer la page statique [public/pitch/overview.html](file:///Users/abdel/Documents/GRAVITY-REPO-SMART-REVIEW/public/pitch/overview.html) (esthétique générique sombre/néon) par une vraie landing page Next.js bilingue (`/fr` & `/en`) et un bac à sable interactif (`/fr/demo` & `/en/demo`), positionnée pour convertir les restaurateurs en France et crédibiliser le produit auprès d'investisseurs et groupes hospitality au Qatar.

---

## 1. Architecture des routes & i18n

| Route | Rôle | Comportement |
| :--- | :--- | :--- |
| `/` | Détection langue | Server Component qui lit `Accept-Language` (et cookie `sr_lang` si défini) puis redirige vers `/fr` (si `fr*`) ou `/en` (sinon). |
| `/fr` | Accueil Français | Landing page complète en français + vidéo FR (`/videos/smart-review-fr.mp4`). |
| `/en` | Accueil Anglais | Landing page complète en anglais + vidéo EN (`/videos/smart-review-en.mp4` avec fallback propre sur `/videos/smart-review-fr.mp4` + badge discret tant que la copie EN n'est pas uploadée). |
| `/fr/demo` | Démo interactive FR | Bac à sable client-side *Maison Solène — Café & Bistro* (Table 07) en 3 étapes synchronisées avec la vidéo. |
| `/en/demo` | Démo interactive EN | Bac à sable client-side *Solène Coffee & Bistro* (Table 07) en 3 étapes. |
| `/demo` | Redirection démo | Redirige selon la langue vers `/fr/demo` ou `/en/demo`. |

- **Conservation des routes existantes :** `/login`, `/admin`, `/order/[instance]`, `/kitchen/[instance]`, `/card/[phone]`, `/spin/[instance]`, `/cashier/[instance]`, `/qr-generator/[instance]`, `/r/[instance]` et toutes les routes `/api/*` restent 100 % inchangées.
- **Sélecteur de langue (`FR | EN`) :** dans la barre de navigation, bascule en conservant la page courante (`/fr` ↔ `/en`, `/fr/demo` ↔ `/en/demo`) et mémorise le choix dans un cookie `sr_lang`.
- **Métadonnées SEO :** `generateMetadata` par locale (balises `<title>`, `description`, `openGraph`, `alternates.languages` `fr`/`en`).

---

## 2. Système visuel : « Éditorial Hospitality » (Option A)

### Palette de couleurs (variables CSS)
- `--sr-bg` : `#FAF8F4` (ivoire papier chaud — fond principal)
- `--sr-surface` : `#FFFFFF` (cartes nettes, zéro glassmorphism)
- `--sr-surface-alt` : `#F2EFE9` (sections alternées sable doux)
- `--sr-border` : `#E6E0D4` (bordure fine éditoriale)
- `--sr-ink` : `#171614` (encre charbon espresso — titres & texte principal)
- `--sr-muted` : `#57534E` (pierre chaude — texte secondaire)
- `--sr-primary` : `#14532D` (Vert Pin profond — CTA primaires, éléments structurants)
- `--sr-primary-hover` : `#0F3F22`
- `--sr-accent` : `#B45309` (Or cuivré discret — étoiles, numéros d'étape, soulignements subtils)
- `--sr-accent-soft` : `#FEF3C7` (fond léger pour badges/étiquettes ponctuels)

### Typographie (via `next/font/google` ou Google Fonts dédié sur le layout marketing)
- **Titres (Display) :** `Instrument Serif` (poids 400 + italique éditorial sur 1-2 mots clés pour donner du relief humain).
- **Corps & UI :** `Plus Jakarta Sans` (400, 500, 600, 700, chiffres tabulaires).
- **Règle stricte anti-IA :** aucun emoji dans les titres, boutons ou badges ; icônes trait fin `lucide-react` uniquement ; aucun dégradé néon/violet ; aucun chiffre marketing invérifiable (« +450 % » supprimé).

---

## 3. Structure de la page d'accueil (`/fr` et `/en`)

### Section 1 — Navigation sticky sobre
- Gauche : Marque typographique **Smart Review** (monogramme carré Vert Pin + texte charbon).
- Centre (desktop) : 3 liens d'ancre max (`Comment ça marche`, `Avantages`, `FAQ`).
- Droite : sélecteur `FR | EN`, lien discret `Connexion` (`/login`), bouton contour `Tester la démo` (`/fr/demo`), bouton plein Vert Pin `Demander une démo`.

### Section 2 — Hero éditorial
- Sur-titre sobre (petites capitales espacées) : `OS DE TABLE POUR LA RESTAURATION` (EN : `TABLE-SIDE HOSPITALITY OS`) — **sans mention « France & Doha »**.
- Titre principal court et percutant (`Instrument Serif`, 52–68 px desktop) :
  - FR : *« Un QR code à table. Plus de commandes, d'avis Google et d'habitués. »*
  - EN : *« One QR code at the table. More orders, Google reviews, and regulars. »*
- Sous-titre concret (2 lignes max) : zéro attente même en sous-effectif, paiement en ligne validé avant l'envoi en cuisine, avis Google récoltés au bon moment et carte de fidélité sur téléphone.
- 2 CTA : **`Demander une démo`** (ouvre la modale pré-remplissage WhatsApp) + **`Tester la démo interactive`** (`/fr/demo`).
- Bandeau de 3 faits concrets sous les CTA :
  - Paiement validé → Envoi direct en cuisine
  - Zéro erreur de commande (saisie par le client)
  - Déploiement en 48 h · 0 % de commission

### Section 3 — Vidéo 9:16 juste sous le Hero (split asymétrique)
- **Asset vidéo :** `public/videos/smart-review-fr.mp4` (copie optimisée web de `smart-review-ad1.mp4`, `faststart` FFmpeg pour lecture instantanée) et emplacement prêt `public/videos/smart-review-en.mp4` (fallback automatique sur FR tant que la version EN n'est pas déposée).
- **Colonne gauche (~42 %)** : cadre smartphone réaliste vertical `9:16` (`max-w-[320px]` centré, ombre douce papier, bouton lecture/son clair, barre de progression fine).
- **Colonne droite (~58 %)** :
  - En-tête : *« 47 secondes pour voir l'expérience côté client »*.
  - **3 chapitres cliquables synchronisés illustrés chacun par une vignette 3D du personnage de la vidéo** (cliquer sur un chapitre positionne `video.currentTime` au timestamp exact et lance la lecture) :
    - `01 · 0:04` — **Il scanne, commande et paie à table** (vignette 3D scan QR ; dès le paiement en ligne validé, le ticket part en cuisine avec le numéro de table).
    - `02 · 0:20` — **Il joue pendant le repas et partage son avis** (vignette 3D plat servi ; roue ludique, récompense débloquée, la fiche Google progresse naturellement).
    - `03 · 0:35` — **Sa carte fidélité reste dans son téléphone** (vignette 3D client fidèle avec son café ; 1 tampon par visite, récompense au 10e passage).
  - CTA texte fort : `Essayer ces 3 étapes dans la démo interactive →`.

### Section 4 — Avantages : « De la commande au client fidèle : tout se passe sur un seul QR code. »
- **Titre validé :**
  - FR : *« De la commande au client fidèle : tout se passe sur un seul QR code. »*
  - EN : *« From table order to loyal regular: everything happens on one QR code. »*
- **Option 1 validée — Bandeau Boucle + 4 grands blocs éditoriaux illustrés par les vraies captures produit :**
  - **En haut de section :** un **bandeau boucle visuel ultra-lisible** reliant 4 pilules cliquables (`01 Commande à table → 02 Cuisine KDS → 03 Roue & Avis Google → 04 Carte Fidélité ↻`) qui ancrent directement vers chacun des 4 blocs.
  - **4 grands blocs éditoriaux en alternance gauche/droite** (mots-clés géants impossibles à manquer au scroll + 2-3 bénéfices concrets + vraies captures produit recadrées et mises en scène sur fond sable/cadre sobre, sans données personnelles) :
    1. **01 · COMMANDE & PAIEMENT À TABLE** — vrai menu FR/EN (`public/images/showcase/01-menu-fr.webp` & `01-menu-en.webp`), zéro attente même en sous-effectif ou période touristique, zéro erreur de commande (le client valide lui-même sa sélection), paiement en ligne validé à table = envoi automatique en cuisine.
    2. **02 · ÉCRAN CUISINE (KDS)** — vrai écran cuisine temps réel (`public/images/showcase/02-kds.webp`), seule une commande payée et validée tombe en cuisine avec son numéro de table, zéro impayé, équipe soulagée en plein rush et moins d'avis négatifs liés à l'attente.
    3. **03 · ROUE & AVIS GOOGLE** — vraie roue des récompenses (`public/images/showcase/03-wheel.webp`), avis récoltés au pic de satisfaction, conforme aux règles Google.
    4. **04 · CARTE FIDÉLITÉ VIP** — vraie carte digitale noire & or (`public/images/showcase/04-loyalty.webp`), tampons sur téléphone, scan caisse rapide, base client 100 % propriétaire.

### Section 5 — L'envers du décor (3 onglets Produit)
- Permet aux restaurateurs et investisseurs de voir que Smart Review est un **système complet** :
  - **Onglet 1 : Écran Cuisine (KDS)** — aperçu structuré des tickets par table (`Table 07`, statuts *En préparation* → *Prêt*, accès protégé par PIN).
  - **Onglet 2 : Tableau de bord Manager** — aperçu des indicateurs clés (avis collectés, membres fidélité, commandes du jour, coupons à valider).
  - **Onglet 3 : Chevalets QR par table** — générateur intégré prêt à imprimer pour chaque numéro de table.

### Section 6 — FAQ Restaurateurs (5 questions)
1. Est-ce conforme aux règles de Google sur les avis ? *(Oui : l'expérience récompense la participation/le partage d'un avis authentique, jamais conditionné à une note précise.)*
2. Faut-il installer une nouvelle caisse ou du matériel coûteux ? *(Non : une simple tablette ou un navigateur suffit pour la cuisine et le manager ; les QR codes sont fournis prêts à poser.)*
3. Combien de temps prend la mise en place ? *(48 heures après réception de votre menu et de votre fiche Google.)*
4. Mes clients doivent-ils télécharger une application ? *(Non, tout s'ouvre instantanément dans le navigateur du téléphone.)*
5. Comment fonctionne le pilote de 30 jours ? *(Mise en service accompagnée sur votre établissement, suivi des résultats réels avec notre équipe.)*

### Section 7 — Contact zéro-spam & Footer
- **CTA principal : WhatsApp direct** vers **`+33 7 67 80 32 33`** (numéro commercial dédié — on ne touche pas au `+41 77 905 10 14` qui gère les bots clients Evolution/n8n afin d'éviter toute collision de webhooks).
- **Modale « Préparer ma demande de démo » (zéro spam)** : aucun POST vers une API publique exposée aux bots ; l'utilisateur renseigne en option *Nom de l'établissement*, *Ville* et *Type (Restaurant / Café / Groupe)*, puis le bouton ouvre WhatsApp avec le message déjà rédigé (*« Bonjour l'équipe Smart Review, je gère [Nom] à [Ville]... »*).
- Un lien direct **« Écrire directement sur WhatsApp »** reste accessible en 1 clic sans passer par la modale.
- **Footer sobre** : liens `Démo interactive`, `Espace Manager` (`/login`), sélecteur `FR | EN`, mention copyright Smart Review.

---

## 4. Bac à sable interactif (`/fr/demo` et `/en/demo`)

- **Identité fictive :** *Maison Solène — Café & Bistro* (FR) / *Solène Coffee & Bistro* (EN), Table `07`.
- **100 % isolé côté client :** aucune écriture NocoDB, aucun webhook n8n/WhatsApp. Bandeau discret en haut : *« Mode démonstration interactif — aucune donnée réelle n'est envoyée »*.
- **3 étapes interactives :**
  1. **Menu & Commande :** 4 plats/boissons réalistes, ajout au panier, validation → affiche en direct le ticket qui tombe sur le mini-aperçu **Écran Cuisine Table 07**.
  2. **Roue & Avis :** roue SVG animée qui tourne au clic, débloque un café/dessert offert avec un code coupon de démo, et montre l'écran d'invitation à laisser son avis Google.
  3. **Carte Fidélité VIP :** carte 10 tampons (démarre à 3/10), bouton interactif *« Simuler un passage en caisse (+1 tampon) »* qui incrémente avec animation jusqu'à la récompense débloquée.
- Bouton persistant : **`Installer Smart Review dans mon restaurant`** (ouvre la modale WhatsApp pré-remplie).

---

## 5. Découpage technique prévu (après validation)

- `lib/i18n/landing.ts` — Dictionnaires typés FR & EN (landing + démo).
- `components/marketing/Navbar.tsx` — Navigation sticky + sélecteur `FR | EN`.
- `components/marketing/VideoShowcase.tsx` — Cadre smartphone `9:16` + 3 chapitres interactifs synchronisés.
- `components/marketing/ValueLoopInfographic.tsx` — Infographie SVG vectorielle « La Boucle de Table ».
- `components/marketing/BackofficePreview.tsx` — Onglets KDS / Manager / QR Tables.
- `components/marketing/WhatsAppDemoModal.tsx` — Modale zéro-spam de pré-remplissage WhatsApp (`+33 7 67 80 32 33`).
- `components/marketing/LandingPage.tsx` — Assemblage complet de la page d'accueil.
- `components/marketing/InteractiveDemo.tsx` — Bac à sable 3 étapes (`/fr/demo`, `/en/demo`).
- `app/page.tsx` — Détection `Accept-Language` / cookie `sr_lang` → redirect `/fr` ou `/en`.
- `app/[locale]/page.tsx` & `app/[locale]/demo/page.tsx` (contraints à `fr | en` via `generateStaticParams` / `notFound()`).
- `public/videos/smart-review-fr.mp4` — Vidéo optimisée (`-movflags +faststart`) + poster généré (`public/videos/smart-review-fr-poster.jpg`).
