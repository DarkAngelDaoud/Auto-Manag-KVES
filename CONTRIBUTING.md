# Contribuer à Auto Manag KVES

Merci de vouloir aider. Le code est visible par tous, mais il reste la propriété de KVES (voir [LICENSE](LICENSE)) : il ne peut pas être réutilisé ni redistribué sans accord écrit.

## Ce qui aide le plus

- **Signaler un bug** : formulaire [« Signaler un bug »](../../issues/new?template=bug.yml).
- **Corriger une traduction** (arabe, darija, anglais) : formulaire [« Corriger une traduction »](../../issues/new?template=traduction.yml). Une relecture par une personne de langue maternelle est précieuse.
- **Proposer une idée** : formulaire [« Proposer une idée »](../../issues/new?template=idee.yml).

Pour une modification de code, ouvre d'abord une issue et attends l'accord du propriétaire.

## Règles

- Cette page est publique : jamais de données comptables, de sauvegarde (`.kves`), de mot de passe ni de clé.
- Une faille de sécurité ne se décrit pas dans une issue : voir [SECURITY.md](SECURITY.md).
- Une modification à la fois, avec une explication simple.
- Reste respectueux : pas d'insulte, de moquerie ni de harcèlement.

## Tests

`cd tests && npm ci && npx playwright install chromium && node run.js`

Seul le propriétaire signe et publie une version.
