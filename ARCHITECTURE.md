# Architecture · Auto Manag KVES (© KVES)

Application web hors ligne (PWA), sans dépendance chargée depuis Internet. Une seule bibliothèque tierce, embarquée dans le dépôt : jsQR. Scripts classiques partagés dans une même portée globale.

## Ordre de chargement (index.html)
| Ordre | Fichiers | Rôle |
|---|---|---|
| 1 | `theme-init.js` (en-tête) | Thème et langue appliqués avant l'affichage |
| 2 | `langues.js`, `lang-en.js`, `lang-ar.js`, `lang-ary.js` | Textes : français (référence), anglais, arabe, darija |
| 3 | `donnees.js` | Version et règles légales |
| 4 | `qr.js`, `signature.js`, `securite.js` | QR codes, vérification de la signature, chiffrement |
| 5 | `app-noyau.js` | État, coffre, sauvegarde, outils communs |
| 6 | `synchro.js` | Synchronisation entre deux appareils (`jsqr.js` sert à lire les QR codes) |
| 7 | `logo-ae.js`, `pdf.js` | Logo auto-entrepreneur, documents PDF |
| 8 | `fete.js`, `app-vues.js` | Décor de fête selon la date (placé dans l'en-tête commun de `app-noyau.js`), accueil, clients, menu Plus en rubriques |
| 9 | `aide-en.js`, `aide-ar.js`, `aide-ary.js`, `aide.js` | Mode d'emploi (français dans `aide.js`, traductions dans `AIDE_T`) |
| 10 | `app-factures.js`, `app-declarations.js`, `app-depenses.js`, `app-encaissements.js`, `app-reglages.js`, `app-maj.js` | Écrans par domaine, mises à jour et démarrage |
| 11 | `raccourcis.js`, `rappel-echeance.js`, `demenager.js` | Raccourcis de l'icône et fichiers `.kves` ; rappel des échéances ; déménagement vers la nouvelle adresse |

Les règles par année (regles-AAAA.js) sont chargées au démarrage ; chaque fichier est listé dans SIGNATURE-KVES.txt et dans la liste du cache de sw.js.

## Données
Coffre unique chiffré (PBKDF2 -> clé qui enveloppe une clé AES-256-GCM) dans IndexedDB `amk-v1-db`, clés `vault` et `vault.bak`. Montants en centimes. Seuls des réglages non sensibles sont dans localStorage (préfixe `amk.`). Si le rappel des échéances est activé, le cache `amk-rappel` contient les dates à venir et trois phrases générales, lues par sw.js ; ni montant, ni client.

## Écrans
Chaque écran de Plus est une fonction dans l'objet `subs` (app-*.js), appelée par `nav('more','nom')`.

## Textes
Toute chaîne visible est dans langues.js (français, référence) avec son équivalent dans lang-en.js, lang-ar.js et lang-ary.js. Les factures et récapitulatifs restent en français.

## Tests
`cd tests && npm ci && node run.js` (Playwright, Chromium). Les suites vérifient la cohérence des textes, le chiffrement, les calculs et les écrans.

## Règles légales
donnees.js (REGLES) : chaque règle porte sa source (article) et un indicateur vérifié ou à vérifier.

## Rangement du dépôt
Les fichiers de l'application restent à la racine : GitHub Pages les sert à cette adresse, les applications installées les y cherchent, et `SIGNATURE-KVES.txt` les liste par leur nom. Les déplacer casserait les installations existantes.

| Dossier | Contenu |
|---|---|
| racine | Fichiers de l'application (signés), présentations, licence |
| `docs/` | Images des présentations et de l'aperçu du lien |
| `outils/` | Contrôle de la signature et liste des empreintes |
| `tests/` | Tests automatiques, lancés par `tests/run.js` |
| `.github/` | Vérifications automatiques |
