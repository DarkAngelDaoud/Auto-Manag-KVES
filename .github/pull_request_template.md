## Objet de la modification

<!-- Résumer le changement et son objectif. -->

## Suivi

- Issue liée :
- Dépôt / composant concerné :
- Auteur :
- Relecteur indépendant sollicité :

## Périmètre et risques

- [ ] Une seule modification par demande.
- [ ] Le diff reste limité à l'objectif annoncé.
- [ ] Les effets sur les données, le stockage, les PWA et les utilisateurs sont décrits si concernés.
- [ ] Un plan de sauvegarde et de retour arrière est indiqué pour toute modification de données ou de comportement en production.
- [ ] Aucun secret, jeton, mot de passe, clé privée ou donnée personnelle n'est ajouté au dépôt, aux logs ou aux artefacts.

## Vérifications

- [ ] Les tests adaptés au dépôt ont été exécutés; commandes et résultats sont indiqués.
- [ ] Les workflows GitHub Actions pertinents sont terminés avec succès.
- [ ] Les erreurs, tests non exécutés et limites sont explicitement signalés.
- [ ] Les liens, documents et textes affichés ont été vérifiés si concernés.

Résultats / preuves :

## Sécurité, signature et livraison

- [ ] Toute signature requise reste sous le contrôle exclusif du propriétaire.
- [ ] Aucun déploiement, publication, migration ou transfert externe n'est déclenché sans autorisation spécifique.
- [ ] Les dépendances et permissions des workflows restent limitées au strict nécessaire.

## Revue et fusion

- [ ] Les avis indépendants exigés par la procédure applicable sont demandés et reçus; auteur, relecteurs et commits relus sont identifiés.
- [ ] Les discussions sont résolues et les approbations portent sur le dernier commit.
- [ ] Tous les contrôles obligatoires sont verts.
- [ ] Toute approbation spécifique du propriétaire requise est obtenue.

Ne pas confondre notification, accusé de réception et avis rendu. Ne pas fusionner avant satisfaction des exigences applicables.

## Contrôles spécifiques Auto-Manag

- [ ] `cd tests && node run.js` réussit; la suite `maj-lente.js`, qui échoue tant que la version n'est pas signée, est signalée distinctement.
- [ ] Textes présents dans les trois langues; les textes arabes à relire sont explicitement signalés.
- [ ] Si un fichier applicatif change : version, `MISE-A-JOUR.txt` et `node outils/manifeste.js` sont cohérents.
- [ ] Le manifeste et les vérifications de signature sont validés; la signature finale reste au propriétaire.
