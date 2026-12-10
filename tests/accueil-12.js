// Tests 2.1.78 : graphique 12 mois et relance depuis l'accueil. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');await p.click('#pwnlater');
T('aucun encaissement : pas de graphique',(await p.$('#c12'))===null);
const iso=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
await p.evaluate(({d1,d2,late})=>{db.encaissements.push({id:'e1',date:d1,montant:100000,annule:null,cat:'services'},{id:'e2',date:d2,montant:300000,annule:null,cat:'services'},{id:'e3',date:d2,montant:999999,annule:'x',cat:'services'});
 db.documents.push({id:'1',type:'facture',numero:'F-1',annee:2026,date:'2026-01-05',clientId:'c1',activiteId:'a',lignes:[],total:50000,statut:'emise',annule:null,echeance:late,ent:{nom:'Ma Société'},cl:{nom:'Client Un',tel:'06 12 34 56 78',mail:''}});nav('home')},{d1:iso(-1),d2:iso(-1),late:iso(-12)});
await p.waitForSelector('#c12');T('graphique : 12 barres',await p.evaluate(()=>document.querySelectorAll('#c12 rect').length===12));
T('total = encaissements non annulés (4 000 DH)',(await p.textContent('#c12')).replace(/\s| /g,'').includes('4000'));
await p.waitForSelector('#rlh');T('facture en retard listée avec 12 jours',(await p.textContent('#rlh')).includes('12'));
await p.click('[data-rl]');await p.waitForSelector('#rlbox:not([hidden])');T('« Relancer » ouvre la fiche avec le message de relance',(await p.inputValue('#rlt')).includes('F-1'));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
