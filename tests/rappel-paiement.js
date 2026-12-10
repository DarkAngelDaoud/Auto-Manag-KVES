// Tests V2.1.43 : rappel de paiement précis sur l'accueil. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const N=s=>s.replace(/[  ]/g,' ');
const Z=(x,td)=>p.evaluate(([x,td])=>{const r=todoNote(x,td);return{cls:r.cls,txt:r.txt}},[x,td]);
let r=await Z({k:'pay',annee:2026,t:'T1',due:'2026-04-30'},'2026-04-20');
T('avant l\'échéance : date limite et jours restants, sans rouge',r.cls===''&&/paiement à effectuer avant le 30 avr\. 2026 \(dans 10 j\)/.test(N(r.txt))&&!/Pénalité/.test(r.txt));
r=await Z({k:'pay',annee:2026,t:'T1',due:'2026-04-30'},'2026-04-30');
T('le jour de l\'échéance : dernier jour, sans pénalité',r.cls===''&&/aujourd'hui, dernier jour/.test(r.txt)&&!/Pénalité/.test(r.txt));
r=await Z({k:'late',annee:2026,t:'T1'},'2026-05-10');
T('déclaration en retard : message inchangé en rouge',r.cls==='bad'&&/en retard : à déclarer sans attendre/.test(r.txt));
const imp=await p.evaluate(()=>{db.params.anneeInscription=2025;db.encaissements=db.encaissements||[];return 0});
// paiement en retard : pénalité calculée sur l'impôt de la période (0 ici → pas de montant)
r=await Z({k:'pay',annee:2026,t:'T1',due:'2026-04-30'},'2026-05-10');
T('paiement en retard, impôt nul : retard en jours seulement, rouge',r.cls==='bad'&&/retard de 10 j/.test(r.txt)&&!/Pénalité/.test(r.txt));
// avec un impôt réel : on reproduit le calcul de lateCalc
const c=await p.evaluate(()=>{const y=2026,T='T1';const imp=taxe(encPer(y,T)).total;return{imp,calc:lateCalc({imp:1000*UE,due:'2026-04-30',paid:'2026-06-15'}).pay/UE}});
T('lateCalc de référence : 155 pour 1000 DH, 46 j',c.calc===155);
const r2=await p.evaluate(()=>{const o=taxe;window.taxe=()=>({total:1000*UE});const x=todoNote({k:'pay',annee:2026,t:'T1',due:'2026-04-30'},'2026-06-15');window.taxe=o;return x});
T('paiement en retard avec impôt : retard 46 j, 15,5 % et 155 DH, rouge',r2.cls==='bad'&&/retard de 46 j/.test(N(r2.txt))&&/15,5 %/.test(N(r2.txt))&&/155/.test(N(r2.txt))&&/208-I/.test(r2.txt));
// accueil : déclaration faite non payée
const home=await p.evaluate(()=>{const d=new Date(),y=d.getFullYear();db.declarations.push({id:'rp1',annee:y-1,t:'T1',statut:'declare',dateDecl:(y-1)+'-04-05',cree:nowIso()});nav('home');return y-1});
await p.waitForTimeout(300);
const body=N(await p.textContent('body'));
T('accueil : rappel affiché pour la déclaration faite non payée',/Déclaration T1 \d{4} faite : paiement/.test(body));
T('accueil : aucune ancienne formule « reste à marquer »',!/reste à marquer/.test(body));
await p.evaluate(()=>{const x=db.declarations.find(d=>d.id==='rp1');x.statut='paye';x.datePaie=localIso();nav('home')});
await p.waitForTimeout(300);
T('déclaration payée : plus de rappel de paiement',!/Déclaration T1 \d{4} faite : paiement/.test(N(await p.textContent('body'))));
// langues
const keys=['dc.topay.d','dc.topay.0','dc.paylate','dc.paylate.0'];
for(const f of ['langues.js','lang-en.js','lang-ar.js','lang-ary.js']){const s=await (await fetch(BASE+f)).text();T('clés présentes dans '+f,keys.every(k=>s.includes(k)))}
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs.join('\n'));
console.log(ko?'ECHECS '+ko:'OK '+ok);await b.close();process.exit(ko?1:0)})();
