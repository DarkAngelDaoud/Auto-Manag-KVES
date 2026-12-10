// Tests V1.3 : déclarations (statuts, rappels), récapitulatif, exports CSV/JSON. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const Y=new Date().getFullYear()-1;
await p.evaluate(Y=>{db.activites=[{id:'a1',nom:'Conseil',cat:'services'}];db.clients=[{id:'c1',nom:'=HYPERLINK("http://x")',cree:nowIso()}];
 db.encaissements.push({id:'e1',date:Y+'-02-10',clientId:'c1',activiteId:'a1',montant:123457,mode:'vir',note:'T1',annule:null,cree:nowIso()});db.entreprise.nom='KVES';
 db.depenses.push({id:'d1',date:Y+'-02-11',montant:5000,cat:'trans',fournisseur:'Taxi',activiteId:null,mode:'esp',note:'',annule:null,cree:nowIso()})},Y);
// échéance suivante tient compte du statut
const r=await p.evaluate(()=>{const a=nextDeadline(new Date(2026,3,1));db.declarations.push({id:'x',annee:2026,t:'T1',statut:'declare',dateDecl:'2026-04-05',cree:nowIso()});const b2=nextDeadline(new Date(2026,3,1));db.declarations=[];return[a.t+a.annee,b2.t+b2.annee]});
T('avant déclaration, prochaine échéance = T1 2026',r[0]==='T12026');T('T1 déclaré : l\'échéance passe à T2 2026',r[1]==='T22026');
// rappel de retard sur l'accueil
T('rappel « en retard » pour un trimestre passé avec CA non déclaré',await p.evaluate(y=>todoDecl(new Date(y,4,15)).some(x=>x.k==='late'&&x.t==='T1'&&x.annee===y),Y));
// V2.1.21 : déclaration à zéro en retard (rouge), à partir de l'inscription
T('2.1.21 : sans année d\'inscription, une période sans CA n\'est pas en retard (inchangé)',await p.evaluate(y=>{db.params.anneeInscription=null;return !todoDecl(new Date(y,9,15)).some(x=>x.k==='late'&&x.t==='T2'&&x.annee===y)},Y));
T('2.1.21 : après l\'année d\'inscription, une période sans CA non déclarée est en retard',await p.evaluate(y=>{db.params.anneeInscription=y-1;const r=todoDecl(new Date(y,9,15)).some(x=>x.k==='late'&&x.t==='T2'&&x.annee===y);db.params.anneeInscription=null;return r},Y));
T('2.1.21 : année d\'inscription : pas d\'alerte avant le premier encaissement, alerte après',await p.evaluate(y=>{const sv=db.encaissements;db.encaissements=[{id:'z1',date:y+'-08-10',clientId:'c1',activiteId:'a1',montant:1000,mode:'vir',note:'',annule:null,cree:nowIso()}];db.params.anneeInscription=y;
 const L=todoDecl(new Date(y+1,1,15)),a=L.some(x=>x.k==='late'&&x.t==='T2'&&x.annee===y),b=L.some(x=>x.k==='late'&&x.t==='T4'&&x.annee===y);db.encaissements=sv;db.params.anneeInscription=null;return !a&&b},Y));
T('2.1.21 : une période à zéro déjà déclarée n\'est pas en retard',await p.evaluate(y=>{db.params.anneeInscription=y-1;db.declarations.push({id:'zz',annee:y,t:'T2',statut:'paye',auto:true,dateDecl:y+'-07-05',datePaie:y+'-07-05',montant:0,cree:nowIso()});const r=!todoDecl(new Date(y,9,15)).some(x=>x.k==='late'&&x.t==='T2'&&x.annee===y);db.declarations=db.declarations.filter(x=>x.id!=='zz');db.params.anneeInscription=null;return r},Y));
// parcours : déclarer puis payer
await p.click('nav [data-tab=more]');await p.click('[data-s=decl]');await p.waitForSelector('[data-y]');
await p.click(`[data-y="${Y}"]`);
await p.click('[data-a=declare][data-p="T1"]');await p.waitForSelector('#x_d');
await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-02-01'},Y);await p.click('#sv');T('déclaration avant la fin du trimestre refusée',await p.isVisible('#err'));
await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-04-10'},Y);await p.fill('#x_r','REF-1');await p.click('#sv');await p.waitForSelector('[data-a=paye]');
T('T1 passe à « déclaré »',await p.evaluate(()=>decl(new Date().getFullYear()-1,'T1').statut==='declare'));
await p.click('[data-a=paye][data-p="T1"]');await p.waitForSelector('#x_m');T('montant payé prérempli = impôt exact (12,3457)',(await p.inputValue('#x_m'))==='12,3457');
await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-04-05'},Y);await p.click('#sv');T('paiement avant la déclaration refusé',await p.isVisible('#err'));
await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-04-12'},Y);await p.fill('#x_m','12,40');await p.click('#sv');await p.waitForSelector('.chip');
T('T1 payé 12,40 (différent du calculé, accepté)',await p.evaluate(()=>{const d=decl(new Date().getFullYear()-1,'T1');return d.statut==='paye'&&d.montant===1240&&d.mu===1240000000}));
T('mention de différence affichée',(await p.textContent('#m')).includes('diffère'));
// trimestre sans CA : déclaré = payé à 0
await p.click('[data-a=declare][data-p="T2"]');await p.waitForSelector('#x_d');await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-07-10'},Y);await p.click('#sv');await p.waitForSelector('.chip');
T('trimestre à 0 DH : directement payé',await p.evaluate(()=>{const d=decl(new Date().getFullYear()-1,'T2');return d.statut==='paye'&&d.montant===0}));
// annuler le dernier statut
await p.click('[data-a=undo][data-p="T1"]');await p.click('#cfok');await p.waitForSelector('[data-a=paye]');
T('annulation : T1 revient à « déclaré »',await p.evaluate(()=>decl(new Date().getFullYear()-1,'T1').statut==='declare'));
// récapitulatif
await p.click('[data-a=fiche][data-p="T1"]');await p.waitForSelector('.invoice');const rc=await p.textContent('.invoice');
T('récapitulatif : CA 1234,57, impôt exact 12,3457, ref',rc.replace(/\s/g,'').includes('1234,57DH')&&rc.replace(/\s/g,'').includes('12,3457DH')&&rc.includes('REF-1'));
// V2.1.22 : impôt exact, sans arrondi
const ex=await p.evaluate(Y=>{const n=s=>s.replace(/\s/g,'');const sv=db.encaissements;db.encaissements=[3333,3333,3335,3334].map((m,i)=>({id:'q'+i,date:Y+'-'+['02','05','08','11'][i]+'-10',clientId:'c1',activiteId:'a1',montant:m,mode:'vir',note:'',annule:null,cree:nowIso()}));
 const q=['T1','T2','T3','T4'].reduce((s,T)=>s+taxe(encPer(Y,T)).total,0),a=taxe(encPeriode(Y,0)).total;db.encaissements=sv;
 return{f1:n(dhe(1234570000)),f2:n(dhe(1000000000)),f3:n(dhe(100500000)),sumOk:q===a&&a===133350000,leg:payMu({montant:1235})===1235e6,mu:[parseMu('12,3457'),parseMu('1,005'),parseMu('abc'),parseMu('0'),parseMu('1,123456789')],s:muStr(1234570000),s2:muStr(1000000000),sim:Math.round(simCalc(10000.5,'services').imp*1e8)}},Y);
T('affichage exact : 12,3457 DH ; 10,00 DH ; 1,005 DH',ex.f1==='12,3457DH'&&ex.f2==='10,00DH'&&ex.f3==='1,005DH');
T('somme des périodes = total annuel exact (aucun écart)',ex.sumOk);
T('ancienne déclaration en centimes lue correctement',ex.leg);
T('saisie du montant exact : 12,3457 ; 1,005 ; refus de abc, 0 et 9 décimales',ex.mu[0]===1234570000&&ex.mu[1]===100500000&&ex.mu[2]===null&&ex.mu[3]===null&&ex.mu[4]===null);
T('préremplissage : 12,3457 et 10,00',ex.s==='12,3457'&&ex.s2==='10,00');
T('simulateur : impôt exact sur 10 000,50 DH = 100,005',ex.sim===10000500000);
// V2.1.22 : même exactitude en périodicité mensuelle
await p.evaluate(()=>{db.params.periodicite='M'});await p.evaluate(()=>nav('more','decl'));await p.waitForSelector('[data-y]');await p.click(`[data-y="${Y}"]`);await p.waitForSelector('[data-a=declare][data-p="M02"]');
const mc=(await p.textContent('#m')).replace(/\s/g,'');
T('mensuel : carte de février avec impôt exact 12,3457 DH',mc.includes('12,3457DH'));
await p.click('[data-a=declare][data-p="M02"]');await p.waitForSelector('#x_d');T('mensuel : déclaration de février affiche l\'impôt exact',(await p.textContent('#m')).replace(/\s/g,'').includes('12,3457DH'));
await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-03-05'},Y);await p.click('#sv');await p.waitForSelector('[data-a=paye][data-p="M02"]');
await p.click('[data-a=paye][data-p="M02"]');await p.waitForSelector('#x_m');T('mensuel : montant payé prérempli = 12,3457',(await p.inputValue('#x_m'))==='12,3457');
await p.evaluate(y=>{document.querySelector('#x_d').value=y+'-03-06'},Y);await p.click('#sv');await p.waitForSelector('.chip');
T('mensuel : paiement exact enregistré (mu) et aucune mention de différence',await p.evaluate(y=>{const d=decl(y,'M02');return d.statut==='paye'&&d.mu===1234570000},Y)&&!(await p.textContent('#m')).includes('diffère'));
await p.click('[data-a=fiche][data-p="M02"]');await p.waitForSelector('.invoice');T('mensuel : récapitulatif avec impôt exact',(await p.textContent('.invoice')).replace(/\s/g,'').includes('12,3457DH'));
await p.evaluate(()=>{db.params.periodicite='T';db.declarations=db.declarations.filter(d=>d.t[0]!=='M')});
// exports
await p.evaluate(()=>nav('more','exp'));await p.click(`[data-y="${Y}"]`);
const dl=async sel=>{const [d]=await Promise.all([p.waitForEvent('download'),(await p.evaluate(()=>document.querySelectorAll('details.gd').forEach(d=>d.open=true)),p.click(sel))]);return{n:d.suggestedFilename(),c:require('fs').readFileSync(await d.path(),'utf8')}};
const e1=await dl('#x1');T('CSV encaissements : BOM, séparateur ;, virgule décimale',e1.c.startsWith('﻿')&&e1.c.includes(';1234,57;')&&e1.n.startsWith('encaissements-'));
T('CSV : formule neutralisée (injection)',e1.c.includes("'=HYPERLINK")&&!/;=HYPERLINK/.test(e1.c));
const e3=await dl('#x3');T('CSV dépenses',e3.c.includes('Taxi')&&e3.c.includes(';50,00;'));
await p.evaluate(()=>{db.documents.push({id:'f',type:'facture',annee:new Date().getFullYear()-1,seq:1,numero:'X-001',date:(new Date().getFullYear()-1)+'-03-01',clientId:'c1',activiteId:'a1',lignes:[],total:1000,statut:'emise',cree:nowIso(),cl:{nom:'C',ice:'',adr:'',tel:'',mail:''},ent:{}})});await p.evaluate(()=>viewApp());
const e2=await dl('#x2');T('CSV factures',e2.c.includes('X-001')&&e2.c.includes(';10,00;'));
await p.evaluate(()=>document.querySelectorAll('details.gd').forEach(d=>d.open=true));await p.click('#x4');await p.waitForSelector('#cfok');T('JSON : confirmation demandée avant export non chiffré',true&&await p.isVisible('#cfok'));
const [dj]=await Promise.all([p.waitForEvent('download'),p.click('#cfok')]);const js=JSON.parse(require('fs').readFileSync(await dj.path(),'utf8'));
T('JSON lisible contenant les données',js.clients.length===1&&js.encaissements.length===1&&dj.suggestedFilename().endsWith('.json'));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
