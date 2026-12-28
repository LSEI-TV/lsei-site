<!-- ⚠️ Claude : RÉÉCRIS entièrement ce fichier à CHAQUE mise à jour déployée (commit+push), depuis le PC1 ou le PC2, et inclus-le dans le même push. Il est écrasé à chaque fois : il doit toujours refléter le dernier état. Voir CLAUDE.md. -->

# État du projet LSEI — dernier point

| | |
|---|---|
| **Dernière mise à jour** | 2026-12-28 (heure de Paris) |
| **Machine** | PC2 (LSEIDECKLINK) |
| **Dernier push** | Palets : phrase de l’édition 2027 du Tournoi des Champions |
| **État déploiement** | poussé sur `main` → GitHub Actions « Build & Deploy OVH » |
| **Build local** | non relancé ; page vue en local (`astro dev`, téléphone) |

## 🟢 28/12/2026 — Tournoi des Champions 2027 : phrase sous le bloc NOVA
- `src/pages/palets/tournoi-des-champions.astro` : pour une édition branchée sur NOVA, « Le jour du tournoi, le classement et le tableau final se suivent en direct ci-dessus. »
- Après le 02/01 : passer l’édition 2027 en résultats dans `src/data/palets/tournoi-champions.ts` (palmarès).

## 🟢 28/12/2026 — Basket : un article par match joué de Fougères (/basket/match/…)
- `src/lib/basketMatches.ts` écrit les textes à partir des seuls scores (NM1 + Coupe de France) ; chaque article ne tient compte que des matchs joués avant lui. Nouveau match : article créé tout seul à la reconstruction qui suit le score FFBB.
- Phrases de Marc (meilleur marqueur, moment clé) : `src/data/basket-notes.ts`, clé = fin de l’adresse.
- Image de partage `/og/match/<clé>.jpg` (parquet avec le score), données NewsArticle + SportsEvent + fil d’Ariane.
- Liens depuis `/clubs/fougeres/` et `/basket/resultats/`. Pas dans le fil Actualités.
- Corrigé le 28/12 : `poolCalendar()` (`src/data/basket.ts`, `fixRounds`) remet les matchs déplacés dans la journée où leurs deux équipes manquent (la FFBB les range sous la journée qui précède sur sa page). 8 matchs concernés.

## 🟢 26/12/2026 — Images de partage de l'accueil : « les cartes » (billard) et « le parquet » (basket)
- Remplace le face-à-face du même jour. `src/lib/ogCard.ts` : `renderCartesCard` (design 8 : deux cartes joueurs, tour et catégorie au centre tirés de l'intitulé, silhouette sans photo) et `renderParquetCard` (terrain, logos, ballon, date). `renderAfficheCard` aiguille selon `sport` (ajouté à `nextDirect.ts`).
- `index.astro` : `?v=…-c`.

## 🟢 26/12/2026 — Image de partage de l'accueil : face-à-face (maquette A)
- `renderAfficheCard` (`src/lib/ogCard.ts`) : deux côtés = moitiés bleue/rouge, photos détourées ou logos en grand, noms sur bandeau (nom de famille au billard), silhouette si pas de photo. Cas « titre seul » inchangé.
- `src/lib/nextDirect.ts` : toujours la date du direct (plus « En ce moment », l'image étant figée). `index.astro` : `?v=…-a` pour que Facebook reprenne l'image.

## 🟢 24/12/2026 — Palets : phase de poule 2025 du Tournoi des Champions depuis NOVA
- `src/data/palets/tournoi-champions.ts` : `novaPool: false` retiré de l'édition 2025. L'archive NOVA `tournoi-des-champions-2025` a maintenant ses 24 parties de poule (16 lues sur le bandeau du direct, 8 jouées hors antenne déduites du classement officiel) et retrouve le classement officiel.
- Effet sur `/palets/tournoi-des-champions` : le cadre NOVA 2025 s'appelle « Toutes les parties · NOVA » (onglets Phase de poule, Classement, Tableau final) et l'ancien tableau de poule de la page ne s'affiche plus, comme pour 2026. Le tableau `pool` reste dans le fichier : les fiches joueurs s'en servent.
- Fiches joueurs inchangées (vérifié sur Cyrille Jouault et Nathalie Allard).

## 🟢 21/12/2026 (2) — live.json lisible par le site de Christophe Lambert
- `public/.htaccess` : en-tête `Access-Control-Allow-Origin: *` sur `live.json` seulement (dans `<IfModule mod_headers.c>`). Demande de Marc : christophelambert8pool.com (dépôt `c8lambert/site-lambert`) lit `https://lsei.tv/live.json` dans le navigateur et affiche un bandeau + le cadre « Tournoi en cours » quand un direct LSEI avec LAMBERT dans le titre est en cours ou programmé.
- Ne PAS renommer `live.json` ni changer ses champs `lives` / `upcoming` (`id`, `title`, `context`, `match`, `scheduled`) sans prévenir : le site Lambert en dépend (`assets/js/youtube-direct.js` là-bas).
- `src/pages/programme.astro` a une modification locale non envoyée (pas de cette conversation) : laissée telle quelle.

## 🟠 21/12/2026 (9) — Page privée temporaire `public/pour-toi/` — À RETIRER après le 27/12/2026
- Page hors Astro (HTML seul), contenu chiffré (fichiers `.bin`), aucun lien depuis le site, noindex. Fabriquée par un script hors dépôt (dossier personnel de Marc) ; le code d'accès n'est écrit nulle part.
- `public/pour-toi/.htaccess` : le serveur répond 410 à partir du 27/12/2026 0 h, sans intervention.
- Version neutre (fond gris, champ Code, document seul) envoyée le soir même à la demande de Marc.
- Image d'en-tête ajoutée (fichier chiffré `d.bin`, visible seulement après le code).
- 22/12 : image d'en-tête remplacée à la demande de Marc (même fichier chiffré `d.bin`).
- Retrait AUTOMATIQUE : `.github/workflows/retirer-page-temporaire.yml` supprime `public/pour-toi/` le 27/12 (0 h 10, 6 h, midi, heure de Paris) puis relance `deploy.yml`. Ne fait rien si le dossier n'existe plus.
- À FAIRE après le 27/12 : vérifier que la page et les fichiers ont disparu, supprimer ce workflow. Nettoyage de l'historique git (fichiers chiffrés) : seulement si Marc le demande, opération manuelle sur les 2 PC.

## 🟢 21/12/2026 (8) — Relecture YouTube à la demande (direct Palet du 02/01/2027)
- Marc a programmé le direct « Tournoi des Champions » Palet à Châteaubourg (02/01/2027, 13 h 45). Relecture locale (`REFRESH_YOUTUBE=1 npm run build`, clé du `.env` local) puis envoi des 3 caches `src/data/cache/{broadcasts,channel-stats,replays}.json`, sans attendre le rafraîchissement automatique.

## 🟢 21/12/2026 (7) — Fiches joueurs billard : image de partage par compétition
- Les fiches avaient déjà leur image (`/og/joueur/<id>.jpg`), mais un joueur présent dans plusieurs compétitions affichait la première trouvée (ex. « Blackball Master » sur une fiche Mixte).
- `src/lib/ogPlayers.ts` : `OG_CATS`, `playerCatPaths()`, `playerNamePhotoIn(cat, pid)` ; nouvel endpoint `src/pages/og/joueur/[cat]/[id].jpg.ts`.
- Les fiches femmes, mixte, espoir, junior, veteran, prestige, para-billard, para-billard-malvoyants pointent sur `/og/joueur/<cat>/<id>.jpg` ; le Master garde `/og/joueur/<id>.jpg`. Design des fiches inchangé.

## 🟢 21/12/2026 (6) — Images de partage automatiques : week-ends et saisons de billard
- `src/lib/ogCard.ts` : `renderWeekendCard()` (dates, billard/basket/vidéos du week-end, vignettes SAM/DIM) et `renderSeasonCard()` (podium du classement, nombre de joueurs, « VS » ou saison selon la page).
- `src/pages/og/week-end/[date].jpg.ts` et `src/pages/og/saison/[cat]/[season]/[view].jpg.ts` (cat = billard, femmes, mixte, espoir, junior, veteran, prestige, para-billard, para-billard-malvoyants ; view = index, classement, joueurs, comparateur).
- Branché sur `week-end/[date].astro` et sur les 36 pages `<cat>/saison/[season]/*.astro` (prop `image` du `<Base>`).

## 🟢 21/12/2026 (5) — Images de partage automatiques des rendez-vous
- `src/lib/ogCard.ts` : `renderRendezVousCard()` (sport, titre sur 1-2 lignes, dates, lieu, vignette date, teinte du sport). `src/pages/og/rendez-vous/[slug].jpg.ts` en fabrique une par rendez-vous (`allRendezVous()`), au build. `src/pages/rendez-vous/[slug].astro` : `image={`/og/rendez-vous/${r.slug}.jpg`}`.
- RESTE (proposé à Marc, pas lancé) : images automatiques des week-ends et des saisons de billard ; fiches joueurs de billard.

## 🟢 21/12/2026 (4) — Page Joueurs Masters : permanents et invités séparés
- `src/pages/billard/saison/[season]/joueurs.astro` : bloc « Les N permanents » (classés) puis bloc « Les N invités de la saison » (étiquette « Invité », cadre pointillé, étapes jouées lues dans les matchs, ex. « TN1 · TN3 ») ; étiquette « Invité » aussi dans « Le plus de victoires ». Statut = champ `invite` des résultats (absent du classement officiel Cuescore). Saisons sans invités : page inchangée.
- RÉGLÉ le 21/12 : Amrani Hanchi/Faurie étaient inversés parce que les données dataient du 20/12 16 h 19 (classement Cuescore corrigé depuis). `node scripts/import-blackball.mjs` relancé : Yasser Amrani Hanchi = permanent, Christophe Faurie = invité du TN3 ; 28 permanents + 11 invités.

## 🟢 21/12/2026 (3) — Photos joueurs 2026-2027 complétées
- Comparaison `D:\BLACKBALL\joueurs` ↔ `public/billard/blackball/{FEMMES,MASTERS}/2026-2027/`. Ajoutées (800×800, WebP q82) : Femmes Emilie Akil, Karine Cruz ; Masters Arthur Crespin, Amine Bounif, Christophe Lechat, Abdou Adlaine.
- Envoyées en même temps, les 4 photos déposées par Marc (PNG) : Ambre Olivier, Lova Gontare, Benoit Pinaud, Kyllian Costa (ces deux derniers pas encore dans les résultats Masters 26/27 importés).
- Toujours sans photo : Thomas Robert (dossier `photos` vide côté BLACKBALL), Sap Nhi Tsan, Christophe Faurie, Fabien Langlet, Youssef Boughanzai ; 30 joueuses Femmes sur 45.

## 🟢 21/12/2026 (2) — Images de partage des grandes pages
- Huit images 1200×630 (`public/og-*.jpg`) : programme, actualites, direct, videotheque, disciplines, week-end, web-tv (page /le-club/), nova (page /chrono-billard/). Titre de la page en grand + un élément repris de la page ; aucun nom de match ni score.
- Fabriquées par `node scripts/make-og-pages.mjs [clé]` (rendu par Edge/Chrome sans fenêtre pour les vraies polices, puis sharp). Pour en ajouter une : une entrée dans `PAGES`, puis `image="/og-<clé>.jpg"` sur le `<Base>` de la page.
- Tournoi des Champions et Bowling avaient déjà leur image : inchangés.
- RESTE (proposé à Marc, pas lancé) : images automatiques pour les rendez-vous, week-ends et saisons de billard ; puis fiches joueurs de billard.

## 🟢 21/12/2026 — Programme : 5ᵉ Tournoi international de Para-billard
- `src/data/calendrier.ts` : rendez-vous saisi à la main, 23-25 avril 2027, Gymnase Matarazzo, Joué-lès-Tours (37), rangé en billard, étiquette « Blackball · Para-billard ». Visible sur /programme/ et sur sa page /rendez-vous/5-tournoi-international-de-para-billard-2027/.

## 🟢 20/12/2026 (2) — Fiches billard : « Distinctions par saison » en tableau
- `src/pages/billard/joueur/[id].astro` : les étiquettes en vrac (`.car-dist`) sont remplacées par 1) des tuiles « record absolu » par type (valeur, saison, ×N saisons) et 2) un tableau saison × type de record (colonnes = seulement les types détenus ; record absolu en plein ; libellés courts sur téléphone). Une seule saison → tuiles seules.
- `distinctions` porte maintenant `key` (serie, winpct, tournois, largevictoire, progression, baisse — cf. `seasonSuperlatives` dans `src/lib/billardStats.ts`). Styles `.dist-*` en fin de `global.css` (couleur du joueur via `--c-billard`/`--pc-lite`).

## 🟢 20/12/2026 — « Au micro » uniquement sur l'accueil
- Composant `Commentateurs` retiré de 12 pages (basket, hub billard, blackball, hubs saison Masters/Femmes/Mixte/Espoir/Junior/Vétéran/Prestige/Para/Para malvoyants) : demande de Marc, il ne reste que sur `src/pages/index.astro`.
- Téléphone (≤760px) : section `hf-micro` (`order: 2` dans `.home-flow`, global.css) → juste au-dessus de « Derniers replays ».

## 🟢 16/12/2026 (5) — Page Palets : bloc des joueurs
- `src/pages/disciplines/[slug]/[...page].astro` : pour `palets` seulement, bloc « Les joueurs du Tournoi des Champions » sous le bandeau du tournoi (page 1) : 28 vignettes rondes → `/palets/joueur/<id>/`. Ordre : titrés (cercle or), puis meilleur parcours, puis participations, puis nom. Styles `.pp-*`.

## 🟢 16/12/2026 (4) — Palets : fiches joueurs
- Nouvelle page `src/pages/palets/joueur/[id].astro` → `/palets/joueur/<id>/`, une par joueur passé par le Tournoi des Champions (poules jouées + plateaux publiés : 28). Style sombre « broadcast » comme les fiches billard, or du palet (`--c-palets`).
- Contenu : en-tête (photo détourée, club, épithète = meilleur résultat/titres, chiffres clés), prochain match (édition à venir + son dernier tirage `draws`), parcours par édition (rang de poule, jauge, scores des phases finales, vidéo), face à face en phases finales.
- Données : `playerRecord(id)`, `allPlayerIds()`, `playerUrl(id)` ajoutés dans `src/data/palets/tournoi-champions.ts` (tout est calculé depuis `editions`, rien à saisir en plus).
- Page Tournoi des Champions : cartes joueurs, classement de poule et tirage pointent vers les fiches.
- Évolution possible : enrichir avec les parties de poule NOVA (bilan contre chaque adversaire).

## 🟢 16/12/2026 (3) — Tournoi des Champions 2027 : scores en direct (NOVA)
- `nova: 'tournoi-des-champions-2027'` sur l'édition 2027 (`src/data/palets/tournoi-champions.ts`) : la page affiche le cadre NOVA en direct (composant `NovaLive`, maj toutes les 10 s), comme 2026.
- `src/pages/palets/tournoi-des-champions.astro` : le tirage recopié à la main (`draws`) n'est plus affiché quand l'édition a `nova` (anti-doublon). Plus besoin d'ajouter les manches 2 et 3 à la main.
- Tournoi public dans NOVA (v355 le même jour : noms cliquables, « À suivre » complet).

## 🟢 16/12/2026 (2) — Tournoi des Champions 2027 : tirage Manche 1
- Nouveau champ `draws` dans `TdcEdition` (`src/data/palets/tournoi-champions.ts`) : `{ label, note?, matches: [idA, idB][] }[]`, affiché sous « Le plateau » d'une édition à venir (`tdc-draw`), avec photos et planche (impair = planche 1, pair = planche 2).
- Manche 1 saisie depuis la capture NOVA de Marc (8 rencontres). Manches 2 et 3 : ajouter un objet dans `draws`.

## 🟢 16/12/2026 — En-tête « cinéma » sur Femmes, Mixte, Espoir
- Même composant `CinemaHero` que le Masters, saison en cours seulement (remplace SeasonHero ; sélecteur de saison conservé, h1 = titre).
- Femmes : image = vignette HD de la dernière vidéo Femmes (auto). Teintes rose/violet.
- Mixte / Espoir : vignettes YouTube = affiches texte, donc image FIXE choisie à la main (capture auto YouTube `maxres2.jpg` : p7SGVnoez_M pour Mixte, eBpOe4RJTkE pour Espoir) — à changer à la main si besoin.
- Bouton vidéo : dernière vidéo de la compétition (repli toutes saisons, recherche par mot-clé du titre). NB : les filtres vidéos existants de ces hubs (category `Mixte` / `Espoir`) ne trouvent rien (catégories réelles : aucune pour Mixte, `Espoirs`) — à corriger un jour.

## 🟢 15/12/2026 (7) — Hub Masters : en-tête « cinéma » (pilote)
- Nouveau composant `src/components/CinemaHero.astro` : vraie image plein cadre (vignette HD de la dernière vidéo Masters), étalonnage bleu/rose, voile sombre à gauche, surtitre / titre (h1) / saison / prochaine étape + résumé, 2 boutons (dernière vidéo, classement), sélecteur de saison.
- Branché sur `src/pages/billard/saison/[season]/index.astro` pour la saison en cours seulement (`status === 'current'`) : remplace SeasonHero. Les saisons passées gardent l'ancien en-tête.
- Tout se met à jour seul (nouvelle vidéo = nouvelle image, prochaine étape = calendrier). Les pistes « grunge » dessinées en code ont été abandonnées (refusées par Marc).
- À décliner ensuite sur les autres hubs si validé (pour le basket : il faudra une capture du match, les vignettes sont des affiches de logos).

## 🟢 15/12/2026 (6) — « Le week-end sport » : vidéos rangées au jour du match
Constat de Marc : la finale Lambert – Ballon (TN2, Albi, 22/11) s'affichait dans le week-end du 11-13/12, car son résumé a été publié le 15/12 (les vidéos étaient classées à leur date de mise en ligne).
- `src/lib/weekend.ts`, `eventDayFinder()` : le jour vient du titre → billard « catégorie + TNn » = date du tournoi (`results-*.json`) ; basket « Fougères … NM1 … Journée n » = date du match (calendrier FFBB, saison en cours) ; sinon date de mise en ligne, comme avant.
- Vérifié sur `dist` avant/après : finales TN2 (Masters, Femmes) et leurs résumés passés au 20-22/11, finales TN1 au 2-4/10 ; aucune page `/week-end/` supprimée. Les interviews sans « TNn » dans le titre restent à leur date de mise en ligne.

## 🟢 15/12/2026 (5) — Bloc « Au micro » (commentateurs)
- `src/components/Commentateurs.astro` : liste `team` (nom, rôle, photo, sports, Instagram) ; photo ronde webp 320 px dans `public/<discipline>/commentateurs/`. Placé EN HAUT du contenu de `/basket` (avant « Les clubs ») , de `/billard/hub` (avant « Choisissez votre jeu ») , de `/billard/blackball` (avant « Choisissez votre compétition »), sous la vidéo d'en-tête des 9 hubs de compétition (`<comp>/saison/[season]`, section `micro-sec`) et sur l'accueil sous « Le week-end sport » (`discipline="all"`), demandes de Marc ; prop `top` (image chargée tout de suite).
- 1re entrée : **Maïwen Danton**, « Commentatrice LSEI », basket + billard, Instagram @maii__sport (demande de Marc). Les PNG d'origine déposés par Marc restent non suivis (seuls les webp sont commités).

## 🟢 15/12/2026 (4) — Record de spectateurs des directs
- `scripts/check-live.mjs` : après live.json, relit `https://lsei.tv/live-peaks.json` (404 = vide ; illisible = on n'écrit RIEN) et garde le max de `concurrentViewers` par id vidéo `{peak, at, title, discipline}` ; écrit `live-peaks.json` seulement si un record tombe. `live-status.yml` l'envoie sur OVH `/site/` ; `deploy.yml` l'exclut de la synchro FTP. Ce fichier = historique d'audience pour les partenaires.
- `src/lib/livePeaks.ts` (lecture au build, `LIVE_PEAKS_URL` surchargeable) + `replay/[id].astro` : `<li class="rp-peak">Record en direct : N spectateurs</li>` (or) si `peak >= LIVE_PEAK_MIN` (100). Apparaît au rebuild suivant le direct (refresh-data 4×/jour).
- Écarté par Marc : part « dont X sur lsei.tv » (petit chiffre, peu vendeur).

## 🟢 15/12/2026 (3) — Seuil d'affichage de la case visites
Requête GraphQL validée via le connecteur Cloudflare (compte de Marc, lecture seule) : depuis le comptage fiable (11/12), **60 à 110 visites humaines/jour ≈ 2 500–3 500/mois** (les 44 550 « visiteurs uniques » de la vue d'ensemble du domaine = surtout des robots). Pour ne pas afficher « 3 K+ » à côté de « 6 M+ vues YouTube », `SITE_STAT_MIN = 10_000` dans `src/pages/index.astro` : case visible seulement au-delà (choix laissé à Claude par Marc). Le relevé continue 4×/jour dans `site-stats.json` → chiffre disponible pour un bilan/media-kit à la demande.

## 🟢 15/12/2026 (2) — Audience cumulée honnête : visites du site dans « LSEI en chiffres »
- `scripts/fetch-site-stats.mjs` (étape de `refresh-data.yml`, 4×/jour) : interroge l'API GraphQL Cloudflare (`rumPageloadEventsAdaptiveGroups`, host lsei.tv, 30 jours complets) → `src/data/cache/site-stats.json` (`visits30d`, `pageviews30d`, `fullMonth`). Secrets GitHub créés par Marc le 15/12 : `CLOUDFLARE_ANALYTICS_TOKEN` (jeton « LSEI stats site », 1 seule permission : Analyses de compte → Lecture, sans expiration, pivoté après une capture) + `CLOUDFLARE_ACCOUNT_ID`. Sans secret ou en erreur : rien n'est modifié.
- `src/pages/index.astro` : case « Visites par mois sur lsei.tv » (icône globe) après « Vues cumulées sur YouTube » (libellé précisé), affichée SEULEMENT si `fullMonth` (30 jours entiers après le 10/12/2026, date du comptage UE fiable → vers le 10/01/2027). Chiffre du site seul, jamais additionné à YouTube.
- `global.css` (fin) : grille `.hf-stats` en `minmax(128px)` + chiffres sans retour à la ligne ; avec 7 cases, chiffres un peu plus petits (`:has(nth-child(7))`) → une ligne sur grand écran ; téléphone : dernière case impaire en pleine largeur. Testé en local avec des chiffres fictifs (1366, 768, 375 px).
- À vérifier : premier passage réel de l'étape « Fréquentation du site » dans les journaux de refresh-data (requête GraphQL non testable en local, faute de clé).

## 🟢 15/12/2026 — /direct : nombre de spectateurs en direct
- `scripts/check-live.mjs` : chaque direct de `live.json` porte désormais `viewers` (= `liveStreamingDetails.concurrentViewers` YouTube, déjà interrogé ; `null` si YouTube ne le donne pas).
- `src/pages/direct.astro` : ligne « 👁 1 247 spectateurs en direct · il y a X min » sous le titre du direct (option B validée par Marc). Mise à jour EN PLACE à chaque lecture de live.json (60 s) + au changement d'onglet LIVE 1/2/3, sans reconstruire la zone → la vidéo en cours n'est jamais coupée (testé en local avec un faux live.json : 1 247 → 1 503, même iframe). Ligne masquée si pas de chiffre. Fraîcheur réelle = cadence de live-status.yml (~5 min).
- Chiffre 100 % YouTube, jamais additionné aux visiteurs du site (refus d'un compteur gonflé). Prochaine étape demandée : bloc « audience cumulée » honnête (YouTube / site étiquetés) — chiffres à fournir par Marc.

## 🟢 10/12/2026 — Mesure d'audience : Cloudflare Web Analytics
Le site n'avait aucune statistique de fréquentation exploitable. Choix d'un outil **gratuit, sans cookie et anonyme** (pas de bandeau de consentement requis, conforme RGPD) et déjà intégré à l'infra Cloudflare existante — plutôt qu'un Pixel Meta (inutile sans campagne pub payante) ou Google Analytics (cookies lourds).
- **Diagnostic** : Web Analytics était en fait déjà activé depuis ~4 mois mais en mode **« Activer, à l'exclusion des données des visiteurs de l'UE »** → quasiment aucun Français compté (16 vues en 4 mois). Basculé en **« Activer avec l'installation du Snippet JS »** (comptage de tout le monde + pose manuelle du script = fiable, pas dépendant du cache).
- **Code** : balise beacon ajoutée dans le `<head>` de `src/layouts/Base.astro` (`is:inline`, token `0da8ddf8…`). Couvre automatiquement toutes les vraies pages (4 546 vérifiées dans `dist` : accueil, hubs, fiches joueurs en URL-slug…). Les 1 887 pages restantes sont de simples redirections instantanées (pas besoin d'analytics).
- **Où voir les stats** : dash.cloudflare.com → Observability → Analytics → Web Analytics → lsei.tv.

## 🟢 08/12/2026 (3) — Nettoyage PNG orphelin
Supprimé `public/programme/2026-2027/…Saison 2026-2027 - Blackball - masters.png` (2,8 Mo), référencé **nulle part** (vérifié dans tout le dépôt) et doublon de son twin `.webp` (conservé, conforme à la convention « vignette webp de préférence »).

## 🟢 08/12/2026 (2) — Fiches joueurs : hero en WebP (gros gain vitesse)
Les fiches joueurs affichaient un détouré **PNG 800×800 de 400-700 Ko** en hero. Conversion en **WebP q86** (`alphaQuality:100`) : **62 Mo → 5 Mo (−92 %)**, chaque hero passe de ~700 Ko à ~60 Ko (indiscernable à l'œil, validé par Marc).
- `scripts/build-player-assets.mjs` : génère désormais aussi `cutouts/<slug>.webp` pleine taille (en plus du PNG source et de la vignette `thumb/`).
- Les **9 fiches** (`billard, femmes, mixte, espoir, junior, prestige, veteran, para-billard, para-billard-malvoyants /joueur/[id].astro`) pointent le hero sur `.webp` avec **repli PNG via `onerror`** (zéro changement de mise en page, aucun joueur ne perd sa photo).
- **Volontairement laissés en PNG** : `matchAffiche.ts` / cartes OG (`ogCard.ts`) → génération d'image côté serveur qui peut ne pas gérer le WebP. Les PNG restent donc nécessaires (source + repli + affiches + OG).

## 🟢 08/12/2026 — Page 404 personnalisée
Avant : une mauvaise URL affichait la 404 générique d'OVH (sans menu/logo). Ajout de `src/pages/404.astro` (layout Base, `noindex`, titre « Cette page a quitté le terrain », boutons vers Accueil/Vidéothèque/Direct/Disciplines/Programme/Actualités + lien recherche) et de `ErrorDocument 404 /404.html` dans `public/.htaccess` pour qu'Apache/OVH la serve réellement. Quick win #1 de la liste d'améliorations.

## 📋 Améliorations validées par Marc, à faire ensuite
- **#4 Fiabilité déploiement OVH** : déploiements FTP parfois ~1h qui bloquent la file de concurrence `deploy-ovh`. Tester **FTPS** (`protocol: ftps` dans deploy.yml + live-status.yml + refresh-data.yml) et vérifier le fichier d'état de synchro de SamKirkland/FTP-Deploy-Action (s'il est corrompu → ré-upload des 6 400 pages à chaque fois). Objectif : revenir à ~5 min.
- **Audits** : performance (Core Web Vitals / poids images), accessibilité (contrastes, alt, clavier), suivi SEO (idéalement avec export Search Console).
- Quick win #2 (mentions légales : directeur de publication + email contact) et bandeaux hero (photos à fournir) toujours en attente.

## 🟢 Mise à jour du 06/12/2026 (8) — lot « attirer plus de monde » (envoyé)
Demande de Marc : points 1, 2, 3, 5 et 6 du plan (le 4, liens depuis les fédérations, est écarté : la FFBB ne le fera pas).
- **Point 2 — pages basket dédiées** : `src/pages/basket/classement.astro` (tableau complet : points, marqués / encaissés, écart, 5 derniers résultats + texte) et `src/pages/basket/resultats.astro` (tous les scores par journée, la plus récente d'abord, prochaine journée, lien vidéo LSEI sur les matchs de Fougères). En-tête commun `src/components/BasketHead.astro` (onglets Championnat / Classement / Résultats / Calendrier / Vidéos + fil d'Ariane). Liens ajoutés dans `src/pages/basket.astro`.
- **Point 3 — fiches joueurs de basket** : `src/pages/basket/joueur/[slug].astro`, 143 fiches (une par joueur ayant sa photo dans `public/basket/<club>/`). Liste et adresses : `allNmPlayers()` / `nmPlayerHref()` à la fin de `src/data/basket.ts`. Les vignettes de l'effectif des pages clubs y mènent. Les fiches joueurs de BILLARD ne sont pas touchées (elles se créent déjà toutes seules).
- **Point 5 — page d'avant-tournoi billard** : `src/components/TournamentPreview.astro`, affichée à l'adresse du futur tableau (`/billard/saison/<saison>/tn/tn3/`) pour les tournois qui commencent dans les 45 jours et n'ont pas de résultats (`previewStops()` dans `seasons.ts`). Aujourd'hui : TN3 Saint-Nicolas-de-Port et TN4 Villeneuve-sur-Lot. Dès les résultats, la même adresse affiche le tableau. Masters uniquement. Bouton « Suivre le direct » en tête (Marc a confirmé le 06/12 que LSEI filme tous les TN du Masters, cette saison et les suivantes).
- **Point 6 — pages non indexées (2 096), lu dans Search Console** : rien de cassé. 892 « avec redirection » = adresses sans barre finale, normales (la version avec barre est indexée) ; 976 « détectées, pas encore explorées » = surtout des fiches joueurs de billard que Google n'a pas encore visitées (site récent, ça monte : 0 → 3 040 pages indexées depuis octobre) ; 140 doublons = pages `/replay/…` ; 56 erreurs 404 = restes de l'ancien site WordPress + 4 articles en brouillon (`draft: true` : blackball-masters-finale, clement-guiet-pour-mieux-revenir, coupe-du-monde-fistf-de-subbuteo-2026, patrick-landry-est-le-premier-a-jamais) ; 19 « noindex » voulues.
- **Point 1 — liens YouTube → site** : rien à coder. Consigne donnée à Marc : une ligne de lien en tête de description FAIT le 06/12 dans YouTube Studio : la description par défaut des mises en ligne commence par « 📺 Tous les directs et les replays : https://lsei.tv/ ». FAIT aussi le 06/12 pour l'existant : les 621 vidéos et les 1 653 directs (directs programmés à venir compris) ont la même ligne, seule en première ligne, le texte d'origine à la ligne suivante (choix de Marc : une seule ligne pour tout). Astuces YouTube Studio (Contenus > Modifier > Description > « Insérer au début ») : (1) YouTube supprime les retours à la ligne en FIN du texte inséré et colle la suite derrière ; il faut donc taper la ligne, puis Entrée, puis un caractère invisible U+200B (espace sans chasse) ; (2) l'onglet « Diffusions en direct » n'a pas de « Tout sélectionner » : faire page par page (50 lignes par page, 34 pages), en attendant la fin du bandeau « Modification des vidéos… » avant de changer de page (20 à 90 s) ; (3) une vidéo sans description peut ne pas recevoir la ligne (cas vu : `saXxWd9ux-s`, corrigée à la main) — d'autres vidéos vides ont pu passer au travers, non recensées. Petit reste visible : une espace en début de 2e ligne sur les vidéos (trace de la 1re insertion ratée), sans effet.
- **Aucun Short YouTube sur le site (demande de Marc, 06/12)** : les Shorts (vidéos verticales courtes) n'apparaissent plus ni en accueil, ni dans les replays, ni sur les fiches joueurs ; seuls les posts d'actualité peuvent en citer un. L'API YouTube ne dit pas si une vidéo est un Short : on teste l'adresse publique `youtube.com/shorts/<id>` (200 = Short, 303 = vidéo normale ; cookie `SOCS` obligatoire, sinon renvoi 302 vers la page cookies). Replays : `flagShorts()` dans `src/lib/youtube.ts` marque `short: true` dans `replays.json` (vidéos de 3 min max seulement) et `getReplays()` les écarte. Fiches joueurs billard : `scripts/shorts-filter.mjs` (appelé par `refresh-channel-billard.mjs`) les retire de `channel-billard.json` ; mémoire des vidéos déjà testées dans `src/data/cache/shorts.json`. À contrôler après le prochain rafraîchissement automatique (non testable en local, faute de clé YouTube).
- **Accueil, grille des disciplines sur téléphone/tablette (demande de Marc, 07/12)** : le grand cadre (pleine largeur) est celui du BILLARD et passe en tête, les six autres suivent deux par deux. Fait en CSS seulement (`order: -1` sur `[data-disc="billard"]` dans `.hf-disc .discs`, fin de `global.css`, bloc ≤ 940 px) ; l'ordre sur ordinateur ne change pas.
- Construction complète validée en local (5 865 pages).

## 📊 Relevé Search Console du 06/12/2026 — point de départ basket (avant effet du lot référencement)
Lu dans Search Console via l'extension Claude de Chrome (PC2), période 07/11 → 04/12/2026 (28 jours). À refaire vers le 27/12 pour comparer.
- **Pages clubs (`/clubs/…`)** : 117 clics, 6 500 affichages, taux de clic 1,8 %, position moyenne 7,8. Par page : Challans 40 clics / 1 588 aff. / pos. 7,0 ; Fougères 23 / 1 775 / 7,7 ; Rennes 14 / 578 / 8,4 ; Tarbes 8 / 219 / 7,6 ; Tours 7 / 444 / 7,9 ; Vitré 7 / 295 / 7,4 ; Chartres 4 / 389 / 8,2 ; Toulouse 3 / 247 / 8,8 ; Laval 3 / 241 / 8,8 ; Angers 3 / 223 / 9,1.
- Recherches qui y mènent : « challans basket classement » (9 clics, 334 aff., pos. 4,2), « challans basket » (2 / 192 / 10,1), « basket fougeres » (1 / 157 / 8,5), « fougères basket classement » (2 / 130 / 5,3), « fougères basket résultat » (1 / 124 / 9,7).
- **Page `/basket/`** : 85 clics, 5 860 affichages, taux 1,4 %, position 9,2. Surtout « classement nm1 basket poule b » (47 clics, 2 206 aff., pos. 7,1) et « basket nationale 1 poule b direct » (4 / 639 / 8,9).
- Lecture : le site est déjà en 1re page mais bas (positions 7 à 9), d'où un taux de clic faible. Les gens cherchent « classement » et « résultat ».
- Ensemble du site : 2 815 clics sur 3 mois ; 3 040 pages indexées, 2 096 non indexées ; 1 441 vidéos indexées.
- **Billard (`/billard…`), même période** : 261 clics, 6 390 affichages, taux de clic 4,1 %, position 6,7, sur 178 pages. En tête : Championnat du monde Blackball 2026 (41 clics / 544 aff. / pos. 4,7), fiche Guillaume Pawlak (21 / 1 039 / 2,8), fiche Killian Ballon (21 / 133 / 3,3), saison 2026-2027 (20 / 301 / 5,5), classement de la saison (10 / 103 / 4,0), fiches Christidis 9, Creach 8, Lechat 8, Lambert (6 / 598 / pos. 11,2), Beaufils (6 / 204 / 7,3). Recherches : surtout des noms de joueurs (« guillaume pawlak » 14 clics / 815 aff. / pos. 2,5) et « championnat du monde de billard 2026 ».
- **Site entier, 28 jours** : 1 070 clics, 30 200 affichages, taux 3,6 %, position 8,1. Accueil 190 clics, /basket/ 78, /direct/ 37, bowling 29.

## 🟢 Mise à jour du 06/12/2026 (7) — Textes de présentation des 12 autres clubs
- Nouveau fichier `src/data/basket-clubs-intro.ts` : deux paragraphes + site officiel pour chacun des 12 clubs (Fougères garde sa fiche dans `clubs.ts`). Faits vérifiés le 06/12 sur les sites officiels des clubs et Wikipédia ; capacités de salle et points contradictoires laissés de côté.
- `src/pages/clubs/[slug].astro` : la rubrique « Le club » (et son lien dans le menu) s'affiche pour tous ; bouton « Site officiel du club » ; site officiel ajouté aux données structurées ; texte sur une seule colonne quand il n'y a pas de chiffre marquant (`.kcl--solo`).
- ✅ Trois noms officiels corrigés le 06/12 avec l'accord de Marc, d'après les sites des clubs : « Toulouse Basketball Club », « Aurore Vitré Basket Bretagne », « CEP Lorient Breizh Basket » (`src/data/basket.ts`).
- ⚠️ Laval : champion de NM2 et Trophée Coupe de France 2026 reposent sur un seul média (info.fr).
- **Search Console** : lsei.tv y est déjà validé (`public/google5fddc912feb6663b.html`). Pour lire les chiffres : extension Claude dans Chrome connectée sur le PC, ou exports Performances + Indexation déposés dans le dossier. Effet mesurable dans 2-3 semaines.

## 🟢 Mise à jour du 06/12/2026 (6) — Référencement des pages basket
- `src/data/basket.ts` : champ `official` (nom officiel) pour les 13 clubs de la poule, **validés par Marc le 06/12** (Pays de Fougères Basket, Vendée Challans Basket, Union Rennes Basket 35, Étoile Angers Basket…).
- `src/pages/clubs/[slug].astro` : titre de page « {nom officiel} : résultats, calendrier et vidéos NM1 », description réécrite, titre principal = nom officiel, sous-titres enrichis (« Vidéos : résumés et matchs », « Calendrier et résultats », « Classement NM1 »), données structurées (équipe avec effectif et entraîneur, fil d'Ariane, prochain match).
- `src/pages/basket.astro` : titre « Basket NM1 … : résultats, classement, calendrier » et description réécrite.
- Reste possible : 2-3 phrases de présentation pour les 12 autres clubs (seul Fougères en a) ; accès Search Console toujours manquant pour mesurer.

## 🟢 Mise à jour du 06/12/2026 (5) — Logo FFBB sur /basket/ + menu téléphone
- `src/pages/basket.astro` : logo **FFBB NM1 « Site officiel »** dans le bandeau du haut (`.nb-h-row`, `.nb-ffbb`), lien vers nm1.ffbb.com/saison-reguliere (nouvel onglet). Sous le titre sur téléphone.
- `src/components/Header.astro` : le **menu du téléphone se replie** dès qu'on touche la page en dehors (et avec Échap). Ce toucher ne fait que replier : le clic qui suit est absorbé (`swallow`) pour ne pas ouvrir le lien placé dessous. Vaut pour tout le site.
- Le lot référencement basket, resté en local à ce moment-là, est parti dans la mise à jour (6) ci-dessus.

## 🟢 Mise à jour du 06/12/2026 (4) — Pages clubs : liens vidéo complétés
- `src/pages/clubs/[slug].astro` : nouvelle fonction `cites(titre, club)` — un titre YouTube « cite » un club s'il contient sa ville, son nom ou un sigle (`ALIAS` : PFB, URB, JSA, VCB), en mots entiers et sans ponctuation. Règle « Les Sables d'Olonne » / « Les Sables-d'Olonne » et les titres du type « PFB v URB ».
- Elle sert à la fois à la liste « Les vidéos du club » et au rattachement match → vidéo. Garde-fou : la vidéo doit être sortie **dans les 21 jours** après le match.
- Résultat : Fougères 7 matchs reliés (5 avant), la page des Sables affiche sa vidéo, Rennes et Challans en gagnent une.
- Photos de l'effectif et du staff : texte alternatif remis (nom + club), retiré par erreur dans la refonte.
- Le « reste à faire » de la mise à jour (2) ci-dessous est donc traité.
- **Référencement des pages basket (analysé, RIEN de fait)** : le titre principal ne contient pas « basket » ; noms officiels des clubs absents (liste à faire valider par Marc avant intégration) ; pas de données structurées (équipe, matchs, vidéos, fil d'Ariane) ; descriptions à réécrire ; seuls Fougères a un texte de présentation.

## 🟢 Mise à jour du 06/12/2026 (3) — Pages clubs : retour au championnat dans le menu
- `src/pages/clubs/[slug].astro` : le lien « ← Championnat NM1 » quitte le bandeau coloré (peu visible) et devient le **premier élément du menu de la page** (`.kn-back`), en bouton à contour, avant Vidéos / Calendrier / Classement / Effectif. Demande de Marc.

## 🟢 Mise à jour du 06/12/2026 (2) — Pages clubs : adversaire cliquable
- `src/pages/clubs/[slug].astro` : dans « Dernier match », « Prochain match » et le calendrier, le **logo + le nom de l'adversaire** mènent à sa page `/clubs/<slug>` (nom souligné d'un trait discret). Le club de la page ne renvoie pas vers lui-même.
- « Prochain match » : l'adresse de l'adversaire est ajoutée au calendrier envoyé au navigateur (champ `u` de `#cl-fixtures`) pour que le lien suive quand le prochain match change.
- ⚠️ `clubHref` est déclaré APRÈS le bloc `fixtures` dans le frontmatter : ne pas l'utiliser plus haut (erreur « before initialization »).
- Reste à faire (signalé à Marc, pas demandé) : deux liens match → vidéo manquent sur Fougères (Les Sables d'Olonne du 25/09 ; résumé contre Rennes titré « PFB v URB ») et la page des Sables n'affiche aucune vidéo (nom de ville non reconnu dans les titres).

## 🟢 Mise à jour du 06/12/2026 — Pages clubs de basket « Jour de match »
- `src/pages/clubs/[slug].astro` **réécrit** (gabarit commun aux 13 clubs de la Poule B). Fin du « site dans le site » sombre : la page reprend le **thème clair et le menu LSEI** (`chrome` par défaut), couleur du club en accent (`--cc`).
- Ordre : bandeau club compact (logo sur blanc, classement, V–D, points, 5 derniers matchs ; photo en fond pour Fougères) → sous-menu → **Dernier match | Prochain match** → **vidéos du club** (titres « Résumé / Interview / Match intégral · affiche ») → calendrier → classement → effectif + staff → le club.
- **Calendrier replié** : 3 derniers joués + 3 prochains, bouton pour tout voir. **Classement replié** : 5 lignes autour du club. Mécanisme commun `data-fold` / `data-fold-btn` / `.k-x`.
- **Lien match → vidéo** (`matchVids`) : l'adversaire est lu dans le titre YouTube, puis on prend le dernier match joué contre lui avant la mise en ligne de la vidéo. Les numéros de journée des titres YouTube ne sont PAS fiables (ne pas s'en servir).
- Effectif : les grands numéros sont retirés (c'étaient des rangs de fichier, pas des numéros de maillot).
- Le « prochain match » reste recalculé côté navigateur (`#hero-next`, `#cl-fixtures`).
- Vérifié en local sur Fougères et Rennes (ordinateur, tablette 768, téléphone 375) ; les 11 autres clubs s'ouvrent mais n'ont pas été regardés un par un.

## 🟢 Mise à jour du 05/12/2026 (3) — Bloc week-end sans vide + article du résumé
- `src/components/WeekendBlock.astro` : quand le week-end n'a qu'**un seul résultat et 1 ou 2 vidéos** (basket seul), mode `wk-body--duo` : sur ordinateur (≥ 861 px) le score à gauche en plus grand, les vidéos à droite ; sur tablette/téléphone le score et les vidéos prennent toute la largeur. Les autres week-ends (finales de billard, plusieurs résultats) sont inchangés.
- Vidéos du bloc : le nom précise « Résumé · … » ou « Interview · … » (deux vidéos du même match portaient le même titre), le résumé passe avant l'interview, et l'intitulé dit « N vidéos » quand il n'y a pas que des résumés.
- `src/content/social/2026-12-05-youtube-resume-pfb-challans.md` : article **créé à la main** pour le résumé Pays de Fougères – Challans (vidéo `rWoiHgAZG80`, texte = description YouTube de la vidéo). Aucun post public YouTube n'attachait cette vidéo (le seul post du jour porte l'interview `CKs4PZ8uhYo`). ⚠️ Si Marc publie plus tard le vrai post du résumé, l'import automatique créera un doublon : en retirer un.

## 🟢 Mise à jour du 05/12/2026 (2) — Page Actualités : un seul fil
- `src/pages/actualites/index.astro` : fin des deux sections concurrentes (« À la une – Les articles » / posts). Désormais **une seule « À la une »** (la publication la plus récente + les 2 suivantes) puis **un seul fil « Toutes les actus »** : articles éditoriaux et posts YouTube mélangés, triés par date, groupés par mois, filtres par sport. Chaque carte porte sa nature (Vidéo / Post / Article / Dossier).
- Les 12 articles du Mondial de Blackball 2026 sont regroupés en **une carte « Dossier »** qui mène à `/billard/championnat-du-monde-blackball-2026`.
- Le drapeau `featured` ne remonte une publication en tête que **30 jours** (`FEATURED_DAYS`) ; ensuite c'est la date qui décide.
- Le bandeau « Ne ratez rien » (réseaux) passe **en bas de page**. Titres longs coupés à 3-4 lignes (`line-clamp`).
- Les constantes `SHOW_ARTICLES` / `CDM` n'existent plus dans cette page.

## 🟢 05/12/2026 — Rafraîchissements du soir (vidéos/posts)
`refresh-data.yml` tournait 2×/jour (08h30 + 15h00 UTC). Passé à **4×/jour** : ajout de **20h00 UTC** (~21h hiver, après le travail) et **22h00 UTC** (~23h hiver, fin de soirée). Objectif : une vidéo YouTube ou un post mis en ligne le soir sort le soir même, sans attendre le lendemain matin. Quota YouTube OK (reset à ~08h UTC, les 4 passages sont dans la même journée de quota). Rappel : **Actions → « Rafraîchir les vidéos YouTube » → Run workflow** force une publication immédiate (~3-4 min).

## 🟢 Mise à jour du 05/12/2026 — Post YouTube importé à la main
- Marc a publié un post sur YouTube après le passage automatique de 18h20 ; import lancé à la main (`node scripts/fetch-youtube-posts.mjs`) → `src/content/social/2026-12-05-youtube-UgkxpaciIK.md` (résumé Pays de Fougères – Challans).
- Rappel : l'import des posts n'est pas en temps réel, il suit les passages de `refresh-data.yml`. Un seul nouveau post était visible sur la page publique de la chaîne (Marc en annonçait deux).

## 🟢 Mise à jour du 04/12/2026 (8) — Alignements téléphone / tablette
Demande de Marc : « rien n'est aligné » sur téléphone, regarder aussi la tablette. Règles regroupées en fin de `src/styles/global.css` (bloc « Alignements téléphone / tablette »).
- **Programme** : onglets pleine largeur, sports sur une ligne (`.pg-fbar` > `.pg-filter` + légende ; icônes et compteurs masqués ≤560px).
- **Vidéothèque / Disciplines** (`.dz-jump`) : 2 colonnes égales sur téléphone, 4 sur tablette, nombre calé à droite.
- **Hub Blackball** : 3 chiffres en colonnes, « Aussi en billard » en boutons, `.hub-switch` sur une ligne défilante (≤940px).
- **Basket** : raccourcis sur une ligne (« Pays de » masqué sur téléphone), 3 chiffres en colonnes ; `grid-template-columns: minmax(0, 1fr)` sur le héros (sinon débordement).
- **Saison billard** : sous-menu `.hub-links` en grille 3 colonnes, fil d'Ariane sur une ligne, 3 chiffres en colonnes, « Prochaine étape » sur 2 lignes (`SeasonHero.astro`) ; calendrier `.etape` : lieu en entier sur sa ligne.
- **Pages de match** (`MatchAffiche.astro`) : photos alignées en haut.
- **Accueil** : `.sec-head` passe le lien sous le titre, dernière discipline impaire en pleine largeur, chiffres LSEI en grille 2 colonnes (plus de carrousel), bandeau `.rdv-card` compact.
- **Texte justifié** : Marc veut les paragraphes justifiés, y compris sur téléphone. `.club-txt p` et `.cl-intro p` repassés en `justify`. Les courtes accroches de héros restent à gauche.
- ⚠️ Dev : après une écriture par script, faire `touch` du fichier, sinon le serveur de dev garde l'ancien CSS.

## 🟢 Mise à jour du 04/12/2026 (7) — Bloc week-end sur téléphone + couleur du joueur en recherche
- `src/components/WeekendBlock.astro` (≤600px) : scores alignés dans une colonne fixe (noms coupés proprement), étiquette de la vidéo sous la vignette (ne masque plus l'image), « Voir les N vidéos » en bouton sous le carrousel.
- Recherche : le joueur s'affiche sur la couleur de sa fiche (`band`/`band2` de `player-colors.json`) au lieu du fond noir. Miniatures légères `public/billard/cutouts/thumb/<slug>.webp` (260px, ~8 Ko) générées par `scripts/build-player-assets.mjs` (en même temps que le détourage). `recherche-index.json.ts` : `thumb`, `cut`, `from`, `to`.

## 🟢 Mise à jour du 04/12/2026 (6) — Recherche sur téléphone
- `src/pages/recherche.astro` : sur téléphone (≤640px) les résultats passent en liste compacte (vignette à gauche, texte à droite ; joueur = photo ronde), styles `is:global` préfixés `#results` (cartes créées par le script). Croix native du champ masquée (doublon). Ordinateur inchangé.

## 🟢 Mise à jour du 04/12/2026 (5) — pages « rendez-vous » + titres SEO
- **Une page par événement** : `src/lib/rendezVous.ts` + `src/pages/rendez-vous/[slug].astro`. Créées seules depuis `cal2627` (TN1→TN8, Coupe, Championnats de France) et `src/data/calendrier.ts` (foot Ploufragan). Adresse fixe, 3 temps : avant (dates, lieu, J-x, directs YouTube du même sport pendant les jours de l'événement), pendant (« En direct » via live.json), après (vainqueurs par catégorie via `getWeekends()`, vidéos rangées par compétition). JSON-LD SportsEvent. Pas de page ici pour le basket (/replay/<id>/) ni le Tournoi des Champions (page dédiée).
- ⚠️ Non testé en réel : l'affichage d'un direct de billard programmé (aucun annoncé le 04/12) → à vérifier au 1er direct du TN3.
- **Programme** : toute la ligne est cliquable (`.pg-btn--go::after`) ; les lignes billard/foot mènent à `/rendez-vous/<slug>/` (« Voir le rendez-vous »).
- **Référencement « vidéos blackball »** : `/disciplines/<sport>/` → titre « Vidéos de blackball et de billard : N replays (…) » (table `SEO`, nombre automatique) + ligne visible `.dh-count` ; hub Blackball → « Blackball : classements, résultats et vidéos du circuit national FFB » ; vidéothèque → « Vidéothèque : N vidéos de sport en replay ».

## 🟢 Mise à jour du 04/12/2026 (4) — Programme sans bouton Agenda
- `src/pages/programme.astro` : bouton « ＋ Agenda » (Google Agenda) retiré des cartes, à la demande de Marc. Le bouton « Ajouter à mon agenda » des pages de direct à venir (/replay/) est conservé.

## 🟢 Mise à jour du 04/12/2026 (3) — navigation, 3 lots + fusion Levent Afyon
- **Pages de match** (`src/pages/replay/[id].astro`) : titres lisibles (niceTitle) dans « Autres vidéos de ce tournoi » et « Dans la même discipline » ; bandeau « Match précédent / Match suivant » (`.rp-pn` : billard = même tournoi, basket = saison, autres = même compétition) ; liens de retour `.rp-back` (tournoi, classement, hub basket) ; basket sans journée → date dans le titre (plus de titres en double). `niceTitle.ts` reconnaît aussi « A v B ».
- **Menu « Disciplines » déroulant** sur ordinateur (`Header.astro` `.nav-dd`, styles dans `global.css`) : Billard Blackball (classements Masters/Femmes de la saison vitrine), Basket NM1, autres sports.
- **Page Basket** : raccourcis `.nb-jump` (Clubs, Classement, Matchs, Vidéos, Pays de Fougères) ; calendrier ouvert sur « En ce moment » (−10 j / +14 j), bouton « Toute la saison ». Ancres `#classement`, `#matchs`.
- **Recherche** : index sorti de la page → `src/pages/recherche-index.json.ts` (chargé par fetch).
- **Levent Afyon** : 2 identifiants Cuescore (134323 ancien, 35337961 actuel) fusionnés via `PLAYER_ID_ALIASES` + `fixIds()` dans `src/data/billard/seasons.ts` (validé par Marc). Fiche unique `/billard/joueur/levent-afyon/` ; `levent-afyon-2` redirigée en 301 dans `public/.htaccess`.

## 🟢 Mise à jour du 04/12/2026 (2) — Programme : rendez-vous ajoutés
- Tournoi des Champions (palets) : les éditions `upcoming` de `src/data/palets/tournoi-champions.ts` s'affichent seules sur /programme/ (lien « Voir le tournoi »).
- Nouveau `src/data/calendrier.ts` : rendez-vous saisis à la main (« Au calendrier », confirmés par un direct YouTube du même sport). 1er : finales Coupe de Région Bretagne (Ligue de Bretagne de football), 12-13 juin 2027, Ploufragan.

## 🟢 Mise à jour du 04/12/2026 — Programme : un seul « Direct annoncé »
- `src/pages/programme.astro` : badge rouge « ● Direct annoncé » uniquement sur le PROCHAIN week-end de directs (1er direct programmé + 3 jours) ; les directs plus lointains = « Diffusion prévue » (contour rouge) ; dates non confirmées = « Au calendrier ». Légende à 3 états.
- Bandeau au-dessus de la liste : « Direct annoncé · Vendredi 4 décembre » ou « 3 directs annoncés · 18-20 déc ».
- Dans le navigateur (toutes les 60 s) : un direct terminé (vu en direct puis absent de live.json, ou 3 h après son début) disparaît et le badge rouge passe au week-end de directs suivant, sans attendre un build.
- Cadre « Prochain rendez-vous » : « ● Direct annoncé » (au lieu de « En direct sur LSEI »).
- Tri corrigé : `live` undefined (calendrier) vs false (YouTube) cassait l'ordre (29 janv. avant le TN4 du 15 janv.).

## 🟢 Mise à jour du 03/12/2026 — bloc « Le week-end sport » (avant Fougères – Challans du 4/12)
`src/lib/weekend.ts` : (1) `currentWeekend()` garde le dernier week-end **21 jours** (avant 14) → le bloc ne disparaît plus le vendredi soir pendant le direct, il est remplacé dès que le week-end suivant a un résultat ou une vidéo ; (2) `weekendLabel(k, fromFriday)` : « 4-6 décembre » s'il y a un match ou une vidéo le vendredi ; (3) basket : `fridayOf(date, 2)` → un match du mardi/mercredi est rattaché au week-end précédent, avec son jour dans l'intitulé (« · mardi 15 ») ; vidéos rattachées jusqu'au mercredi ; `WeekendGame` porte `date`, `homeLogo`, `awayLogo`. `WeekendBlock.astro` : sans finale de billard, les matchs de Fougères passent **en grand** (cartes avec logos, score, vainqueur en orange, `.wk-bug--bas`).
Calendrier des mises à jour automatiques : 10 h 30 et 17 h (refresh-data.yml) ; score basket = nm1.ffbb.com.

## 🟢 Mise à jour du 01/12/2026 (3) — audit des pages sports, lots A à C
**Lot A** : nouveau `src/lib/niceTitle.ts` (`niceTitle()` : titre YouTube → titre lisible, affiche « A vs B » en tête, saison/dates retirées ; `niceCase()` : MAJUSCULES → casse normale, sigles FC/CDF/NM1/TN2 gardés, petits mots en minuscules ; un morceau déjà en casse normale n'est pas retouché). Utilisé par `VideoGrid.astro` (toutes les pages vidéos : sports, vidéothèque, catégories billard) et `recherche.astro` (titres des résultats ; la recherche porte toujours sur le titre brut). `VideoGrid` : classe `cards--v vgrid` → 2 vignettes par ligne sur téléphone (palets : 11 300 → 5 700 px). Pages sport (`disciplines/[slug]/[...page].astro`, hors billard) : boutons « Compétitions » (`compChips`, compétition = 1er morceau du titre, ≥ 2 vidéos, ≥ 2 compétitions, 6 max) → `/recherche/?q=…`. Le filtre Saison existait déjà.
**Lot B** : `/clubs/` (avant : 403) → `src/pages/clubs/index.astro` redirige vers `/basket/#clubs` (ancre ajoutée dans `basket.astro`, exclu du sitemap). 9 pages saison des catégories billard : titre de la vidéo à la une via `niceTitle`. Page vidéos basket : titre « Basketball · toutes les vidéos · Pays de Fougères Basket » + bandeau `.to-hub` vers la NM1 (même bandeau vers le hub Blackball sur la page vidéos billard).
**Lot C** : `bowling-bpt.ts` : `endIso` + `currentEdition()` calcule le statut par la date (au build) ; `bowling.astro` : après la fin → « Édition 2026 terminée », phrase de clôture, bouton « Les matchs en vidéo » (#videos), « Les favoris annoncés ». Édition 2027 : renseigner `startIso`/`endIso`.

## 🟢 Mise à jour du 01/12/2026 (2) — audit navigation, lots 1 à 3
**Lot 1 — menu** : `Header.astro` : « Vidéothèque » dans le menu (ordinateur + téléphone, actif = `replays`) ; menu téléphone : ligne « Accès direct » (Billard Blackball, Basket NM1, Palets — `.mn-sports`). `site.ts` : `hub` du billard = `/billard/blackball/` (Disciplines, bas de page) ; `/billard/` redirige vers le hub Blackball ; hub Blackball : ligne « Aussi en billard » (snooker, américain, toutes les vidéos billard — `.bb-also`). `/billard/hub/` existe toujours (fil d'Ariane). `Footer.astro` : + Programme, Week-ends sport, Actualités, Rechercher.
**Lot 2 — page tournoi** (`TournamentBoard.astro`, les 7 compétitions) : en haut, carte vainqueur (photo, score de finale) + finaliste et demi-finalistes ; « Les matchs filmés » (vidéos du TN, ordre finale → 1/16, défilement au doigt ≤ 860 px) ; puis « Le tableau complet ». **Bug corrigé** : comparaison de saison « 2026 / 2027 » ≠ « 2026/2027 » → aucune vidéo n'était reliée aux matchs du tableau (▶ « match filmé » absent partout).
**Lot 3** : pages de match (`replay/[id].astro`) : titre lisible `niceTitle` (affiche « A – B · phase · tournoi », basket « NM1 · Journée N », sinon titre YouTube nettoyé ; MAJUSCULES → casse normale) dans le `<h1>` et le `<title>` ; fil d'Ariane sur la page tournoi ; `HubNav` : lien « ‹ Blackball » (flèche seule ≤ 600 px) ; pastilles d'initiale qui remplissent le rond (global.css). Fiches joueurs non redessinées.

## 🟢 Mise à jour du 01/12/2026 — aperçus Facebook réparés + affiche du prochain direct
- **Aperçus Facebook cassés** (cadre gris, débogueur « 418 ») : l'origine OVH répondait **429** au robot `facebookexternalhit` (rafales). Corrigé **dans Cloudflare** (rien dans le code) : Cache Rule « Aperçus Facebook… » (UA facebookexternalhit/facebot/meta-externalfetcher → cache 24 h, 3xx-5xx non gardés, hors /admin et /live.json) + Smart Tiered Cache ; réglage « Accès aux bots IA » : Agents = Autoriser, Entraînement = Interdire. Débogueur Facebook : 206 + image OK.
- **Image de partage de l'accueil = affiche du prochain direct** (maquette 1A choisie par Marc) : `src/lib/nextDirect.ts` (direct en cours, sinon prochain annoncé ≤ 14 j via `getBroadcasts` ; affiche via `matchAffiche` : logos NM1 ou détourés billard ; sans affiche → titre en grand) ; `renderAfficheCard()` dans `src/lib/ogCard.ts` ; `src/pages/og/home.jpg.ts` choisit affiche ou carte marque ; `index.astro` : `image=/og/home.jpg?v=<id vidéo>` (la version change avec le direct → Facebook/Cloudflare reprennent la nouvelle image). Recalculé à chaque build (2×/j).
- Maquettes des autres images (week-end, tournoi, saison, programme) faites mais **non retenues** pour l'instant (Marc : « 1A seulement »).

## 🟢 Mise à jour du 30/11/2026 — bloc week-end « façon télé » + lien du hub Blackball
- **Bloc « Le week-end sport »** (`src/components/WeekendBlock.astro`, accueil + pages `/week-end/`) refait sur la **maquette A choisie par Marc** : bandeau sombre façon tableau d'affichage télé (même rendu en thème clair et sombre) ; **finales Masters et Femmes en grand** (vainqueur + score sur fond bleu, finaliste en gris) ; autres catégories + basket en petit (3 colonnes ordinateur, 2 tablette, 1 ligne par catégorie sur téléphone) ; vidéos avec **étiquette du tour** sur la miniature (« Masters · 1/2 finale », « Femmes · 1/16 finale », « Basket · NM1 · J13 », couleur rose Femmes / orange basket), noms en minuscules (« Lambert vs Coz »), vidéo sans affiche → « 1/8 finale · Albi ». Défilement au doigt conservé (≤ 860 px). Lien « Basket : classement et calendrier » seulement sur la page du week-end. Plus de composant `Thumb` dans ce bloc (miniature en fond).
- **Hub Blackball** (`src/pages/billard/blackball.astro`) : le cadre « Prochaine étape » (dont le texte dit « Classement Masters → ») menait à l'accueil de la saison → mène maintenant à `/billard/saison/<saison>/classement/`. (Pas de page TN avant que le tournoi soit joué.)

## 🟢 Mise à jour du 29/11/2026 (5) — vidéos du week-end en défilement
Demande de Marc : sur téléphone et tablette (≤ 860 px), les vidéos du bloc « Le week-end sport » de l'accueil **défilent de gauche à droite** (toutes, ex. 7), avec la suivante qui dépasse pour inviter à glisser ; le lien « Voir les N vidéos » reste. Ordinateur inchangé (4 vidéos ; au-delà, classe `.wk-card--x` masquée). `src/components/WeekendBlock.astro` : toutes les vidéos rendues, carrousel `scroll-snap` ; colonne `minmax(0,1fr)` + `min-width:0` pour éviter le débordement de la page.

## 🟢 Mise à jour du 29/11/2026 (4) — ordre de l'accueil + nom du bloc
Demande de Marc : sur l'accueil, la section **« 7 disciplines »** passe **au-dessus** du bloc week-end (ordinateur ET téléphone : le bloc `.home-wk` est désormais dans `.home-flow` juste après `.hf-disc`, classe `hf-wk` ; ordre téléphone : disciplines → week-end → replays/classements → actualités → basket → chiffres → partenaires → outils).
Le bloc **« Le week-end LSEI » devient « Le week-end sport »** (bloc, titres des pages `/week-end/`, liste « Les week-ends sport », fil d'Ariane, nomenclature). Adresses `/week-end/…` inchangées.

## 🟢 Mise à jour du 29/11/2026 (3) — refonte design lots A, B et C2
Suite à l'audit design complet (15 pages types). Fiches joueurs NON touchées (seule leur barre de menu billard change).
**Lot A — la base**
- **Police de texte Barlow auto-hébergée** (`public/fonts/barlow-*.woff2`, licence SIL OFL, 400-800 + italique 400) : `--sans` = Barlow, `--serif` = `var(--sans)` (Georgia supprimée), `--display` Oswald + repli Barlow. Même rendu Windows/iPhone/Android.
- **Page replay** (`src/pages/replay/[id].astro`) : bandeau « écran » `.rp-stage` (fond sombre teinté couleur du sport, lecteur large, titre + repères saison/date/durée/vues, fiches joueurs, « Voir sur YouTube », partage) ; dessous, cartes Le match / tournoi / confrontations ; sans texte → vidéos associées en pleine largeur (`.watch--solo`).
- **Vidéothèque** (+ par saison) : nouvel en-tête `src/components/LibraryHero.astro` (style `.dz-hero`/`.dz-jump`, **déplacé de disciplines/index.astro vers global.css**).
- **« La web TV »** (`src/pages/le-club.astro`) réécrite : en-tête sombre + chiffres réels (API YouTube), mosaïque « Ce que nous filmons » (dernière image de chaque sport), implication, partenaires, appel aux clubs.
**Lot B — s'y retrouver**
- `HubNav.astro` : la rangée HubSwitch (9 compétitions) devient un **menu déroulant** `<details class="hub-pick">` sur le nom de la compétition (1 rangée de menus en moins ; ferme au clic extérieur / Échap). `HubSwitch.astro` reste utilisé seul sur `billard/blackball.astro`.
- Vidéothèque d'un sport à hub : fil d'Ariane « Disciplines › Billard › Vidéothèque » (lien vers le hub).
- Accueil téléphone réordonné (`.home-flow` + classes `hf-*`, ≤ 760 px) : replays puis classements → actualités → basket → disciplines → chiffres → partenaires → outils. Ordinateur inchangé.
- Fondus d'apparition `.reveal-*` neutralisés partout (seul l'en-tête de l'accueil reste animé).
**C2 — « Le week-end LSEI » (100 % automatique, aucun montage)**
- `src/lib/weekend.ts` : week-end = ven→lun (résultats) / ven→mar (vidéos), depuis `WEEKEND_START` 2026-09-01 ; finales des 9 compétitions (results-*.json), matchs de Pays de Fougères (poolCalendar + cdfCalendar), vidéos de la chaîne ; noms Cuescore en majuscules → `niceName()`.
- `src/components/WeekendBlock.astro` : sur l'accueil (`.home-wk`, avant `.home-flow`) tant que le dernier week-end a < 14 jours ; pages `src/pages/week-end/[date].astro` + `index.astro`.
- **Résumés** : `isResume()` dans `src/lib/youtube.ts` (titre « RÉSUMÉ », secours « A vs B » < 10 min) → kicker « Résumé » ; `counterpartOf()`/`matchKey()` relient résumé ↔ match (discipline + TN/journée + phase + affiche) → bouton « Voir le résumé » / « Voir le match en intégral » sur les pages replay. Règle écrite dans `NOMENCLATURE-TITRES-YOUTUBE.md`. Marc publiera ses résumés (billard + basket) sur la même chaîne.
- Lot C d'origine (extraits vidéo, rendez-vous éditorial) **abandonné** (pas de temps de montage) ; C1 (calendrier à s'abonner) refusé ; C3 (images de partage par match) et C4 (favoris) non décidés.

## 🟢 Mise à jour du 29/11/2026 (2) — audit design, points 3 à 5
Bloc « Audit design 29/11/2026 » en fin de `src/styles/global.css` (+ 4 attributs dans `src/pages/index.astro`) :
- **Textes** : podiums Blackball (`.bpod-*`), basket (`.nbh-*`), cartes replay (`.rcard-*`), `.disc-cta`, compte à rebours (`.hcb i`, `.hcl`), `.rdv-k`, `.foot h4` agrandis (≥ 11-12 px).
- **Contrastes** (≥ 4,5:1 en clair) : nouvelles variables `--gold-ink`, `--billard-ink`, `--keep` (claires/sombres) ; classe **`.tone`** = couleur de sport `--dc` assombrie en thème clair (`color-mix`), intacte en sombre — les `style="color:…"` des eyebrows/étiquettes de l'accueil passent en `style="--dc:…"` + `class="tone"`. `.social-more`, pastille `.cap .disc`, `.subfoot`, `.goodies-head .eyebrow` foncés. Pastille du 4ᵉ (`.bpod-rk` hors r1-r3) lisible en sombre.
- **Zones tactiles** (≤ 760 px) : `.soc-sm` 36 px, `.sec-head a.link`, `.goodie-main`, `.foot ul a`, `.subfoot a` agrandis par padding (mise en page inchangée). Accueil mobile : 23 → 1 lien < 32 px (reste « En savoir plus » du bandeau cookies).
Fiches joueurs non touchées.

## 🟢 Mise à jour du 29/11/2026 — audit design, 2 défauts visibles corrigés
Audit design (ordinateur 1366 px + téléphone 375 px : accueil, /direct, replay, hub Blackball ; fiches joueurs exclues).
1. **Une de l'accueil** (`src/pages/index.astro`) : pour un match À VENIR, le script `sync()` (relit `live.json`) appelait `revertSelf()` sans snapshot → remplaçait « En direct bientôt » par « À revoir » + « Voir le replay » malgré le compte à rebours. Désormais ce repli ne s'applique que si la une a été fabriquée EN DIRECT (`builtLive`) ou est passée en direct côté client (`curLiveId`).
2. **/direct** (`src/pages/direct.astro`) : la liste « Prochains directs programmés » et le cadre « Hors antenne » sont injectés en JS (`innerHTML`) → le CSS scopé d'Astro ne s'y appliquait pas (texte collé). Les 29 sélecteurs `.live-*` / `.dru*` sont maintenant écrits `#live-zone :global(...)` (limités à la zone, `.live-title` existe aussi dans `global.css`).
➡️ **Reste de l'audit design (non fait)** : (3) textes < 12 px (98 sur l'accueil, rangs/pts des classements à 9-10 px) ; (4) contrastes faibles des mini-classements (doré « En tête » 1,96, gris 3,19, bleu 4,23) ; (5) zones tactiles < 32 px (23 sur l'accueil mobile). Optionnel : justification des paragraphes sur téléphone, accueil mobile très long (7 030 px), texte de contexte sur les vieux replays.

## 🟢 Mise à jour du 28/11/2026 (3) — audit SEO lsei.tv + corrections
Audit SEO (skill `seo-audit`) : 9 pages types en ligne + sitemap (3 804 URL) + build local. Socle sain (200, canonicals, JSON-LD, alt, poids < 200 Ko). Corrections livrées :
1. **Pages-relais** `/billard/ /mixte/ /veteran/ /femmes/ /espoir/ /junior/ /prestige/ /palets/ /para-billard/ /para-billard-malvoyants/` (`src/pages/<x>/index.astro`) : cible avec « / » final (plus de 2ᵉ redirection 301 OVH vers `:443/…/`), canonical **absolue**, `noindex`. **Retirées du sitemap** avec `/recherche/` (filtre dans `astro.config.mjs`). Cartes du hub `billard/blackball.astro` → lien direct vers la saison vitrine de chaque catégorie.
2. **Replays aux titres YouTube identiques** (95 titres sur 323 pages, ex. « 21/22 - BILLARD - Coupe de France » ×20) : `replay/[id].astro` calcule un `dupTag` dans `getStaticPaths` → `<title>` = titre · date (· « vidéo N/M » si même jour) ; description de secours idem. H1 inchangé.
3. **Pagination** (vidéothèque, disciplines, catégories billard, saisons) : « — page N » dans titre et description (`const pg` dans les 6 `[...page].astro`).
4. **Accueil** : H1 stable masqué visuellement (`.vh` dans `global.css`) « LSEI — Le Sport en Image : la web TV des sports authentiques, en direct et en replay » ; le titre de la une `.mhero-h` passe en `<h2>` (le JS le cible par classe, inchangé).

➡️ **À faire côté Marc** : Cloudflare → SSL/TLS → Edge Certificates → **« Always Use HTTPS »** (aujourd'hui `http://lsei.tv/` répond 200 sans redirection, pas de HSTS).
Non traité (faible impact) : 48 noms en MAJUSCULES (fiches Mixte/Femmes, saisie Cuescore) ; pas de `lastmod` dans le sitemap. Idée suivante : analyser les exports Search Console (Performances + Indexation) pour mesurer l'effet sur les replays.

## 🟢 Mise à jour du 28/11/2026 (2) — vidéos Lambert en JSON
Nouveau `src/pages/billard/donnees/videos-lambert.json.ts` → `https://lsei.tv/billard/donnees/videos-lambert.json` : les vidéos de `channel-billard.json` dont le titre contient « lambert » (109 au 28/11), dédoublonnées, de la plus récente à la plus ancienne (`id`, `title`, `date`). Lu 2×/jour par le site de Christophe Lambert (`_maj-videos.py`, page Vidéos + accueil). Hors sitemap. ⚠️ Ne pas renommer.

## 🟢 Mise à jour du 28/11/2026 — données Masters en JSON pour le site Lambert
Le site de Christophe Lambert (christophelambert8pool.com, dépôt privé `c8lambert/site-lambert`) met désormais à jour **tout seul** son palmarès et sa page Résultats après chaque tournoi. Il lit pour cela les résultats Masters de lsei.tv.
- **Nouveau** : `src/lib/donneesMasters.ts` + `src/pages/billard/donnees/[fichier].json.ts` et `index.json.ts` → `https://lsei.tv/billard/donnees/index.json` (liste des saisons) et `…/results-AAAA-AAAA.json` (une par saison, **Masters uniquement**).
- Ce sont **les mêmes fichiers** que `src/data/billard/results-*.json`, servis tels quels au build : aucune donnée nouvelle rendue publique. Ils suivent Cuescore grâce au rebuild 2×/jour de `refresh-data.yml`.
- Côté Lambert : `.github/workflows/maj-resultats.yml` les lit 2×/jour (~10h15 et ~16h45 Paris, après nos refresh) et republie si nouveau résultat.
- ⚠️ **Ne pas renommer ni supprimer `/billard/donnees/`** sans adapter `_maj-resultats.py` du site Lambert.

## 🟢 Mise à jour du 27/11/2026 (soir) — Prestige Vétéran : 4 totaux faux corrigés
Sur `/prestige` (saison 2026-2027), 4 invités venus du Vétéran avaient un **total faux** : Fernando Mendes 104 au lieu de **264**, Alexandre Rezende et Olivier Martre 132 au lieu de **242**, Arménio Rodrigues Ribeiro 60 au lieu de **186** (repéré en recoupant avec NOVA).
- **Cause** : le code sportif FFB 2026-27 fait un **classement Race UNIQUE Vétéran + Prestige**. Le classement Cuescore « Prestige Vétéran » (88637437) **oublie ces 4 joueurs** ; le classement « Vétéran » (88637422) les a, avec les bons totaux. Absents du classement officiel, ils recevaient les points « de secours », calculés avec le barème Vétéran (et sans la finale).
- **Correctif** (`scripts/import-blackball.mjs`) : Vétéran et Prestige ont un `altRankingId` (l'autre moitié du Race) → un joueur absent de son classement officiel prend ses points officiels dans l'autre ; pour ces deux catégories, l'ordre suit les points (puis le rang officiel). Barèmes de secours corrigés : Prestige 286/240/198/160/126, Vétéran 164/132/104/80/60/44 (finale comprise).
- Résultat : `results-prestige-2026-2027.json` régénéré — Mendes 11e (264), Martre 15e et Rezende 16e (242), Rodrigues Ribeiro 20e (186). Fichier Vétéran inchangé. Se maintient seul au rafraîchissement 2×/jour.

## 🟢 Mise à jour du 27/11/2026 — page dédiée « Les arbitres » (corrige 403 Search Console)
Search Console signalait `https://lsei.tv/billard/arbitres/` en **« Bloquée en raison d'une interdiction d'accès (403) »** (1ʳᵉ détection 24/11).
- **Cause** : `/billard/arbitres/` n'était pas une page mais le **dossier de photos** `public/billard/arbitres/*.webp` (sans index). Googlebot « remonte » depuis une image → OVH renvoie 403 (listing interdit). Même cas pour `/billard/cutouts/`, `/uploads/`, `/tournoi-des-champions/` (dossiers d'assets nus).
- **Correctif (choix de Marc) : en faire une vraie page.** Nouveau fichier **`src/pages/billard/arbitres.astro`** → `/billard/arbitres/` renvoie désormais **200** (fil d'Ariane, H1, grille des arbitres par saison, SEO). L'`index.html` et les `.webp` cohabitent dans le même dossier du build.
- Maillage : lien **« Tous les arbitres → »** ajouté dans la section arbitres du hub `src/pages/billard/blackball.astro`.
- ➡️ **À faire côté Marc** : après déploiement, Search Console → **« Valider la correction »** sur le motif 403.

## 🟢 Mise à jour du 26/11/2026 — bandeau dossier CDM → carte « comme un article »
Dans `src/pages/actualites/index.astro`, le **bandeau horizontal** du dossier « Championnat du monde de blackball 2026 » (ancien `.cdm-band`) a été transformé en **carte verticale au format article** (`.nw-card`), placée **en tête de la grille « Les articles »**.
- Couverture = affiche `public/uploads/cdm-blackball-2026.jpg` (Londres), distincte de la carte « médailles » voisine.
- Chip bleu **« Dossier »** (ou « ● En cours » si `CDM.live`), **liseré doré** (`.nw-card--dossier`) pour la distinguer comme entrée de dossier, lien **« Voir le dossier → »**.
- Ancien CSS `.cdm-band*` (+ animation de brillance) supprimé ; ne reste que l'accent `.nw-card--dossier` + le point live `.cdm-dot`.
- La carte apparaît tant que `CDM.show` (jusqu'au 30/11/2026). Hérite des variables de thème (clair/sombre) comme les autres cartes.

## 🟢 Mise à jour du 23/11/2026 — nouvelle photo Cédric Angelier + règle de placement
Nouvelle photo de **Cédric Angelier** (joueur **Mixte National invité au Masters**) intégrée via `npm run assets`.

**Point technique confirmé (important)** : le pipeline `build-player-assets.mjs` (PASSE 2) donne **priorité à la catégorie MASTERS** et ne résout la récence qu'**à l'intérieur** de la catégorie gagnante. Comme Cédric garde un historique `MASTERS/2024-2025`, une photo rangée dans `MIXTE/` serait **masquée** par l'ancienne photo Masters et ne s'afficherait jamais. → Sa photo active **doit** rester dans `MASTERS/2026-2027`. Vérifié : cutout `public/billard/cutouts/cedric-angelier.png` reflète bien la nouvelle photo.

**Règle notée dans `CLAUDE.md`** (section « 📸 Photos joueurs — convention catégorie ») :
- **Archive perso `D:\BLACKBALL\joueurs`** (non lue par le site) : nommer par **catégorie d'origine** (`mixte - prenom nom` pour un invité), promotion en `masters - …` seulement à la **vraie qualification**.
- **Photo DANS LE DÉPÔT** : **catégorie de plus haute priorité** où le joueur participe cette saison (donc **MASTERS** pour un invité à historique Masters), sinon masquée par le pipeline.

## 🟢 23/11/2026 (2) — Invités Masters automatisés (feeder Mixte National)
Les 4 invités (wildcards) de chaque étape du Blackball Master étaient saisis **à la main** (`mastersGuests2627`). Règle sportive identifiée et vérifiée : **invités Masters TN(n) = TOP 4 du Mixte National TN(n-1)**. Contrôle : top 4 du Mixte TN1 Fumel (Lechat, Bounif, Robert, Abdou) = exactement les invités du Masters TN2. ✔
- **Nouveau module** `src/data/billard/mastersGuests.ts` : calcule les invités par étape depuis `results-mixte-2026-2027.json` (podium = champion + finaliste + 2 perdants de demie). `seasons.ts` ré-exporte `mastersGuests2627`. `tn1` reste manuel (feeder = dernière étape de la saison précédente).
- **100% automatique** : `results-mixte-2026-2027.json` est rafraîchi 2×/jour depuis Cuescore (l'import découvre tous les TN Mixte via la regex `/- Mixte National -/`). Dès qu'une étape Mixte est jouée, les invités de l'étape Masters suivante apparaissent seuls (étape Mixte non finie → aucune finale décidée → pas d'invité). Plus rien à saisir.
- Résultat actuel : TN3 (St-Nicolas) invités = **Crespin, Angelier, Loncle, Boughanzai** (top 4 du Mixte TN2 Albi). TN4→France se rempliront au fil des étapes Mixte.
- Les cartes invités pointent vers la fiche **Mixte** du joueur (`/mixte/joueur/<slug>`), pas de fiche Masters auto-créée.

## 🟢 23/11/2026 — Correctif « Prochain rendez-vous » (billard)
Le cadre « Prochain rendez-vous » (composant réutilisable `src/components/AffichesTournois.astro`, présent sur les pages saison billard + les 4 hubs) restait **« En cours » 1 jour de trop** : au lendemain de la fin d'un tournoi, il affichait encore l'étape passée (ex. TN2 Albi « En cours » le 23/11 alors que le tournoi finissait le 22/11).
- **Cause** : le script client gardait un rendez-vous « focus » pendant `début + 3 jours` (grâce fixe ancrée sur la date de **début**), au lieu de sa vraie date de fin.
- **Fix** : calcul d'une **date de fin** côté serveur (`endIso`, jour de fin lu dans la chaîne « 20-22 nov. 2026 » + année/mois de `start`) → un rendez-vous reste affiché **tant qu'aujourd'hui ≤ son dernier jour**, puis bascule au suivant. Le calcul « J-X / En cours » en dessous est inchangé.
- Rappel métier : les **invités Masters** (`mastersGuests2627`, 4 wildcards/étape) sont saisis **à la main depuis Cuescore** une fois annoncés — TN3 (Saint-Nicolas-de-Port) pas encore renseigné = normal, pas un bug.


## 🟢 20/11/2026 (soir) — Tableau NOVA du TN2 Masters · Albi sur lsei.tv
Marc teste NOVA (nova.lsei.tv) en parallèle de Cuescore sur le **TN2 Masters à Albi (21-22/11/2026, salle du Cosec)**.
- **Où** : page de la saison Masters `/billard/saison/2026-2027/`, bloc juste sous l'en-tête : « TN2 · Albi · tableau en direct » (point rouge), puis « tableau final » après le dernier jour (calculé au build ; le site se reconstruit 2×/jour).
- **Comment** : composant existant `src/components/NovaLive.astro` (le même que le Tournoi des Champions) = vue publique NOVA en mode intégré (`live.html?t=<slug>&embed=1&theme=lsei`), hauteur auto, mise à jour toutes les 10 s, lien « Ouvrir en plein écran ». NOVA n'accepte d'être affiché que dans lsei.tv (CSP `frame-ancestors`).
- **Réglage** : nouveau fichier `src/data/billard/nova.ts` (`NOVA_MASTERS`) = une ligne par étape suivie dans NOVA (saison, TN, ville, slug NOVA, dates) ; la page montre la **dernière** étape de la saison. Étape suivante = ajouter une ligne.
- Les **résultats officiels restent Cuescore** (import auto) ; NOVA est un essai.
- Branché dans `src/pages/billard/saison/[season]/index.astro` (import `NovaLive` + `novaStageOf`).

## ✅ 20/11/2026 — Search Console : « champ location manquant » sur `/programme/` — RÉSOLU
JSON-LD de `src/pages/programme.astro` : `eventAttendanceMode` et `location` toujours cohérents (en ligne seul → `Online` + `VirtualLocation` ; lieu seul → `Offline` + `Place` ; les deux → `Mixed` + `[Place, VirtualLocation]`). Même robustesse sur `/replay/[id]`.
➡️ **Résolu côté Google (vérifié le 23/11/2026)** : rapport Search Console *Améliorations → Événements* de la propriété `https://lsei.tv/` (compte **webtvlesportenimage@gmail.com**) → erreur **« Champ location manquant » : 0 élément concerné**, validation « Sans objet ». Google a re-exploré après le déploiement (dernière MAJ du rapport 22/11) et a fait retomber le compteur à 0 **tout seul** → aucun bouton « Valider la correction » à cliquer, l'erreur est auto-résolue. Rapport Événements : **15 valides, 0 non valide**.

## 🔴 Système DIRECT — refondu et fiabilisé le 17/11/2026 (toujours en place)
1. **Pinger Cloudflare `lsei-live-pinger`** : Cron Trigger **toutes les 2 min** → déclenche `live-status.yml` via l'API GitHub. `live.json` à jour en ≤ 2 min. Guide : `docs/pinger-direct-live.md`.
2. **`/direct` auto-cicatrisant** : un match programmé dont l'heure est passée s'affiche EN DIRECT même si `live.json` est en retard.
3. **Accueil — lecture SUR PLACE** : lecteur YouTube **inline** (single + multi-live).
4. **Embeds `youtube.com`** (plus `nocookie`).
5. **🟥 Bandeau « EN DIRECT » par sport — `src/components/LiveNow.astro`** : `<LiveNow sport="<slug>" />`.
6. **Accueil + ticker** relisent `live.json` (plus figés au build).

### ⭐ CONVENTION pour TOUT nouveau sport déployé
Sur chaque nouvelle page de sport, ajouter `<LiveNow sport="<slug>" />` sous `<Base>` (slugs : basket · billard · palets · bowling · football · beach · subbuteo).
Déjà posé : `/basket`, `/billard/hub`, `/billard/blackball`, `/palets/tournoi-des-champions`, route générique `/disciplines/[slug]`.

## 🔄 Automatisations
- **Blackball** : 9 compétitions auto-refresh 2×/jour depuis Cuescore.
- **NOVA** (`NovaLive`) : Tournoi des Champions (palets) + étapes Masters listées dans `src/data/billard/nova.ts`.

## 📌 À faire ensuite / points ouverts
- **NOVA × Masters** : après Albi, décider si on garde NOVA pour les prochains TN (ajouter une ligne dans `nova.ts`) ; à l'étude côté NOVA : plan de salle multi-catégories (40 billards : Masters, Femmes, Espoirs, Vétérans le même week-end).
- **TdC 2027** : accord organisateur obtenu (18/11) → **16 qualifiés publiés**. ⚠️ **Gala jeunes NON publié** (mineurs — accord parental photos en attente) ; **commentateurs NON publiés**. Lot complet préservé sur la branche **locale PC2** `wip/edition-2027-attente-orga` ; à fusionner quand l'accord parental arrive (conflits probables sur `tournoi-champions.ts` / `tournoi-des-champions.astro`).
- **Bowling Promotion Tour** : `/disciplines/bowling/` en place. Reste : vraies photos des favoris, logos partenaires.
- **Optionnel direct** : 2e secret `YOUTUBE_API_KEY_LIVE` ; encadré « Prochain match » basket à basculer en EN DIRECT.
- **Hygiène** : régénérer le token `pinger-live-lsei-cf` (apparu dans des captures) + MAJ secret du Worker.

## ⚠️ Rappels (détail dans CLAUDE.md)
`git add` explicite (jamais `-A`) ; routine pré-commit (reset caches, `rm -f live.json`, fetch, divergence) ; **ne JAMAIS committer `public/live.json`** ; ne pas committer : PDF/photos bowling, **gala jeunes TdC 2027** (`tournoi-des-champions/2027/gala`, mineurs) + `/commentateurs`, fichiers PC2 (`cdm-blackball-2026-*`, article bilan) ; FileZilla sans mot de passe.
