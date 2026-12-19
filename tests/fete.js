// Tests V2.1.96 : thème de fête temporaire (dates, retour au thème habituel, réglage, factures intactes). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const at=s=>p.clock.setFixedTime(new Date(s));const etat=()=>p.evaluate(()=>{viewApp();return{k:document.documentElement.dataset.fete||null,s:!!document.querySelector('.entete.deco'),v:(document.querySelector('.fetev')||{}).textContent||'',ca:document.querySelector('.hero .big').textContent,qe:!!document.querySelector('main>#qe')}});
await at('2026-12-20T10:00:00');await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');await p.evaluate(()=>{const x=document.querySelector('#pwnlater');if(x)x.click()});
await p.evaluate(()=>{db.encaissements.push({id:'e1',date:'2026-06-10',montant:8370000,annule:null,cat:'services'})});
const fin='Bonnes fêtes de fin d\'année';let ca=null;
for(const [d,k,v] of [['2026-12-16T23:59:59',null,''],['2026-12-17T00:00:01','neige',fin],['2026-12-24T23:59:59','neige',fin],['2026-12-25T00:00:01','zellige',fin],['2026-12-31T23:59:59','zellige',fin],['2027-01-01T00:00:01','feux','Bonne année 2027'],['2027-01-10T23:59:59','feux','Bonne année 2027'],['2027-01-11T00:00:01',null,''],['2027-12-25T12:00:00',null,'']]){
 await at(d);const e=await etat();T(d.replace('T',' ')+' : '+(k||'thème habituel'),e.k===k&&e.s===!!k&&e.v===v&&e.qe);
 if(d.startsWith('2026')){ca=ca||e.ca;if(e.ca!==ca)T('montant du plafond inchangé',false)}}
T('montant affiché : 83 700 DH',ca.replace(/\D/g,'')==='83700');
await at('2026-12-20T10:00:00');await p.evaluate(()=>nav('more','aff'));await p.waitForSelector('[data-fe]');
await p.evaluate(()=>document.querySelector('[data-fe="0"]').click());await p.evaluate(()=>nav('home'));let e=await etat();T('réglage « Non » : thème habituel',e.k===null&&!e.s);
await p.evaluate(()=>nav('more','aff'));await p.evaluate(()=>document.querySelector('[data-fe="1"]').click());await p.evaluate(()=>nav('home'));e=await etat();T('réglage « Oui » : décor de retour',e.k==='neige'&&e.s);
T('boutons du haut toujours utilisables (cadenas et aide)',await p.locator('.entete #hl').isVisible()&&await p.locator('.entete .aidebtn').isVisible());
await at('2026-12-25T08:00:00');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));T('appli restée ouverte : le décor suit la date au retour',await p.evaluate(()=>document.documentElement.dataset.fete==='zellige'&&!!document.querySelector('.entete.deco')));
await at('2027-01-11T08:00:00');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));T('appli restée ouverte : retour au thème habituel le 11 janvier',await p.evaluate(()=>!document.documentElement.dataset.fete&&!document.querySelector('.entete.deco')));
const onglets=()=>p.evaluate(()=>['clients','inv','ech','more'].map(x=>{nav(x);const f=document.querySelector('.entete.deco');return f&&document.querySelector('main h1')&&f.querySelector('.brand')&&f.querySelector('.aidebtn')&&getComputedStyle(f).backgroundImage.includes('fete-')&&document.documentElement.scrollWidth<=innerWidth?1:0}).join(''));
T('2.1.99 : onglets sans décor hors des fêtes',await onglets()==='0000');
for(const d of ['2026-12-20','2026-12-26','2027-01-02']){await at(d+'T10:00:00');T('2.1.99 : '+d+' : décor sur les 4 autres onglets',await onglets()==='1111')}
T('2.1.99 : écrans de saisie sans décor',await p.evaluate(()=>{nav('inv','form');return !document.querySelector('.deco')&&!!document.querySelector('.entete')}));
await p.evaluate(()=>nav('clients'));T('2.1.99 : bouton « + Client » utilisable',await p.locator('main #ca').isVisible());await p.evaluate(()=>document.querySelector('main #ca').click());T('2.1.99 : il ouvre bien la saisie',await p.evaluate(()=>!!route.sub));
await at('2027-01-11T08:00:00');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));T('2.1.99 : saisie en cours conservée au changement de date',await p.evaluate(()=>!!route.sub&&!document.documentElement.dataset.fete));
await p.evaluate(()=>nav('more','aff'));T('réglage masqué hors des fêtes',await p.locator('[data-fe]').count()===0);
for(const l of ['fr','en','ar','ary'])for(const w of [320,390,1280])for(const d of ['2026-12-20','2026-12-26','2027-01-02']){await p.setViewportSize({width:w,height:844});await at(d+'T10:00:00');
 const r=await p.evaluate(l=>{setLang(l);nav('home');const q=s=>document.querySelector(s).getBoundingClientRect(),f=q('.entete.deco'),v=q('.fetev'),h=q('.hero'),B=q('.hero .big');return document.documentElement.scrollWidth<=innerWidth&&v.bottom<=f.bottom&&f.bottom<=h.top&&B.left>=0&&B.right<=innerWidth},l);if(!r)T(l+' '+w+' px '+d+' : rien ne déborde',false)}
T('4 langues, 3 largeurs, 3 décors : contrôlés',true);
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
