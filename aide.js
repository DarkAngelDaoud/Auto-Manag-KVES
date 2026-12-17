'use strict';
/* Auto Manag KVES · mode d'emploi détaillé (français) · une section par écran ; k = clés d'écran (onglet:sous-écran) */
window.AIDE=[
{k:['home:'],t:'Accueil',p:"Ta vue d'ensemble. Les cartes ne s'affichent que si elles ont quelque chose à dire.",b:[
['Cadenas (en haut à droite)',"Verrouille l'appli tout de suite ; il faudra retaper ton mot de passe. Si le mot de passe est désactivé, il ouvre Sécurité pour t'en proposer un."],
['Anneau « Plafond annuel · services »',"Chiffre d'affaires encaissé de l'année sur ton plafond, avec ce qu'il reste et ton seuil d'alerte. Une 2e jauge « commerce » apparaît si tu as une activité commerciale."],
['+ Encaissement',"Raccourci pour enregistrer un paiement reçu."],
['Carte « Prochaine échéance »',"Période à déclarer, date limite (reportée au premier jour ouvrable suivant si elle tombe un week-end ou un jour férié fixe), jours restants, date de l'alerte et rappel : à déclarer même à 0 DH sinon pénalité."],
['Carte « À déclarer »',"Chiffre d'affaires encaissé de la période et impôt estimé."],
['Notes de règles et de paiement',"Fraîcheur des règles légales, proposition de mise à jour, contrôles avant déclaration, rappel du paiement à faire (date limite, puis retard et pénalité)."],
['Carte « Résultat »',"Apparaît si tu as des dépenses : encaissé, dépensé et résultat réel de l'année."],
['Carte « Devis à suivre » + Voir les devis',"Devis en attente ou à relancer ; le bouton ouvre la liste des devis."],
['Carte « À facturer » + Préparer la facture',"Factures récurrentes arrivées à échéance ; le bouton ouvre la facture préremplie, rien n'est émis sans ton clic."],
['Carte « Factures à encaisser »',"Nombre de factures impayées et montant total restant."],
['Notes de sauvegarde (Sauvegarder maintenant)',"Te rappelle d'exporter une sauvegarde quand la dernière est ancienne ou absente (dès 2 jours si l'appli n'a pas de mot de passe). Le bouton crée le fichier et ouvre le partage du téléphone (e-mail, Drive, WhatsApp) en un geste."],
['Carte « Chiffre d\'affaires des 12 derniers mois »',"Un graphique par mois, avec le total sur 12 mois et le meilleur mois. Elle apparaît dès le premier encaissement ; les encaissements annulés ne comptent pas."],
['Carte « Factures en retard à relancer »',"Les 3 factures les plus en retard. « Relancer » ouvre la facture avec le message de relance prêt (WhatsApp, e-mail ou copie)."],
['Carte « À faire » + Fait',"Tâches créées par l'appli (par exemple mettre à jour une activité sur le portail) ; « Fait » la coche."],
['Carte « Premiers pas »',"Liste de 8 étapes (coffre, clé de récupération, sauvegarde, activité, client, facture, encaissement, dépense). Elle disparaît quand tout est fait. Le bouton « Ouvrir le guide de démarrage » ouvre le guide."]]},
{k:['clients:'],t:'Clients',p:"La liste de tes clients, utilisés dans les encaissements, factures et devis.",b:[
['+ Client',"Crée un client."],['Rechercher un client',"Filtre la liste par nom."],
['Filtres Tous / À surveiller / Inactifs / Archivés',"« À surveiller » : clients proches du seuil annuel ; « Inactifs » : aucun encaissement dans l'année ; « Archivés » : clients retirés de l'usage."],
['Une ligne client',"Ouvre sa fiche avec une jauge du seuil."],
['Note du bas',"Seules les prestations de services comptent pour le seuil par client ; au-delà, le surplus subit une retenue à la source (valeurs dans Règles légales)."]]},
{k:['clients:form'],t:'Nouveau client / modifier un client',p:"Formulaire du client.",b:[
['Nom du client',"Obligatoire."],['ICE (15 chiffres, facultatif)',"Identifiant commun de l'entreprise ; utile si ton client est une entreprise, il figure sur la facture."],
['Téléphone, E-mail, Adresse, Note',"Facultatifs. Le téléphone et l'e-mail servent aux messages de relance."],['Enregistrer',"Valide la fiche."]]},
{k:['clients:fiche'],t:'Fiche client',p:"Tout ce qui concerne un client.",b:[
['Encaissé en (année)',"Jauge : ce que ce client t'a payé cette année par rapport au seuil par client, avec des alertes « à surveiller » et « dépassé »."],['Facturé en (année)',"Total facturé hors factures annulées ; alerte si au-dessus du seuil."],
['Coordonnées',"ICE, téléphone, e-mail, adresse et note, s'ils sont renseignés."],['+ Encaissement',"Ouvre un encaissement déjà lié à ce client."],['Modifier',"Rouvre le formulaire."],
['Archiver / Restaurer',"Retire le client des listes courantes (ou le remet). S'il a des factures impayées, une confirmation est demandée ; elles restent à encaisser."]]},
{k:['inv:'],t:'Factures',p:"Liste de tes factures avec leur statut : Reste X (à encaisser), En retard, Payée, Annulée.",b:[
['+ Facture',"Crée une facture. Il te faut d'abord « Mon entreprise » renseigné et au moins une activité : sinon l'écran te propose de le faire."],
['Rechercher',"Filtre les factures par numéro ou client."],['Mes devis (n)',"Ouvre la liste des devis."],['Mes avoirs (n)',"Ouvre la liste des avoirs."],['Une ligne facture',"Ouvre la fiche."]]},
{k:['inv:form'],t:'Nouvelle facture',p:"Tu prépares la facture, tu la vérifies dans l'aperçu, puis tu l'émets.",b:[
['Date de la facture',"Date d'émission."],['Client',"Choisis un client enregistré ou « Client de passage (sans fiche) » avec un nom libre facultatif."],['Activité',"Détermine la catégorie (services ou commerce) et donc le taux."],
['Échéance de paiement',"À réception ou sous un nombre de jours ; elle apparaît sur la facture et déclenche « En retard »."],['Mode de règlement',"Virement, espèces, etc. (IBAN / RIB si renseigné dans Mon entreprise)."],
['Prestation enregistrée (facultatif)',"Remplit la désignation et le prix depuis tes prestations enregistrées ; modifiable."],['Désignation, Quantité, Prix unitaire (DH)',"Une ligne ; le total se calcule seul."],
['+ Ajouter une ligne / Retirer cette ligne',"Ajoute ou supprime une ligne."],['Aperçu avant émission',"Montre la facture telle qu'elle sera émise."]]},
{k:['inv:apercu'],t:'Aperçu avant émission',p:"Relis ta facture (ou ton devis, ou ton avoir) avant de l'émettre. Rien n'est créé avant l'émission.",b:[
['Modifier',"Retourne au formulaire pour corriger."],['Émettre la facture (ou le devis, l\'avoir)',"Crée le document avec son numéro chronologique. Une fois émise, une facture ne peut plus être modifiée : tu pourras seulement l'annuler (le numéro reste utilisé)."]]},
{k:['inv:fiche'],t:'Fiche facture',p:"Ce que tu peux faire avec une facture émise.",b:[
['Déjà encaissé / Reste à encaisser',"Suivi des paiements liés à la facture, avec les avoirs déduits."],
['Encaisser un paiement',"Enregistre un encaissement lié à la facture (total ou partiel). C'est l'encaissement, et non la facture, qui compte dans le chiffre d'affaires et la déclaration."],
['Relancer le client',"Prépare un message de relance modifiable ; boutons Envoyer par WhatsApp, Envoyer par e-mail, Copier le message. Rien ne part sans ton clic."],
['Créer un avoir',"Corrige la facture en réduisant ce qui reste à payer (voir Avoirs)."],['Dupliquer cette facture',"Copie en brouillon à vérifier ; la facture d'origine n'est pas modifiée."],
['Répéter cette facture : Chaque mois / Chaque trimestre',"Programme un rappel de facture récurrente (gérée dans Plus, Factures récurrentes)."],
['Imprimer / enregistrer en PDF, Télécharger en PDF, Partager le PDF',"Documents toujours en français. Le PDF direct peut remplacer des caractères non latins par « ? » ; « Imprimer » donne le rendu complet."],
['Annuler la facture',"Après confirmation, elle reste visible, marquée annulée, et son numéro n'est pas réutilisé."]]},
{k:['inv:dlist'],t:'Devis',p:"Un devis est une offre de prix : ce n'est pas une facture et il n'entre dans aucun chiffre d'affaires ni aucune déclaration.",b:[
['+ Devis',"Crée un devis (même formulaire que la facture, avec Validité de l'offre et Conditions du devis)."],['Rechercher',"Filtre les devis."],
['Statuts',"En attente, Accepté, Refusé, Expiré, Facturé ; « À relancer » signale un devis à relancer."],['Une ligne devis',"Ouvre sa fiche."]]},
{k:['inv:dfiche'],t:'Fiche devis',p:"Suivi d'un devis.",b:[
['Marquer comme accepté / refusé / Remettre en attente',"Suivi de la décision du client ; alimente le taux d'acceptation de Mon année."],
['Transformer en facture',"Prépare la facture à partir du devis ; vérifie les lignes, choisis l'échéance puis émets-la."],['Ouvrir la facture',"Apparaît quand le devis est déjà facturé."],
['Relancer le client',"Message de relance modifiable (avec la date de la dernière relance)."],['Dupliquer ce devis',"Copie à vérifier."],['Imprimer / PDF / Partager',"Comme pour une facture."]]},
{k:['inv:alist'],t:'Avoirs',p:"Un avoir corrige une facture déjà émise : il réduit ce qui reste à payer. Il ne modifie ni tes encaissements ni tes déclarations.",b:[
['Une ligne avoir',"Ouvre sa fiche."],['Création',"Un avoir se crée depuis la fiche d'une facture émise (bouton Créer un avoir)."]]},
{k:['inv:aform'],t:'Nouvel avoir',p:"Créé depuis la fiche d'une facture ; la ligne d'en-tête rappelle le reste créditable.",b:[
['Motif de l\'avoir',"Obligatoire."],['Lignes et montants',"Le total ne peut pas dépasser ce qui reste de la facture ; la date ne peut pas précéder celle de la facture."],
['Émettre l\'avoir',"Après émission, l'avoir ne peut plus être modifié."],
['Si le client avait déjà payé',"La fiche indique le surplus encaissé. Si tu rembourses ton client, garde la preuve du virement : tes déclarations ne sont pas modifiées par l'avoir."]]},
{k:['inv:afiche'],t:'Fiche avoir',p:"Lecture d'un avoir.",b:[['Ouvrir la facture d\'origine',"Retourne à la facture corrigée."],['Annuler cet avoir',"Après confirmation, il reste visible, barré « ANNULÉE », et le reste à payer de la facture est rétabli."],['PDF / Imprimer / Partager',"Comme pour une facture."]]},
{k:['ech:'],t:'Échéances',p:"Les dates limites de tes déclarations pour l'année. La phrase sous le titre rappelle combien de jours avant l'échéance l'alerte se déclenche.",b:[
['Liste des périodes',"Chaque trimestre (T1 à T4) ou mois avec sa date limite, reportée au premier jour ouvrable suivant si elle tombe un week-end ou un jour férié fixe. Les fêtes religieuses variables ne sont pas connues de l'appli : vérifie le calendrier officiel."],
['Suivi des déclarations',"Ouvre l'écran Déclarations pour marquer chaque période déclarée puis payée."]]},
{k:['more:'],t:'Plus',p:"Menu de tout le reste, en groupes.",b:[
['Gestion',"Encaissements, Dépenses, Déclarations, Exports, Mon année."],['Mon activité',"Mon entreprise, Activités, Prestations enregistrées, Factures récurrentes, Mode d'emploi (ouvre cette aide)."],
['Outils et règles',"Simulateur impôt + cotisation, Règles légales (réglages et sources réunis)."],['Réglages',"Affichage, Sécurité, Sauvegarde, Verrouiller maintenant."],
['À propos',"Version, signature KVES, Vérifier l'application, et un lien discret Relecture des traductions (outil de contrôle)."],['Mettre à jour vers la version…',"Apparaît quand une nouvelle version est prête ; elle n'est installée qu'après vérification de sa signature."],
['Partager / Légal',"Lien et QR code de l'appli (sans aucune donnée) ; avertissement, confidentialité, conditions."],['Données d\'exemple (tout en bas)',"Charge ou efface des données fictives pour essayer l'appli."]]},
{k:['more:enc','more:encform'],t:'Encaissements',p:"La base de tout : l'impôt et les déclarations se calculent sur le chiffre d'affaires réellement encaissé.",b:[
['Filtres année / Toute l\'année, T1 à T4',"Choisis la période affichée."],['+ Encaissement',"Nouveau paiement reçu."],['Date de l\'encaissement',"Date où tu as été payé : elle détermine la période de déclaration."],
['Client (facultatif)',"« Sans client » si vide."],['Activité',"Services ou commerce : taux et plafond différents. Le bouton « Ajouter une activité » apparaît si aucune n'existe."],['Montant encaissé (DH)',"Ce que tu as reçu."],['Mode de paiement et Note',"Espèces, virement, etc. ; note libre."],
['Enregistrer l\'encaissement',"Valide."],['Annuler / Rétablir (dans la liste)',"Annuler après confirmation : l'encaissement reste visible, barré, et n'est plus compté dans le chiffre d'affaires ni l'impôt. Rétablir le remet."]]},
{k:['more:dep','more:depform','more:depcat'],t:'Dépenses',p:"L'impôt se calcule sur le chiffre d'affaires encaissé : les dépenses ne le réduisent pas. Elles servent à connaître ton résultat réel.",b:[
['+ Dépense',"Nouvelle dépense."],['Date, Montant dépensé (DH), Catégorie',"Indispensables."],['Fournisseur, Activité liée, Mode de paiement, Note',"Facultatifs."],['Enregistrer la dépense',"Valide."],
['Annuler / Rétablir (dans la liste)',"Comme pour les encaissements : la dépense annulée reste visible et n'est plus comptée."],['Catégories de dépenses',"Gère ta liste : champ Nouvelle catégorie + « Ajouter la catégorie », et « Retirer »."]]},
{k:['more:decl','more:declfiche','more:declform'],t:'Déclarations',p:"Suivi de chaque période à déclarer puis à payer sur rn.ae.gov.ma. L'appli ne déclare rien et ne paie rien à ta place : elle te guide et te rappelle.",b:[
['Statut d\'une période',"À déclarer, En retard, Déclaré · paiement à faire, Payé."],['Carte d\'une période',"Échéance, impôt calculé, dates de déclaration et de paiement, retard éventuel avec pénalités calculées d'après le CGI (art. 184 et 208-I)."],
['Marquer déclaré',"Ouvre « Déclaration T… » : contrôles avant déclaration, puis Date de la déclaration (aujourd'hui par défaut, après la fin de la période) et Référence facultative. Si l'impôt est à 0 DH, la période passe directement à « Payé »."],
['Marquer payé',"Ouvre « Paiement T… » : Date du paiement, Montant payé (DH, prérempli avec l'impôt calculé ; une différence est signalée) et Référence ou n° de quittance (facultatif)."],
['Récapitulatif (PDF)',"Page imprimable de la période, indicative, à vérifier sur le portail."],['Annuler le dernier statut',"Après confirmation, revient au statut précédent."],
['Pénalités et AMO',"L'AMO n'est pas incluse dans les pénalités affichées, faute de texte d'application."]]},
{k:['more:recan'],t:'Récapitulatif annuel',p:"Vue imprimable de l'année.",b:[['Imprimer / enregistrer en PDF',"Pour ton comptable ou ton dossier."]]},
{k:['more:exp'],t:'Exports',p:"Les fichiers CSV s'ouvrent dans Excel. Ils ne sont pas chiffrés : garde-les en lieu sûr.",b:[
['Année et T1 à T4 (boutons du haut)',"Choisis la période exportée, ou toute l'année."],
['Récapitulatif pour le comptable (CSV)',"Une ligne par période déclarative : chiffre d'affaires, impôt, déclaration et paiement."],['Imprimer le récapitulatif annuel',"Ouvre la vue imprimable de l'année (enregistrable en PDF)."],
['Échéances dans mon calendrier (.ics)',"Fichier à importer dans ton agenda."],['Exports détaillés (CSV et JSON) : section repliée',"Touche le titre pour la déplier."],
['Encaissements / Factures / Dépenses / Exporter les devis / Exporter les avoirs (CSV)',"Une liste par type, pour la période choisie."],['Exporter en JSON',"Copie technique de tes données, non chiffrée ; une confirmation est demandée. Pour une vraie sauvegarde, utilise Sauvegarde."]]},
{k:['more:stat'],t:'Mon année',p:"Statistiques de l'année choisie, basées sur les encaissements non annulés, par date d'encaissement, comme tes déclarations.",b:[
['Année',"Change l'année affichée."],['Chiffre d\'affaires encaissé',"Total de l'année et phrase de synthèse (mois le plus fort, meilleur client)."],['Par mois, Meilleurs clients, Par activité',"Répartition de ton chiffre d'affaires."],
['Devis de l\'année',"Devis émis, montant proposé, acceptés ou facturés, en attente, taux d'acceptation. Les devis ne sont pas du chiffre d'affaires."]]},
{k:['more:ent'],t:'Mon entreprise',p:"Ces informations apparaissent sur chaque facture. Une facture émise garde les informations de son jour : les modifier ici ne change pas les anciennes factures.",b:[
['Nom ou raison sociale, adresse, identifiants',"Ton identité légale (ICE, IF, TP, etc.)."],['IBAN / RIB',"Pour les virements."],['Mention de TVA',"Texte légal affiché sur les factures."],
['Conditions de paiement et pénalités de retard',"Texte par défaut des factures."],['Conditions par défaut des devis',"Texte par défaut des devis."],
['Logo : Choisir un logo / Utiliser le logo KVES Services & Tech / Retirer le logo',"PNG, JPEG ou WebP, 5 Mo maximum ; réduit et enregistré chiffré. Les factures déjà émises gardent leur logo."],['Couleur de la facture',"Couleur d'accent des documents."],['Enregistrer',"Valide."]]},
{k:['more:act','more:actform'],t:'Activités',p:"Tes activités déclarées. Elles déterminent le taux et le plafond (services ou commerce).",b:[
['+ Activité, Nom de l\'activité, Catégorie',"Crée une activité (le nom est obligatoire et unique)."],['Archiver / Restaurer',"Archiver est refusé s'il reste des factures impayées sur l'activité ; sinon une tâche te rappelle de la retirer sur le portail."],
['Archivées',"Liste des activités retirées, conservées pour l'historique."],['Note sur le portail',"Les activités déclarées sur rn.ae.gov.ma doivent y être mises à jour : l'appli te crée une tâche à chaque changement."]]},
{k:['more:prest'],t:'Prestations enregistrées',p:"Tes prestations habituelles, à choisir sur une facture ; elles remplissent la désignation et le prix.",b:[
['Désignation, Prix unitaire (DH), Activité',"Une prestation peut être liée à une activité ou à « Toutes les activités »."],['Supprimer',"Après confirmation ; les factures déjà émises ne changent pas. Limite de 200 prestations."]]},
{k:['more:rec'],t:'Factures récurrentes',p:"L'appli te rappelle de préparer la facture à chaque échéance. Rien n'est émis sans ton clic.",b:[['Liste',"Chaque récurrence avec sa prochaine échéance ; une récurrence peut être en pause."],['Supprimer',"Arrête une récurrence, après confirmation."],['Rappel sur l\'Accueil',"Carte « À facturer » : Préparer la facture ouvre la facture préremplie à vérifier."]]},
{k:['more:guide'],get t(){return t('more.guide')},get p(){return t('gd.intro')},get b(){return[1,2,3,4,5].map(i=>[t('gd.h'+i),t('gd.p'+i)])}},
{k:['more:sim'],t:'Simulateur impôt + cotisation',p:"Estime ce que coûte un trimestre (ou un mois) et le prix minimum à facturer. Simulation uniquement : rien n'est enregistré.",b:[
['Catégorie',"Services ou commerce."],['Chiffre d\'affaires encaissé du trimestre (DH)',"Montant à simuler."],['Impôt libératoire, Droit complémentaire, Total à payer, Reste pour toi',"Résultat estimé ; la façon de retenir le droit complémentaire est à confirmer auprès de l'administration."],
['Montant net voulu par trimestre (DH)',"Calcule le minimum à encaisser et le prix minimum à facturer."],['Tableau du droit complémentaire',"Tranches selon le chiffre d'affaires trimestriel."],
['Carte Retard',"Impôt dû, date d'échéance, date de dépôt et date de paiement : calcule les pénalités du CGI (art. 184 et 208-I)."]]},
{k:['more:loi','more:regles'],t:'Règles légales',p:"Un seul écran : en haut tes réglages de calcul, en dessous les références légales (sources et vérification). « Modifiables si la loi change. À vérifier sur rn.ae.gov.ma. »",b:[
['Périodicité de déclaration',"Trimestrielle ou mensuelle, option choisie à l'inscription ; ne la change que si tu l'as changée sur le portail."],['Mon activité principale (cumul)',"Sert au plafond global de cumul."],
['Impôt sur les services (%) / Impôt commerce, industrie, artisanat (%)',"Les taux utilisés dans les calculs."],['Plafond annuel services / commerce (DH)',"Les plafonds de chiffre d'affaires."],['Alerte plafond (%)',"Seuil à partir duquel l'anneau de l'Accueil passe à l'alerte."],
['Seuil par client (DH), Retenue sur le surplus (%)',"Règle des clients dépassant le seuil annuel."],['Pénalité sans déclaration (DH)',"Montant rappelé pour une déclaration à 0 non faite."],['Alerte avant échéance (jours)',"Combien de jours avant la date limite l'alerte se déclenche."],
['Plafond global services + commerce (DH)',"0 = aucun."],['Enregistrer',"Applique les valeurs ; les années passées gardent celles qui s'y appliquaient."],
['Fraîcheur et proposition de mise à jour',"Date de dernière vérification des règles intégrées ; quand un fichier signé d'une nouvelle année est disponible : « Appliquer ces valeurs » ou « Garder mes valeurs »."],
['Revue annuelle : loi de finances',"Checklist de points à relire chaque année, avec un compteur ; coche chaque point une fois relu."],['Année de ton inscription',"Détermine le premier exercice."],
['Vérifié d\'après les textes fournis / À vérifier',"Chaque règle avec sa valeur et sa source. Une règle « À vérifier » n'a pas de texte décisif : ne la considère pas comme certaine ; la case te sert de suivi."]]},
{k:['more:trad'],t:'Relecture des traductions',p:"Outil de contrôle des traductions (français, anglais, arabe, darija) ; accessible par un lien en bas de la carte À propos.",b:[['Rechercher',"Filtre le tableau."],['Exporter le tableau (CSV)',"Pour un relecteur humain."],['Afficher la suite',"Charge plus de lignes."]]},
{k:['more:aff'],t:'Affichage',p:"Apparence et langue de l'interface.",b:[['Thème : Automatique, Clair, Sombre',"Automatique suit le thème de l'appareil."],['Thème de fête : Oui, Non',"Décor de l'accueil jusqu'au 10 janvier 2027 ; « Non » garde le thème habituel. Visible seulement pendant les fêtes."],['Langue',"Change la langue de l'interface. Les factures, récapitulatifs et exports CSV restent toujours en français."]]},
{k:['more:sec'],t:'Sécurité',p:"Tes données sont toujours chiffrées sur ton téléphone. Le mot de passe est facultatif : sans lui, l'appli s'ouvre directement ; avec lui, il ne peut pas être retrouvé s'il est perdu (la clé de récupération reste valable). Tant qu'il n'est pas activé, une fenêtre « Sécurise ton application » te le propose sur l'Accueil (Plus tard : nouveau rappel après 3, 7 puis 30 jours).",b:[
['Activer ou désactiver le mot de passe',"Sans mot de passe : saisis-en un deux fois pour l'activer. Avec un mot de passe : « Désactiver » demande le mot de passe actuel. Les sauvegardes restent chiffrées dans les deux cas et ne s'ouvrent ailleurs qu'avec la clé de récupération."],
['Changer le mot de passe maître',"Mot de passe actuel, Nouveau mot de passe (12 caractères minimum), Confirme, puis Modifier."],['Verrouillage en quittant l\'appli',"Immédiat, après 1 minute ou 5 minutes, dès que l'écran s'éteint ou que tu changes d'application. L'impression, un export ou le choix d'un fichier ne verrouillent pas pendant 90 secondes."],
['Zone dangereuse',"Case pour afficher « Effacer et recommencer » sur l'écran de connexion (mode test) ; « Réinitialiser tout » efface toutes les données de cet appareil après confirmation (taper le mot demandé), avec l'option de garder thème et langue. À n'utiliser qu'avec une sauvegarde."]]},
{k:['more:sav'],t:'Sauvegarde',p:"Seule une sauvegarde te permet de retrouver tes données si tu perds ou réinitialises le téléphone : elles sont stockées dans ce navigateur, qui peut les effacer.",b:[
['Dernière sauvegarde',"Date de la dernière sauvegarde exportée (ou « jamais »)."],['Exporter une sauvegarde chiffrée',"Produit la sauvegarde protégée par ton mot de passe. Boutons Télécharger le fichier et Copier le texte : garde-la hors du téléphone."],
['Vérifier une sauvegarde',"Choisis le fichier (ou colle le texte), tape le mot de passe ou la clé de récupération : l'appli montre le contenu sans rien remplacer. Teste-la au moins une fois."],
['Restaurer une sauvegarde',"Remplace toutes les données actuelles par celles du fichier, après confirmation ; le fichier garde le mot de passe et la clé de récupération de son époque."],["Sauvegarde automatique dans un dossier", "Sur ordinateur (Chrome, Edge) : choisis une fois un dossier (synchronisé avec Google Drive ou OneDrive, ou sur une clé USB). Après chaque modification, une copie chiffrée y est écrite toute seule ; elle survit même si le navigateur efface ses données. Si le navigateur redemande ton accord, un bouton Reprendre s'affiche sur l'Accueil."],["Copies automatiques sur cet appareil", "Les 8 dernières copies chiffrées prises par l'appli (chaque jour d'utilisation, nouvelle version, avant mise à jour). Revenir à cette copie remplace les données après confirmation, en gardant d'abord l'état actuel ; ton mot de passe ne change pas."]]},
{k:['more:demo'],t:'Données d\'exemple',p:"Pour essayer sans risque.",b:[['Charger les données d\'exemple',"Ajoute des clients et encaissements fictifs."],['Effacer les données d\'exemple',"Retire uniquement ces données fictives ; tes vraies données ne sont pas touchées."]]},
{k:['more:shr'],t:'Partager l\'application',p:"Le lien et le code ne contiennent aucune donnée : seule l'application est partagée, jamais tes données.",b:[['Partager le lien / Copier le lien',"Envoie ou copie l'adresse."],['QR code',"À faire scanner par l'appareil photo d'un autre téléphone."]]},
{k:['more:sgn'],t:'Vérifier l\'application',p:"Chaque fichier de l'application est signé par la clé du propriétaire. Cet écran recalcule les empreintes et contrôle la signature.",b:[['Vérifier maintenant',"Relance le contrôle. En cas d'anomalie, ne saisis pas d'informations sensibles et contacte le propriétaire."],['Empreinte de la clé',"À comparer à celle que tu as notée à la création de la clé."]]},
{k:['more:lgw','more:lgp','more:lgc'],t:'Pages légales',p:"Avertissement (outil d'aide, pas un conseil), politique de confidentialité (tout reste sur ton appareil) et conditions d'utilisation.",b:[['Lecture seule',"Ces pages ne modifient rien."]]}
,{k:['more:sync'],t:"Synchroniser avec un autre appareil",p:"Rassemble les saisies de deux appareils (par exemple ton ordinateur et ton téléphone) sans serveur : ils se parlent directement sur le même Wi-Fi, en liaison chiffrée. Pour chaque fiche, la version la plus récente est gardée ; une copie automatique est faite avant d'appliquer.",b:[["Cet appareil commence (montrer mon code)", "Affiche un code QR. L'autre appareil le scanne, puis affiche un code réponse que tu scannes avec Scanner le code réponse."], ["Scanner le code de l'autre appareil", "Ouvre la caméra pour lire le code de l'appareil qui a commencé, puis affiche le code réponse à lui montrer."], ["Pas de caméra ? Utiliser le code en texte", "Le même code sous forme de texte, à copier et coller sur l'autre appareil si une caméra manque."], ["Appliquer sur cet appareil", "Après l'échange : montre ce qui sera ajouté, mis à jour ou supprimé, et les numéros de facture en double éventuels. Touche Appliquer sur chacun des deux appareils."]]}
];
/* Fenêtre du mode d'emploi : s'ouvre par-dessus l'écran courant (rien n'est perdu), section de l'écran affichée en premier */
function aideKey(){return route.tab+':'+(route.sub||'')}
function aideLoc(A){const T=(window.AIDE_T||{})[typeof LANG==='string'?LANG:'fr'];if(!T)return A;return A.map((x,i)=>{const y=T[i];return y?{k:x.k,t:y[0],p:y[1],b:y[2]}:x})}
function aideOpen(key){const A0=window.AIDE||[],A=aideLoc(A0),TR=A!==A0;const cur=A.find(x=>x.k.includes(key))||A.find(x=>x.k.includes(route.tab+':'))||A[0];document.getElementById('aidov')?.remove();
 const sec=(x,open)=>`<details class="gd" ${open?'open':''} data-k="${esc(x.k[0])}"><summary>${esc(x.t)}</summary><p class="lgp">${esc(x.p)}</p><dl class="aidl">${x.b.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>`;
 const o=document.createElement('div');o.id='aidov';o.className='aidov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',t('aide.title'));
 o.innerHTML=`<div class="aidbox"><div class="aidtop"><h2>${t('aide.title')}</h2><button class="sec" id="aidx">${t('aide.close')}</button></div><p class="mute">${TR?t('aide.tr'):t('aide.fr')}</p><label><span class="sr">${t('aide.search')}</span><input id="aids" type="search" placeholder="${esc(t('aide.search'))}"></label><div id="aidl">${sec(cur,true)}${A.filter(x=>x!==cur).map(x=>sec(x,false)).join('')}</div><p class="mute" id="aidn" hidden>${t('aide.none')}</p></div>`;
 document.body.appendChild(o);const close=()=>{o.remove();document.removeEventListener('keydown',esc_)},esc_=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',esc_);$('#aidx').onclick=close;$('#aidx').focus();
 $('#aids').oninput=e=>{const q=e.target.value.trim().toLowerCase();let n=0;o.querySelectorAll('#aidl details').forEach(d=>{const ok=!q||d.textContent.toLowerCase().includes(q);d.hidden=!ok;if(ok)n++;if(q&&ok)d.open=true});$('#aidn').hidden=n>0}}
function aideBtn(m){if(m.querySelector('.aidebtn'))return;const b=document.createElement('button');b.className='iconbtn aidebtn';b.type='button';b.setAttribute('aria-label',t('aide.btn'));b.onclick=()=>aideOpen(aideKey());
 const h=m.querySelector('h1');if(h)h.appendChild(b);else{const top=m.querySelector('.top');if(top)top.appendChild(b)}}
