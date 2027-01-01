// Tests V1.1 : factures (numérotation, verrouillage, encaissement lié, annulation). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{const R=Date,F='2026-06-15T10:00:00';class D extends R{constructor(...a){a.length?super(...a):super(F)}static now(){return new R(F).getTime()}}window.Date=D});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const Y=2026;
const r=await p.evaluate(()=>({a:lineCts(2500,33333),b:lineCts(1000,150000),q:[parseQm('2,5'),parseQm('0'),parseQm('1.2345'),parseQm('abc'),parseQm('10')]}));
T('ligne 2,5 × 333,33 = 833,33 (arrondi au centime)',r.a===83333);T('ligne 1 × 1500 = 1500',r.b===150000);
T('quantités : 2,5 ok ; 0, 4 décimales, texte refusés',r.q.join()==='2500,,,,10000');
// prérequis manquants
await p.click('nav [data-tab=inv]');await p.click('#fa');T('facture bloquée sans entreprise/activité/client',(await p.textContent('#m')).includes('Renseigner'));
await p.evaluate(()=>{db.activites=[{id:'a1',nom:'Conseil',cat:'services'}];db.clients=[{id:'c1',nom:'Alpha',ice:'123456789012345',cree:nowIso()}];db.entreprise.nom='KVES Services';db.entreprise.ice='001122334455667'});
// entreprise via l'écran
await p.click('nav [data-tab=more]');await p.click('[data-s=ent]');await p.fill('#n_ice','123');await p.click('#sv');T('ICE invalide refusé',await p.isVisible('#err'));
await p.fill('#n_ice','001122334455667');await p.fill('#n_adresse','Casablanca');await p.click('#sv');await p.waitForSelector('[data-s=enc]');
const mk=async(desc,q,pu)=>{await p.click('nav [data-tab=inv]');await p.click('#fa');await p.fill('[data-l=d]',desc);await p.fill('[data-l=q]',q);await p.fill('[data-l=p]',pu);await p.click('#sv');await p.waitForSelector('#em');await p.click('#em');await p.waitForSelector('#fp')};
await mk('Conseil informatique','2','1500');await p.waitForSelector('.invoice');
const t1=await p.textContent('.invoice');
T('facture 1 numérotée AAAA-001 avec ICE, TVA, client',t1.includes(Y+'-001')&&t1.includes('001122334455667')&&t1.includes('TVA non applicable')&&t1.includes('Alpha')&&t1.replace(/\s/g,'').includes('3000,00DH'));
await mk('Maintenance','1','500,50');await p.waitForSelector('.invoice');T('facture 2 numérotée AAAA-002',(await p.textContent('.invoice')).includes(Y+'-002'));
// date antérieure refusée
await p.click('nav [data-tab=inv]');await p.click('#fa');await p.fill('[data-l=d]','x');await p.fill('[data-l=p]','10');
await p.evaluate(()=>{document.querySelector('#f_date').value=(new Date().getFullYear())+'-01-01'});await p.click('#sv');
T('date antérieure à la dernière facture refusée',(await p.textContent('#err')).includes('chronologique')||(await p.isVisible('#err')));
// encaissement lié : acompte puis solde
await p.evaluate(()=>{route.fd=null});await p.click('nav [data-tab=inv]');await p.click('[data-f]');await p.waitForSelector('.invoice');
await p.click('#fe');await p.waitForSelector('#e_m');T('montant prérempli = reste (500,50)',(await p.inputValue('#e_m'))==='500,50');
await p.fill('#e_m','999');await p.click('#sv');T('dépassement du reste refusé',await p.isVisible('#err'));
await p.fill('#e_m','200');await p.click('#sv');await p.waitForSelector('.invoice');
let s=await p.evaluate(()=>{const f=facSorted()[0];return{r:reste(f),p:paye(f),ca:caCat('services'),n:db.encaissements.filter(e=>e.factureId===f.id).length}});
T('acompte 200 : reste 300,50, CA 200, 1 encaissement lié',s.r===30050&&s.p===20000&&s.ca===20000&&s.n===1);
await p.click('#fx');T('annulation bloquée si encaissement lié',(await p.textContent('#err')).includes('encaissements'));
await p.click('#fe');await p.click('#sv');await p.waitForSelector('.invoice');
s=await p.evaluate(()=>{const f=facSorted()[0];return{r:reste(f),ca:caCat('services')}});T('solde : reste 0, CA 500,50',s.r===0&&s.ca===50050);
// annulation facture 1 (sans paiement) : numéro non réutilisé
await p.click('nav [data-tab=inv]');await p.click('li[data-f]:last-child');await p.waitForSelector('.invoice');await p.click('#fx');await p.click('#cfok');await p.waitForSelector('.chip.bad');
await mk('Autre','1','100');await p.waitForSelector('.invoice');
const nums=await p.evaluate(()=>facSorted().map(f=>f.numero+':'+f.statut).join());
T('annulée gardée, numéro 003 sans réutilisation',nums.includes(Y+'-001:annulee')&&nums.includes(Y+'-003:emise'));
// instantané : modifier l'entreprise ne change pas une facture émise
await p.evaluate(()=>{db.entreprise.nom='Autre nom'});await p.click('nav [data-tab=inv]');await p.click('li[data-f]:last-child');await p.waitForSelector('.invoice');
T('facture émise garde les infos de son jour',(await p.textContent('.invoice')).includes('KVES Services'));
// V1.4 : total en lettres
const L=await p.evaluate(()=>[1,2100,100,8000,8100,9100,7100,10000,20000,20100,100000,100100,200000,123457,8000000,8100000,100000000,250000050,99999999,5].map(c=>lettres(c)));
const exp=['un dirham','vingt et un dirhams','un dirham','quatre-vingts dirhams','quatre-vingt-un dirhams','quatre-vingt-onze dirhams','soixante et onze dirhams','cent dirhams','deux cents dirhams','deux cent un dirhams','mille dirhams','mille un dirhams','deux mille dirhams','mille deux cent trente-quatre dirhams et cinquante-sept centimes','quatre-vingt mille dirhams','quatre-vingt-un mille dirhams','un million de dirhams','deux millions cinq cent mille dirhams et cinquante centimes','neuf cent quatre-vingt-dix-neuf mille neuf cent quatre-vingt-dix-neuf dirhams et quatre-vingt-dix-neuf centimes','cinq centimes'];
exp[0]='un centime';exp[1]='vingt et un dirhams';exp[2]='un dirham';
const bad=exp.map((e,i)=>L[i]===e?null:i+': '+L[i]+' ≠ '+e).filter(Boolean);T('total en lettres (20 cas : 21, 71, 80, 81, 91, 200, 1001, millions, centimes…)',bad.length===0);if(bad.length)console.log(bad);
await p.click('nav [data-tab=inv]');await p.click('[data-f]');await p.waitForSelector('.invoice');T('facture affiche « Arrêtée la présente facture »',(await p.textContent('.invoice')).includes('Arrêtée la présente facture à la somme de'));
// aperçu : aucun numéro consommé tant qu'on n'émet pas
const n0=await p.evaluate(()=>db.documents.length);
await p.click('nav [data-tab=inv]');await p.click('#fa');await p.fill('[data-l=d]','Test aperçu');await p.fill('[data-l=p]','100');await p.selectOption('[data-k=ech]','30');await p.click('#sv');await p.waitForSelector('#em');
T('aperçu : BROUILLON affiché, aucune facture créée',(await p.textContent('.invoice')).includes('BROUILLON')&&await p.evaluate(()=>db.documents.length)===n0);
await p.click('#bk');await p.waitForSelector('#sv');T('retour modifiable : saisie conservée',(await p.inputValue('[data-l=d]'))==='Test aperçu');
await p.click('#sv');await p.waitForSelector('#em');await p.click('#em');await p.waitForSelector('#fp');
const ft=await p.evaluate(()=>{const f=facSorted()[0];return{n:f.numero,e:f.echeance,d:f.date}});
T('émission : numéro suivant (004) et échéance +30 jours',ft.n.endsWith('-004')&&ft.e===await p.evaluate(d=>addDays(d,30),ft.d));
// ICE obligatoire
await p.evaluate(()=>{db.entreprise.ice=''});await p.click('nav [data-tab=inv]');await p.click('#fa');await p.fill('[data-l=d]','X');await p.fill('[data-l=p]','10');await p.click('#sv');
T('ICE manquant : émission bloquée',(await p.textContent('#err')).includes('ICE'));
await p.evaluate(()=>{db.entreprise.ice='001122334455667';route.fd=null});
// persistance + accueil
await p.reload();await p.fill('#upw','Phrase-test-2026!');await p.click('#ugo');await p.waitForSelector('nav');
T('factures persistantes',await p.evaluate(()=>db.documents.length===4));
T('accueil : factures à encaisser',(await p.textContent('body')).includes('Factures à encaisser'));
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
