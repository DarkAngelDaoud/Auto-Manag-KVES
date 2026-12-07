'use strict';
/* Auto Manag KVES · mode d'emploi détaillé (français) · une section par écran ; k = clés d'écran (onglet:sous-écran) */
window.AIDE=[
{k:['home:'],t:'Accueil',p:"Ta vue d'ensemble : où tu en es du plafond de chiffre d'affaires, la prochaine déclaration et les tâches à faire.",b:[
['Cadenas (en haut à droite)',"Verrouille l'appli tout de suite. Il faudra retaper ton mot de passe pour rouvrir."],
['Anneau et montant du chiffre d\'affaires',"Chiffre d'affaires encaissé de l'année sur le plafond de tes services (et une 2e jauge pour le commerce si tu as une activité commerciale). Il passe à l'orange à ton seuil d'alerte."],
['Carte « Prochaine déclaration »',"Période à déclarer, date limite (reportée au jour ouvrable suivant si elle tombe un week-end ou un jour férié fixe), nombre de jours restants et date de l'alerte."],
['+ Encaissement',"Raccourci pour enregistrer un paiement reçu."],
['Rappels et notes',"Rappels de paiement, contrôles de la déclaration, avis de mise à jour des règles légales et factures récurrentes à préparer. Chaque rappel a un bouton d'action (Préparer la facture, Suivi des déclarations, Voir les devis…)."],
['Fait',"Coche une tâche terminée (par exemple après avoir mis à jour une activité sur le portail)."],
['Ouvrir le guide de démarrage',"Ouvre le guide des premiers pas."]]},
{k:['clients:'],t:'Clients',p:"La liste de tes clients. Ils sont utilisés dans les encaissements, factures et devis.",b:[
['+ Client',"Crée un client."],['Une ligne client',"Ouvre sa fiche : coordonnées, encaissements, factures."],
['Alerte client',"Pour les prestations de services, l'appli te prévient quand un client approche le seuil annuel au-delà duquel une retenue à la source s'applique."]]},
{k:['clients:form'],t:'Nouveau client / modifier un client',p:"Formulaire du client.",b:[
['Nom du client',"Obligatoire."],['ICE (15 chiffres, facultatif)',"Identifiant commun de l'entreprise, indispensable si ton client est une entreprise : il figure sur la facture."],
['Téléphone, E-mail, Adresse, Note',"Facultatifs. Le téléphone et l'e-mail servent aux messages de relance."],['Enregistrer',"Valide la fiche."]]},
{k:['clients:fiche'],t:'Fiche client',p:"Tout ce qui concerne un client.",b:[['Modifier',"Rouvre le formulaire."],['Listes de l\'activité',"Encaissements et factures liés à ce client, avec les totaux."]]},
{k:['inv:'],t:'Factures',p:"Liste de tes factures, avec leur statut (à payer, partiellement payée, payée, annulée).",b:[
['+ Facture',"Crée une nouvelle facture."],['Mes devis',"Ouvre la liste des devis."],['Mes avoirs',"Ouvre la liste des avoirs."],
['Une ligne facture',"Ouvre la fiche : lecture, paiement, PDF, relance."]]},
{k:['inv:form'],t:'Nouvelle facture',p:"Une facture émise garde les informations de son jour (tes coordonnées, ton logo, les conditions) : les modifier ensuite dans Mon entreprise ne change pas les anciennes factures.",b:[
['Date de la facture',"Date d'émission."],['Client / Nom du client',"Choisis un client enregistré ou tape un nom libre."],['Activité',"Détermine la catégorie (services ou commerce) et donc le taux."],
['Échéance de paiement',"Date limite de règlement affichée sur la facture."],['Mode de règlement',"Virement, espèces, etc."],
['Prestation enregistrée (facultatif)',"Remplit automatiquement désignation et prix depuis tes prestations enregistrées."],
['Désignation, Quantité, Prix unitaire (DH)',"Une ligne de facture ; le total se calcule seul. Tu peux toujours modifier ce que la prestation a rempli."],
['+ Ajouter une ligne / Retirer cette ligne',"Ajoute ou supprime une ligne."],['Aperçu avant émission',"Montre la facture telle qu'elle sera émise ; tu l'émets ensuite depuis l'aperçu. Une facture émise reçoit un numéro chronologique."],
['Validité de l\'offre, Conditions du devis',"Champs propres aux devis."]]},
{k:['inv:apercu'],t:'Aperçu avant émission',p:"Relis ta facture avant de l'émettre.",b:[['Modifier',"Retourne au formulaire pour corriger."],['Émettre (facture, devis ou avoir)',"Crée la facture avec son numéro. Après émission, une erreur se corrige par un avoir ou une annulation, jamais en supprimant."]]},
{k:['inv:fiche'],t:'Fiche facture',p:"Tout ce que tu peux faire avec une facture émise.",b:[
['Encaisser un paiement',"Enregistre un encaissement lié à la facture (total ou partiel). C'est l'encaissement, et non la facture, qui compte dans le chiffre d'affaires et la déclaration."],
['Relancer le client',"Prépare un message de relance que tu peux modifier. Rien ne part sans ton clic."],['Envoyer par WhatsApp / par e-mail / Copier le message',"Envoient ou copient ce message."],
['Créer un avoir',"Corrige la facture : réduit ce qui reste à payer. Voir Avoirs."],['Dupliquer cette facture',"Copie la facture (lignes, client) en brouillon à vérifier."],
['Répéter cette facture (Chaque mois / Chaque trimestre)',"L'appli te rappelle de préparer la facture à chaque échéance. Rien n'est émis sans ton clic. Gère la liste dans Plus, Factures récurrentes."],
['Imprimer / enregistrer en PDF, Télécharger en PDF, Partager le PDF',"Les documents sont toujours en français, langue de référence des documents légaux."],
['Annuler la facture',"Marque la facture annulée (elle reste dans la numérotation)."]]},
{k:['inv:dlist'],t:'Devis',p:"Un devis est une offre de prix : ce n'est pas une facture et il n'entre dans aucun chiffre d'affaires ni aucune déclaration.",b:[['+ Devis',"Crée un devis."],['Une ligne devis',"Ouvre sa fiche."]]},
{k:['inv:dfiche'],t:'Fiche devis',p:"Suivi d'un devis.",b:[
['Marquer comme accepté / refusé / Remettre en attente',"Suivi de la décision du client ; alimente le taux d'acceptation dans Mon année."],
['Transformer en facture',"Crée la facture à partir du devis (étape à vérifier avant émission)."],['Ouvrir la facture',"Apparaît quand le devis est déjà facturé."],['Dupliquer ce devis',"Copie pour un autre client."],
['Imprimer / PDF / Partager',"Comme pour une facture."]]},
{k:['inv:alist'],t:'Avoirs',p:"Un avoir corrige une facture déjà émise : il réduit ce qui reste à payer. Il ne modifie ni tes encaissements ni tes déclarations.",b:[['Une ligne avoir',"Ouvre sa fiche."]]},
{k:['inv:aform'],t:'Nouvel avoir',p:"Créé depuis la fiche d'une facture.",b:[['Motif de l\'avoir',"Pourquoi (erreur, retour, remise)."],['Lignes et montants',"Reprends ce qui est corrigé ; ne dépasse pas la facture."],
['Si tu as déjà été payé',"Un remboursement réel au client se note comme tel dans tes dépenses/encaissements ; l'effet sur la déclaration n'est pas tranché par un texte précis : vérifie auprès de ton administration."]]},
{k:['inv:afiche'],t:'Fiche avoir',p:"Lecture d'un avoir.",b:[['Ouvrir la facture d\'origine',"Retourne à la facture corrigée."],['Annuler cet avoir',"Annule l'avoir (la facture retrouve son montant)."],['PDF / Imprimer / Partager',"Comme pour une facture."]]},
{k:['ech:'],t:'Échéances',p:"Calendrier de tes déclarations et paiements. L'alerte arrive quelques jours avant (au jour ouvré précédent si l'échéance tombe un week-end).",b:[
['Liste des échéances',"Chaque période avec sa date limite et son état : à déclarer, à payer, terminée."],['Suivi des déclarations',"Ouvre l'écran Déclarations pour marquer déclaré / payé."],
['Report',"Si la date limite tombe un week-end ou un jour férié fixe, elle est reportée au premier jour ouvrable suivant. Les fêtes religieuses variables ne sont pas connues de l'appli : vérifie le calendrier officiel."]]},
{k:['more:'],t:'Plus',p:"Menu de tout le reste, en quatre groupes.",b:[
['Gestion',"Encaissements, Dépenses, Déclarations, Exports, Mon année."],['Mon activité',"Mon entreprise, Activités, Prestations enregistrées, Factures récurrentes, Mode d'emploi (ouvre cette aide)."],
['Outils et règles',"Simulateur, Règles légales (réglages et sources réunis)."],['Réglages',"Affichage, Sécurité, Sauvegarde, Verrouiller maintenant."],
['Données d\'exemple (tout en bas)',"Charge ou efface des données fictives pour essayer l'appli."],['À propos / Vérifier l\'application / Relecture des traductions',"Version, signature KVES et vérification d'authenticité ; la relecture des traductions (outil de contrôle) est un lien discret en bas de cette carte."],
['Mettre à jour vers la version…',"Apparaît quand une nouvelle version est prête ; elle n'est installée qu'après vérification de sa signature."],['Partager / Légal',"Lien et QR code de l'appli (sans données) ; mentions légales, confidentialité, conditions."]]},
{k:['more:enc','more:encform'],t:'Encaissements',p:"La base de tout : l'impôt et les déclarations se calculent sur le chiffre d'affaires réellement encaissé.",b:[
['+ Encaissement',"Nouveau paiement reçu."],['Date de l\'encaissement',"Date où tu as été payé : elle détermine la période de déclaration."],['Client (facultatif)',"Lie le paiement à un client."],
['Activité',"Services ou commerce : taux et plafond différents. Ajouter une activité si elle manque."],['Montant encaissé (DH)',"Ce que tu as reçu."],['Mode de paiement',"Espèces, virement, etc."],['Note',"Libre."],
['Enregistrer l\'encaissement',"Valide. Dans la liste, chaque encaissement a un bouton Annuler (il ne compte plus dans les déclarations) puis Restaurer pour le remettre."]]},
{k:['more:dep','more:depform','more:depcat'],t:'Dépenses',p:"L'impôt se calcule sur le chiffre d'affaires encaissé : les dépenses ne le réduisent pas. Elles servent à connaître ton résultat réel.",b:[
['+ Dépense',"Nouvelle dépense."],['Date, Montant, Catégorie, Fournisseur, Activité liée, Mode, Note',"Décris la dépense ; seuls date, montant et catégorie sont indispensables."],['Enregistrer la dépense',"Valide."],
['Catégories de dépenses',"Gère ta liste : « Ajouter la catégorie » (champ Nouvelle catégorie) et « Retirer »."]]},
{k:['more:decl','more:declfiche','more:declform'],t:'Déclarations',p:"Suivi de chaque période à déclarer puis à payer sur rn.ae.gov.ma. L'appli ne dépose rien à ta place : elle te guide et te rappelle.",b:[
['Carte d\'une période',"Chiffre d'affaires encaissé de la période, impôt calculé, échéance, retard éventuel avec pénalités indicatives."],['Marquer déclaré',"À utiliser après avoir déclaré sur le portail. L'écran affiche d'abord les contrôles de la déclaration, puis demande la date du dépôt (aujourd'hui par défaut, postérieure à la fin de la période) et une référence facultative. Si l'impôt de la période est à zéro, la période passe directement à « payée »."],
['Marquer payé',"Demande la date de paiement, le Montant payé (DH, prérempli avec l'impôt calculé) et la Référence ou n° de quittance (facultatif)."],['Annuler le dernier statut',"Corrige une erreur de clic."],
['Récapitulatif (PDF)',"Page imprimable de la période pour ton dossier."],['Contrôles',"Notes sur les écarts possibles avec ce que tu as saisi (période vide, montant différent…)."],
['Pénalités',"Majorations du CGI affichées à titre indicatif ; l'AMO n'est pas incluse faute de texte d'application."]]},
{k:['more:recan'],t:'Récapitulatif annuel',p:"Vue imprimable de l'année.",b:[['Imprimer / enregistrer en PDF',"Pour ton comptable ou ton dossier."]]},
{k:['more:exp'],t:'Exports',p:"Les fichiers CSV s'ouvrent dans Excel. Ils ne sont pas chiffrés : garde-les en lieu sûr.",b:[
['Année et trimestre (boutons du haut)',"Choisis la période exportée : une année et un trimestre, ou toute l'année."],
['Récapitulatif pour le comptable (CSV)',"Une ligne par période déclarative : chiffre d'affaires, impôt, déclaration et paiement. Prêt à transmettre."],
['Imprimer le récapitulatif annuel',"Ouvre la vue imprimable de l'année (enregistrable en PDF)."],['Échéances dans mon calendrier (.ics)',"Fichier à importer dans ton agenda."],
['Exports détaillés (CSV et JSON) — section repliée',"Touche le titre pour la déplier."],['Encaissements / Factures / Dépenses / Exporter les devis / Exporter les avoirs (CSV)',"Une liste par type, pour la période choisie."],
['Exporter en JSON',"Copie technique de tes données, non chiffrée (une confirmation est demandée). Pour une vraie sauvegarde, utilise Sauvegarde."]]},
{k:['more:stat'],t:'Mon année',p:"Statistiques de l'année choisie, basées sur les encaissements non annulés.",b:[['Année',"Change l'année affichée."],['Totaux, par client, par activité, par mois',"Où ton chiffre d'affaires se concentre."],['Devis',"Taux d'acceptation = devis acceptés ou facturés sur les devis décidés."]]},
{k:['more:ent'],t:'Mon entreprise',p:"Ces informations apparaissent sur chaque facture.",b:[['Champs d\'identité (nom, ICE, IF, TP, adresse…)',"Figurent sur les documents."],
['Mention de TVA',"Texte légal affiché sur les factures."],['Conditions de paiement et pénalités de retard',"Texte par défaut des factures."],['Conditions par défaut des devis',"Texte par défaut des devis."],
['Utiliser le logo KVES Services & Tech / Retirer le logo',"Ou choisis ton fichier PNG, JPEG ou WebP (5 Mo max)."],['Enregistrer',"Valide."]]},
{k:['more:act','more:actform'],t:'Activités',p:"Tes activités déclarées. Elles déterminent le taux et le plafond (services ou commerce).",b:[['+ Activité / Nom de l\'activité / Catégorie',"Crée une activité."],['Archivées',"Activités retirées de l'usage courant, conservées pour l'historique."],
['Tâche automatique',"Les activités déclarées sur le portail doivent y être mises à jour : l'appli te crée une tâche à chaque changement."]]},
{k:['more:prest'],t:'Prestations enregistrées',p:"Tes prestations habituelles, à choisir sur une facture.",b:[['Désignation, Prix unitaire (DH), Activité',"Remplis automatiquement la ligne de facture (modifiable)."]]},
{k:['more:rec'],t:'Factures récurrentes',p:"L'appli te rappelle de préparer la facture à chaque échéance. Rien n'est émis sans ton clic.",b:[['Supprimer',"Arrête une récurrence."],['Lignes de rappel',"Sur l'Accueil, un rappel ouvre la facture préremplie à vérifier."]]},
{k:['more:guide'],get t(){return t('more.guide')},get p(){return t('gd.intro')},get b(){return[1,2,3,4,5].map(i=>[t('gd.h'+i),t('gd.p'+i)])}},
{k:['more:sim'],t:'Simulateur impôt + cotisation',p:"Calcule ce que coûterait un paiement selon les dates.",b:[['Catégorie, Impôt dû (DH)',"Base du calcul."],['Date d\'échéance, de dépôt, de paiement',"Servent aux pénalités du CGI. Simulation uniquement : rien n'est enregistré."]]},
{k:['more:loi','more:regles'],t:'Règles légales',p:"Un seul écran : en haut tes réglages de calcul, en dessous les références légales (sources et vérification).",b:[
['Périodicité de déclaration',"Mensuelle ou trimestrielle, selon ton choix sur le portail."],['Mon activité principale (cumul)',"Pour le suivi du plafond global de cumul."],
['Taux, plafonds, seuil d\'alerte, pénalité, jours d\'alerte…',"Les valeurs utilisées pour tous les calculs. Enregistrer les applique ; les années passées gardent les valeurs qui s'y appliquaient."],
['Références légales — fraîcheur des règles',"Date de dernière vérification des règles intégrées et avis quand l'année dépasse la loi de finances connue."],
['Proposition de mise à jour',"Quand un fichier de règles signé d'une nouvelle année est disponible : « Appliquer ces valeurs » ou « Garder mes valeurs »."],
['Revue annuelle : loi de finances',"Checklist de points à relire chaque année ; coche chaque point une fois relu."],
['Année de ton inscription comme auto-entrepreneur',"Détermine le premier exercice."],
['Vérifié d\'après les textes fournis / À vérifier',"Chaque règle avec sa valeur et sa source ; une règle « À vérifier » n'a pas de texte décisif, ne la considère pas comme certaine (case « marquer comme vérifié » pour ton suivi)."]]},
{k:['more:trad'],t:'Relecture des traductions',p:"Outil de contrôle des traductions (français, anglais, arabe).",b:[['Rechercher',"Filtre le tableau."],['Exporter le tableau (CSV)',"Pour un relecteur humain."],['Afficher la suite',"Charge plus de lignes."]]},
{k:['more:aff'],t:'Affichage',p:"Apparence et langue de l'interface.",b:[['Thème (Auto, Clair, Sombre)',"Choisit l'apparence ; Auto suit ton téléphone."],['Langue',"Change la langue de l'interface. Les factures, récapitulatifs et exports CSV restent toujours en français."]]},
{k:['more:sec'],t:'Sécurité',p:"Ton mot de passe chiffre toutes les données sur ton téléphone. Il ne peut pas être retrouvé s'il est perdu.",b:[
['Mot de passe actuel / Nouveau mot de passe / Confirme / Modifier',"12 caractères minimum ; une phrase de plusieurs mots est idéale."],
['Verrouillage en quittant l\'appli',"Appliqué dès que l'écran s'éteint ou que tu changes d'application."],['Réinitialiser tout',"Efface toutes les données de cet appareil après confirmation. À n'utiliser qu'avec une sauvegarde."]]},
{k:['more:sav'],t:'Sauvegarde',p:"Seule une sauvegarde te permet de retrouver tes données si tu perds ou réinitialises le téléphone.",b:[
['Exporter une sauvegarde chiffrée',"Télécharge un fichier .kves protégé par un mot de passe. Garde-le ailleurs que dans le téléphone."],['Copier le texte',"Copie la sauvegarde sous forme de texte."],
['Vérifier une sauvegarde',"Lit le fichier et montre son contenu sans rien remplacer. Teste-la au moins une fois."],['Restaurer / Oui, remplacer / Annuler',"Remplace tes données actuelles par celles de la sauvegarde, après confirmation."],['Relancer le contrôle',"Refait la vérification d'intégrité du coffre."]]},
{k:['more:demo'],t:'Données d\'exemple',p:"Pour essayer sans risque.",b:[['Charger les données d\'exemple',"Ajoute des clients et encaissements fictifs."],['Effacer les données d\'exemple',"Retire uniquement ces données fictives ; tes vraies données ne sont pas touchées."]]},
{k:['more:shr'],t:'Partager l\'application',p:"Le lien et le code ne contiennent aucune donnée : seule l'application est partagée.",b:[['Partager le lien / Copier le lien',"Envoie ou copie l'adresse."],['QR code',"À scanner depuis un autre téléphone."]]},
{k:['more:sgn'],t:'Vérifier l\'application',p:"Contrôle que les fichiers de l'appli sont authentiques (signature KVES).",b:[['Vérifier maintenant',"Relance le contrôle. Si une anomalie s'affiche, ne fais pas confiance à cette copie."],['Empreinte de la clé',"À comparer avec celle publiée par KVES."]]},
{k:['more:lgw','more:lgp','more:lgc'],t:'Pages légales',p:"Mentions légales, confidentialité et conditions d'utilisation.",b:[['Lecture seule',"Ces pages ne modifient rien."]]}
];
/* Fenêtre du mode d'emploi : s'ouvre par-dessus l'écran courant (rien n'est perdu), section de l'écran affichée en premier */
function aideKey(){return route.tab+':'+(route.sub||'')}
function aideOpen(key){const A=window.AIDE||[];const cur=A.find(x=>x.k.includes(key))||A.find(x=>x.k.includes(route.tab+':'))||A[0];document.getElementById('aidov')?.remove();
 const sec=(x,open)=>`<details class="gd" ${open?'open':''} data-k="${esc(x.k[0])}"><summary>${esc(x.t)}</summary><p class="lgp">${esc(x.p)}</p><dl class="aidl">${x.b.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>`;
 const o=document.createElement('div');o.id='aidov';o.className='aidov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',t('aide.title'));
 o.innerHTML=`<div class="aidbox"><div class="aidtop"><h2>${t('aide.title')}</h2><button class="sec" id="aidx">${t('aide.close')}</button></div><p class="mute">${t('aide.fr')}</p><label><span class="sr">${t('aide.search')}</span><input id="aids" type="search" placeholder="${esc(t('aide.search'))}"></label><div id="aidl">${sec(cur,true)}${A.filter(x=>x!==cur).map(x=>sec(x,false)).join('')}</div><p class="mute" id="aidn" hidden>${t('aide.none')}</p></div>`;
 document.body.appendChild(o);const close=()=>{o.remove();document.removeEventListener('keydown',esc_)},esc_=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',esc_);$('#aidx').onclick=close;$('#aidx').focus();
 $('#aids').oninput=e=>{const q=e.target.value.trim().toLowerCase();let n=0;o.querySelectorAll('#aidl details').forEach(d=>{const ok=!q||d.textContent.toLowerCase().includes(q);d.hidden=!ok;if(ok)n++;if(q&&ok)d.open=true});$('#aidn').hidden=n>0}}
function aideBtn(m){if(m.querySelector('.aidebtn'))return;const b=document.createElement('button');b.className='iconbtn aidebtn';b.type='button';b.setAttribute('aria-label',t('aide.btn'));b.onclick=()=>aideOpen(aideKey());
 const h=m.querySelector('h1');if(h)h.appendChild(b);else{const top=m.querySelector('.top');if(top)top.appendChild(b)}}
