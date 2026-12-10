// Tests V2.1.30 : devis. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');

await p.evaluate(()=>{db.entreprise.nom='Ma Société';db.entreprise.ice='001234567000089';db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null});db.clients.push({id:'c1',nom:'Client Un',ice:'',adr:'',tel:'',mail:'',archive:null})});
T('collection db.devis présente par défaut',await p.evaluate(()=>Array.isArray(db.devis)&&db.devis.length===0));
T('ancienne sauvegarde sans devis : chargée avec devis=[]',await p.evaluate(()=>{const d=defaultDb();delete d.devis;return Array.isArray(norm(d).devis)}));
await p.evaluate(()=>nav('inv'));await p.waitForSelector('#dvb');
T('bouton « Mes devis (0) » dans Factures',(await p.textContent('#dvb')).includes('Mes devis (0)'));
await p.click('#dvb');await p.waitForSelector('#da');
T('liste vide : message et rappel « pas une facture »',(await p.textContent('main, #app, body')).includes('Aucun devis')&&(await p.textContent('.note')).includes("pas une facture"));
await p.click('#da');await p.waitForSelector('#f_date');
const f0=await p.evaluate(()=>({h:document.querySelector('h1').textContent,val:!!document.querySelector('[data-k=val]'),ech:!!document.querySelector('[data-k=ech]'),mode:!!document.querySelector('[data-k=mode]'),v:document.querySelector('[data-k=val]').value}));
T('formulaire devis : titre, validité 30 j, ni échéance ni mode de paiement',f0.h==='Nouveau devis'&&f0.val&&!f0.ech&&!f0.mode&&f0.v==='30');
await p.fill('[data-l=d]','Mission conseil');await p.fill('[data-l=q]','2');await p.fill('[data-l=p]','1500');await p.selectOption('[data-k=val]','60');
await p.click('#sv');await p.waitForSelector('#em');
const ap=await p.textContent('.invoice');
T('aperçu : DEVIS, brouillon, jamais le mot FACTURE',ap.includes('BROUILLON')&&!ap.includes('FACTURE')&&!ap.includes('Facture'));
T('aperçu : bouton « Émettre le devis »',(await p.textContent('#em')).includes('Émettre le devis'));
await p.click('#em');await p.waitForSelector('#dac');await p.waitForTimeout(200);
const fi=await p.textContent('.invoice');
T('fiche : numéro D-AAAA-001, titre DEVIS, validité',/D-\d{4}-001/.test(fi)&&fi.includes('DEVIS')&&fi.includes("Valable jusqu'au")&&!fi.includes('FACTURE'));
T('fiche : « Établi pour », sans « Facturé à » ni conditions de paiement de facture',fi.includes('Établi pour')&&!fi.includes('Facturé à')&&!fi.includes('facture'));
T('fiche : total 3 000,00 et ni IBAN ni mode de paiement',fi.includes('3')&&await p.evaluate(()=>db.devis[0].total===300000&&!document.querySelector('.invoice').textContent.includes('Mode')));
const d1=await p.evaluate(()=>({n:db.devis.length,st:db.devis[0].statut,doc:db.documents.length,enc:db.encaissements.length,val:db.devis[0].valid,date:db.devis[0].date,num:db.devis[0].numero,t:db.devis[0].type}));
T('enregistré dans db.devis, statut en attente, validité = date + 60 j',d1.n===1&&d1.st==='envoye'&&d1.t==='devis'&&await p.evaluate(()=>{const d=db.devis[0];return d.valid===addDays(d.date,60)}));
T('rien dans les factures ni les encaissements',d1.doc===0&&d1.enc===0);
await p.click('#dac');await p.waitForTimeout(200);
T('marquer accepté',await p.evaluate(()=>db.devis[0].statut==='accepte')&&(await p.textContent('.chip')).includes('Accepté'));
await p.click('#dre');await p.waitForTimeout(200);T('marquer refusé',await p.evaluate(()=>db.devis[0].statut==='refuse'));
await p.click('#dat');await p.waitForTimeout(200);T('remettre en attente',await p.evaluate(()=>db.devis[0].statut==='envoye'));
await p.evaluate(()=>{db.devis[0].valid='2020-01-01';nav('inv','dfiche',db.devis[0].id)});await p.waitForSelector('#dac');
T('devis dépassé : indiqué « Expiré »',(await p.textContent('.chip')).includes('Expiré'));
// duplication
await p.click('#ddup');await p.waitForSelector('#f_date');
const dp=await p.evaluate(()=>({h:document.querySelector('h1').textContent,val:!!document.querySelector('[data-k=val]'),d:document.querySelector('[data-l=d]').value,note:document.querySelector('.note').textContent,n:db.devis.length}));
T('duplication : formulaire devis prérempli, rien créé',dp.h==='Nouveau devis'&&dp.val&&dp.d==='Mission conseil'&&dp.note.includes('Copie du devis')&&dp.n===1);
await p.click('#sv');await p.waitForSelector('#em');await p.click('#em');await p.waitForSelector('#dac');await p.waitForTimeout(200);
T('2e devis : numéro D-AAAA-002',await p.evaluate(()=>db.devis.length===2&&/D-\d{4}-002$/.test(db.devis[1].numero)));
// les factures gardent leur propre numérotation
await p.evaluate(()=>{route.fd=null;route.newDevis=false;nav('inv','form')});await p.waitForSelector('#f_date');
T('formulaire facture inchangé (échéance + mode, pas de validité)',await p.evaluate(()=>document.querySelector('h1').textContent!=='Nouveau devis'&&!!document.querySelector('[data-k=ech]')&&!!document.querySelector('[data-k=mode]')&&!document.querySelector('[data-k=val]')));
await p.fill('[data-l=d]','Prestation');await p.fill('[data-l=p]','100');await p.click('#sv');await p.waitForSelector('#em');
T('aperçu facture : toujours FACTURE',(await p.textContent('.invoice')).includes('BROUILLON')&&await p.evaluate(()=>document.querySelector('#em').textContent.includes('Émettre la facture')));
await p.click('#em');await p.waitForSelector('.invoice');await p.waitForTimeout(200);
T('1re facture : numéro AAAA-001 (indépendant des devis)',await p.evaluate(()=>{const f=db.documents.filter(x=>x.type==='facture');return f.length===1&&/^\d{4}-001$/.test(f[0].numero)&&db.devis.length===2}));
// PDF
const pdf=await p.evaluate(()=>{const d=db.devis[0],r=pdfFacture(d);return{n:r.bytes.length,name:pdfName(d)}});
T('PDF du devis généré, nom Devis_D-AAAA-001_Client…',pdf.n>1000&&/^Devis_D-\d{4}-001_/.test(pdf.name));
T('PDF de la facture : nom Facture_…',await p.evaluate(()=>/^Facture_/.test(pdfName(db.documents[0]))));
// liste
await p.evaluate(()=>nav('inv','dlist'));await p.waitForSelector('[data-d]');
T('liste : 2 devis, bouton « Mes devis (2) » côté Factures',(await p.locator('[data-d]').count())===2&&await p.evaluate(()=>{nav('inv');return true})&&(await p.textContent('#dvb')).includes('(2)'));

// 2.1.31 : transformer en facture
await p.evaluate(()=>{const d=db.devis[0];d.statut='accepte';d.valid='2099-01-01';nav('inv','dfiche',d.id)});await p.waitForSelector('#dfa');
const nF=await p.evaluate(()=>db.documents.length);
await p.click('#dfa');await p.waitForSelector('#f_date');
const g=await p.evaluate(()=>({h:document.querySelector('h1').textContent,ech:!!document.querySelector('[data-k=ech]'),val:!!document.querySelector('[data-k=val]'),d:document.querySelector('[data-l=d]').value,q:document.querySelector('[data-l=q]').value,cl:document.querySelector('[data-k=cl]').value,note:document.querySelector('.note').textContent,n:db.documents.length}));
T('transformation : formulaire FACTURE prérempli (client, lignes) avec note, rien créé',g.h!=='Nouveau devis'&&g.ech&&!g.val&&g.d==='Mission conseil'&&g.q==='2'&&g.cl==='c1'&&g.note.includes('Facture préparée depuis le devis')&&g.n===nF);
await p.click('#sv');await p.waitForSelector('#em');await p.click('#em');await p.waitForSelector('.invoice');await p.waitForTimeout(200);
const h=await p.evaluate(()=>{const d=db.devis[0],f=db.documents[db.documents.length-1];return{st:d.statut,fid:d.factureId===f.id,num:d.facNum===f.numero,di:f.devisId===d.id,tot:f.total===d.total,nf:db.documents.length,type:f.type}});
T('émission : facture créée, total identique, devis « facturé » lié',h.type==='facture'&&h.nf===nF+1&&h.st==='facture'&&h.fid&&h.num&&h.di&&h.tot);
T('fiche facture : « Issue du devis D-… »',(await p.textContent('.note')).includes('Issue du devis D-'));
await p.evaluate(()=>nav('inv','dfiche',db.devis[0].id));await p.waitForSelector('#dgf');
T('devis facturé : lien, chip, plus de bouton accepter/transformer',await p.evaluate(()=>!document.querySelector('#dac')&&!document.querySelector('#dfa')&&!!document.querySelector('#dgf')&&document.body.textContent.includes('Facturé')));
await p.evaluate(()=>{const f=db.documents.find(x=>x.id===db.devis[0].factureId);f.statut='annulee';nav('inv','dfiche',db.devis[0].id)});await p.waitForSelector('#dfa');
T('facture annulée : le devis peut être refacturé',true);
T('autre devis en attente : pas de bouton transformer',await p.evaluate(()=>{nav('inv','dfiche',db.devis[1].id);return true})&&!(await p.$('#dfa')));
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
