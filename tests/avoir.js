// Tests V2.1.32 : avoirs. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const N=x=>x.replace(/[\u00a0\u202f]/g,' ');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');

await p.evaluate(()=>{db.entreprise.nom='Ma Société';db.entreprise.ice='001234567000089';db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null});db.clients.push({id:'c1',nom:'Client Un',ice:'',adr:'',tel:'',mail:'',archive:null});
 const mk=(id,num,paid)=>({id,type:'facture',numero:num,seq:+id,annee:2026,date:'2026-01-05',clientId:'c1',activiteId:'a1',lignes:[{d:'Mission A',qm:2000,p:100000}],total:200000,statut:'emise',annule:null,echeance:'2026-02-04',mode:'',cl:{nom:'Client Un',ice:'',adr:'',tel:'',mail:''},ent:{...db.entreprise},cree:nowIso()});
 db.documents.push(mk('1','2026-001'),mk('2','2026-002'));
 db.encaissements.push({id:'e2',date:'2026-01-10',clientId:'c1',activiteId:'a1',factureId:'2',montant:200000,mode:'vir',note:'',annule:null,cree:nowIso()})});
T('collection db.avoirs présente, anciennes sauvegardes chargées',await p.evaluate(()=>Array.isArray(db.avoirs)&&Array.isArray((()=>{const d=defaultDb();delete d.avoirs;return norm(d).avoirs})())));
await p.evaluate(()=>nav('inv'));await p.waitForSelector('#avb');
T('bouton « Mes avoirs (0) »',(await p.textContent('#avb')).includes('Mes avoirs (0)'));
await p.evaluate(()=>nav('inv','fiche','1'));await p.waitForSelector('#fav');
await p.click('#fav');await p.waitForSelector('#a_mot');
const f0=await p.evaluate(()=>({h:document.querySelector('h1').textContent,d:document.querySelector('[data-l=d]').value,q:document.querySelector('[data-l=q]').value,p:document.querySelector('[data-l=p]').value,note:document.querySelector('.note').textContent}));
T('formulaire : lignes de la facture préremplies, reste créditable affiché',f0.h==='Nouvel avoir'&&f0.d==='Mission A'&&f0.q==='2'&&f0.p==='1000,00'&&N(f0.note).includes('2026-001')&&N(f0.note).includes('2 000,00'));
await p.click('#sv');await p.waitForTimeout(150);
T('motif obligatoire',await p.evaluate(()=>!document.querySelector('#err').hidden&&db.avoirs.length===0));
await p.fill('#a_mot','Remise commerciale');await p.fill('[data-l=q]','3');await p.click('#sv');await p.waitForTimeout(150);
T('plafond : refus au-delà du reste de la facture',await p.evaluate(()=>!document.querySelector('#err').hidden&&document.querySelector('#err').textContent.includes('dépasse')&&db.avoirs.length===0));
await p.fill('#a_date','2025-12-01');await p.fill('[data-l=q]','1');await p.click('#sv');await p.waitForTimeout(150);
T('date avant la facture refusée',await p.evaluate(()=>!document.querySelector('#err').hidden&&db.avoirs.length===0));
await p.fill('#a_date',await p.evaluate(()=>localIso()));
await p.click('#sv');await p.waitForSelector('#em');
const ap=N(await p.textContent('.invoice'));
T('aperçu : brouillon, avoir, facture d\'origine, motif',ap.includes('BROUILLON')&&ap.includes('Avoir accordé à')&&ap.includes("Total de l'avoir")&&ap.includes("Facture d'origine : N° 2026-001")&&ap.includes('Remise commerciale'));
T('aperçu : ni IBAN ni échéance ni conditions de facture',!ap.includes('IBAN')&&!ap.includes('Échéance')&&!ap.includes('Paiement'));
await p.click('#em');await p.waitForSelector('#agf');await p.waitForTimeout(200);
const a1=await p.evaluate(()=>({n:db.avoirs.length,num:db.avoirs[0].numero,tot:db.avoirs[0].total,r:reste(db.documents[0]),enc:db.encaissements.length,docs:db.documents.length}));
T('émission : AV-AAAA-001, total 1 000,00',a1.n===1&&/^AV-\d{4}-001$/.test(a1.num)&&a1.tot===100000);
T('reste à payer de la facture réduit ; encaissements et factures inchangés',a1.r===100000&&a1.enc===1&&a1.docs===2);
T('fiche avoir : titre et DH',N(await p.textContent('.invoice')).includes("FACTURE D'AVOIR")&&N(await p.textContent('.invoice')).includes('1 000,00'));
// second avoir : le reste (1000) -> solde
await p.click('#agf');await p.waitForSelector('#fav');
T('fiche facture : ligne « Avoirs déduits » et avoir listé',await p.evaluate(()=>document.body.textContent.includes('Avoirs déduits')&&!!document.querySelector('[data-av]')));
await p.click('#fav');await p.waitForSelector('#a_mot');
T('2e avoir : lignes vides (un avoir existe déjà)',await p.evaluate(()=>document.querySelector('[data-l=d]').value===''));
await p.fill('#a_mot','Solde');await p.fill('[data-l=d]','Reste');await p.fill('[data-l=q]','1');await p.fill('[data-l=p]','1000');await p.click('#sv');await p.waitForSelector('#em');await p.click('#em');await p.waitForSelector('#agf');await p.waitForTimeout(200);
T('2e avoir : numéro AV-AAAA-002, facture soldée par avoir',await p.evaluate(()=>db.avoirs.length===2&&/002$/.test(db.avoirs[1].numero)&&reste(db.documents[0])===0));
await p.evaluate(()=>nav('inv'));await p.waitForSelector('[data-f]');
T('liste factures : « Soldée par avoir »',(await p.textContent('body')).includes('Soldée par avoir'));
await p.evaluate(()=>nav('inv','fiche','1'));await p.waitForSelector('[data-av]');
T('plus de bouton « Créer un avoir » quand tout est crédité',!(await p.$('#fav')));
// annulation
await p.evaluate(()=>nav('inv','afiche',db.avoirs[1].id));await p.waitForSelector('#ax');await p.click('#ax');await p.waitForSelector('#cfok');await p.click('#cfok');await p.waitForTimeout(300);
T('annulation d\'un avoir : statut annulée, reste rétabli',await p.evaluate(()=>db.avoirs[1].statut==='annulee'&&reste(db.documents[0])===100000));
// facture déjà payée
await p.evaluate(()=>nav('inv','fiche','2'));await p.waitForSelector('#fav');await p.click('#fav');await p.waitForSelector('#a_mot');
await p.fill('#a_mot','Retour');await p.click('#sv');await p.waitForSelector('#em');await p.click('#em');await p.waitForSelector('#agf');await p.waitForTimeout(200);
const pd2=await p.evaluate(()=>({enc:db.encaissements.length,m:db.encaissements[0].montant,a:!db.encaissements[0].annule,r:reste(db.documents[1])}));
T('facture déjà payée : encaissements strictement inchangés',pd2.enc===1&&pd2.m===200000&&pd2.a&&pd2.r===0);
await p.click('#agf');await p.waitForSelector('[data-av]');
T('trop-perçu signalé, déclarations non modifiées',N(await p.textContent('body')).includes('Déjà encaissé : 2 000,00')&&(await p.textContent('body')).includes('Payée'));
// PDF
const pdf=await p.evaluate(()=>({n:pdfFacture(db.avoirs[0]).bytes.length,nm:pdfName(db.avoirs[0])}));
T('PDF de l\'avoir, nom Avoir_AV-AAAA-001_…',pdf.n>1000&&/^Avoir_AV-\d{4}-001_/.test(pdf.nm));
// facture annulée : pas d'avoir possible
await p.evaluate(()=>{db.documents[0].statut='annulee';nav('inv','fiche','1')});await p.waitForSelector('#fdup');
T('facture annulée : pas de bouton « Créer un avoir »',!(await p.$('#fav')));
await p.evaluate(()=>nav('inv','alist'));await p.waitForSelector('[data-a]');
T('liste des avoirs : 3 avoirs',(await p.locator('[data-a]').count())===3);
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
