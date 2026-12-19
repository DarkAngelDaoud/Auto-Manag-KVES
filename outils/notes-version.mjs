// Prépare les notes d'une version à partir de MISE-A-JOUR.txt.
// Usage : node outils/notes-version.mjs <dernière version déjà publiée, ou vide>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , avant = ''] = process.argv;
const source = '.';
const nombre = (v) => v.replace(/^v/i, '').split('.').reduce((s, n) => s * 10000 + Number(n), 0);
const fiche = JSON.parse(readFileSync(join(source, 'version.json'), 'utf8'));
const version = fiche.v;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Numéro de version illisible');

const lignes = readFileSync(join(source, 'MISE-A-JOUR.txt'), 'utf8').split(/\r?\n/)
  .map((l) => l.match(/^V(\d+\.\d+\.\d+)\s+(.+)$/)).filter(Boolean)
  .map(([, v, texte]) => ({ v, texte: texte.replace(/\s*Fichiers? ?:.*$/, '').trim() }))
  .filter(({ v }) => nombre(v) <= nombre(version) && (avant ? nombre(v) > nombre(avant) : v === version))
  .sort((a, b) => nombre(b.v) - nombre(a.v));
if (!lignes.length) throw new Error(`Aucune note pour la version ${version}`);
// Une seule version : le texte simple montré dans l'application. Plusieurs : une ligne par version.
const simple = lignes.length === 1 && Array.isArray(fiche.notes) && fiche.notes.length;
const points = simple ? fiche.notes.map((n) => `- ${n}`) : lignes.map(({ v, texte }) => `- **${v}** : ${texte}`);

const adresse = 'https://darkangeldaoud.github.io/Auto-Manag-KVES/';
console.log(`**[Ouvrir l'application · Open the app · افتح التطبيق](${adresse})**

## Nouveautés · What's new · المستجدات

${points.join('\n')}

## Vérifié avant publication · Checked · تم التحقق

Signature du propriétaire valide et chaque fichier contrôlé.
Owner's signature valid and every file checked.
توقيع المالك صالح وتم التحقق من كل ملف.
`);
