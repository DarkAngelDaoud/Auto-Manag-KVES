# Matrice de compatibilité et d'accessibilité PWA — `Auto-Manag-KVES`

Référence : **Lot P1 PWA** (`KVES-Pilotage-Central` issue `#5`, mission `8167327804`).  
Base vérifiée : `main` = `cfcfcb740d8e2531a66b2bc576eaff1edd30a431` (`V2.1.112`) — date de mesure : **2026-12-28**.  
Périmètre : **PWA uniquement** (aucune conversion Android / TWA / APK / AAB / Capacitor / Play Store).  
Impact signature : **aucun** (fichier documentaire sous `docs/`, hors `SIGNATURE-KVES.txt`).

---

## 1. Résultats des tests automatisés et d'émulation (exécutés le 2026-12-28)

Les tests ci-dessous ont été exécutés localement avec Playwright en mode `headless` sur serveur HTTP local (`127.0.0.1`), **sans appareil physique**.

| Navigateur / moteur | Profil | SW actif | Hors ligne + redémarrage à froid | 3 icônes raccourcis hors ligne | Erreurs JS / page hors ligne | Erreurs réseau console hors ligne | Raccourci `?raccourci=facture` | RTL arabe (`360 px`) | `prefers-reduced-motion: reduce` | Débordement horizontal (`360×640`) | `h1` / `img[alt]` / boutons nommés |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Chromium** (`1259`) | Desktop `1280×800` | ✅ | ✅ | `[200, 200, 200]` | **`0`** | `1` *(attendue : `/version.json`, `ERR_INTERNET_DISCONNECTED`)* | ✅ | — | ✅ (`matchMedia` vrai) | `0 px` | ✅ / `0` sans `alt` / `0` sans nom |
| **Chromium** (`1259`) | Mobile émulé `360×640` | ✅ | ✅ | `[200, 200, 200]` | **`0`** | `1` *(attendue : `/version.json`, `ERR_INTERNET_DISCONNECTED`)* | ✅ | ✅ (`dir="rtl"`, `lang="ar"`, `overflow: 0 px`) | ✅ | `0 px` | ✅ / `0` sans `alt` / `0` sans nom |
| **WebKit** (`2388`, moteur Safari) | Desktop `1280×800` | ✅ | ✅ | `[200, 200, 200]` | **`0`** | `1` *(attendue : `/version.json`, `WebKit encountered an internal error`)* | ✅ | — | ✅ | `0 px` | ✅ / `0` sans `alt` / `0` sans nom |
| **WebKit** (`2388`, moteur Safari) | Mobile émulé `360×640` | ✅ | ✅ | `[200, 200, 200]` | **`0`** | `1` *(attendue : `/version.json`, `WebKit encountered an internal error`)* | ✅ | Non exécuté *(testé sur Chromium)* | ✅ | `0 px` | ✅ / `0` sans `alt` / `0` sans nom |
| **Firefox** (`1572`) | Mobile émulé `360×640` | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | ⚠️ Non vérifié | Échec d'outillage : binaire `firefox-1572` incompatible avec le pilote Playwright (`firefox-1586` attendu) |

> **Point technique relevé hors ligne :** `version.json` est **volontairement exclu** du pré-cache `sw.js` (`#57`) afin que la vérification de nouvelle version interroge toujours le réseau. En mode hors ligne, cela génère `1` erreur console réseau (`ERR_INTERNET_DISCONNECTED` sous Chromium / erreur interne WebKit) mais **`0` erreur JS/page** et n'empêche ni le démarrage ni la lecture des 3 icônes de raccourcis (`HTTP 200`). *(Piste P2 facultative : si souhaité, intercepter silencieusement cette erreur réseau dans la vérification de mise à jour.)*

### Couverture existante dans le dépôt (`V2.1.112`)
- `tests/raccourcis.js` : test comportemental du service worker (`Promise.allSettled`, requête lente `900 ms` + `HTTP 500`, aucun cache partiel, 3 icônes `docs/raccourci-*.png` servies `HTTP 200` hors ligne).
- `tests/maj-lente.js` : vérification de mise à jour lente (attente du dernier fichier signé, refus de signature invalide).
- Politique des tags : alignée des deux côtés (`V2.1.112` sur `DarkAngelDaoud/Auto-Manag-KVES` via `.github/workflows/version.yml` **et** sur `Auto-Manag-KVES/Auto-Manag-KVES` via `publier.yml`).

---

## 2. Essais sur appareils physiques — **NON EFFECTUÉS (à réaliser)**

Aucun test ci-dessous n'a été exécuté sur matériel réel dans le cadre du lot P1 automatisé.

| Cible physique | Hors ligne / redémarrage | Raccourcis | Installation PWA | RTL arabe | `prefers-reduced-motion` | Lecteur d'écran | Statut |
|---|---|---|---|---|---|---|---|
| **Chrome Android** (téléphone) | À tester | À tester | À tester | À tester | À tester | **TalkBack** : à tester | **À effectuer** |
| **Safari iOS — mode installé** (écran d'accueil) | À tester | N/A (limite iOS) | À tester | À tester | À tester | **VoiceOver** : à tester | **À effectuer** |
| **Safari iOS — onglet** | À tester (attention éviction stockage) | N/A | Guide d'ajout | À tester | À tester | **VoiceOver** : à tester | **À effectuer** |
| **Edge desktop** | À tester | À tester | À tester | À tester | À tester | Narrateur : à tester | **À effectuer** |
| **Chrome desktop** | Émulé ✅ (physique à confirmer) | À tester | À tester | Émulé ✅ | Émulé ✅ | À tester | **Partiel** |
| **Firefox desktop** | À tester *(hors ligne SW + UI)* | N/A (limite Firefox) | N/A | À tester | À tester | À tester | **À effectuer** |

---

## 3. Limites connues et points hors P1

- **Manifeste / installabilité :** `beforeinstallprompt` non implémenté (suivi P2) ; `file_handlers` (`.kves`) limité aux navigateurs Chromium desktop.
- **Portabilité fichiers :** `showSaveFilePicker` non utilisé côté `Auto-Manag` (repli téléchargement classique ; évalué en P2).
- **Signature (`SIGNATURE-KVES.txt`) :** `docs/raccourci-*.png` restent hors manifeste de signature (décision séparée du propriétaire).
- **Stockage iOS :** en onglet Safari (hors installation sur l'écran d'accueil), risque d'éviction du stockage après inactivité → installer l'application et exporter régulièrement ses sauvegardes chiffrées.
- **Format de données, calculs métier, code applicatif et CSP :** **inchangés**.
