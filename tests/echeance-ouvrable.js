// Tests V2.1.51 : report de l'échéance au premier jour ouvrable (CGI art. 163-I). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const N=s=>s.replace(/\s/g,' ');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const D=(y,t)=>p.evaluate(([y,t])=>isoOf(dueDate(y,t)),[y,t]);
const B=(y,t)=>p.evaluate(([y,t])=>isoOf(dueBase(y,t)),[y,t]);
T('T3 2026 : 31 octobre (samedi) reporté au lundi 2 novembre',await D(2026,'T3')==='2026-11-02'&&await B(2026,'T3')==='2026-10-31');
T('T4 2026 : 31 janvier 2027 (dimanche) reporté au lundi 1er février',await D(2026,'T4')==='2027-02-01');
T('T4 2025 : 31 janvier 2026 (samedi) reporté au lundi 2 février',await D(2025,'T4')==='2026-02-02');
T('jours ouvrables inchangés : T1 2026 (jeudi 30 avril), T2 2026 (vendredi 31 juillet)',await D(2026,'T1')==='2026-04-30'&&await D(2026,'T2')==='2026-07-31');
T('mensuel : fin avril 2023 (dimanche) puis 1er mai (fête) : reporté au mardi 2 mai',await D(2023,'M03')==='2023-05-02');
T('mensuel : fin février 2026 (samedi 28) reporté au lundi 2 mars',await D(2026,'M01')==='2026-03-02');
T('fêtes nationales fixes connues',await p.evaluate(()=>FERIES_FIXES.length===9&&FERIES_FIXES.includes('05-01')&&FERIES_FIXES.includes('11-06')));
T('un jour ouvrable ordinaire reste ouvrable, un dimanche non',await p.evaluate(()=>ouvrable(new Date(2026,3,30))&&!ouvrable(new Date(2026,4,3))&&!ouvrable(new Date(2026,4,1))));
T('rappel et pénalités : l\'échéance du T3 2026 est le 2 novembre (aucun retard le 2 novembre)',await p.evaluate(()=>{const d=isoOf(dueDate(2026,'T3'));const r=lateCalc({imp:1000*UE,due:d,paid:'2026-11-02'});return r.pay===0&&lateCalc({imp:1000*UE,due:d,paid:'2026-11-03'}).pay>0}));
T('alerte et prochaine échéance basées sur la date reportée',await p.evaluate(()=>{const n=nextDeadline(new Date(2026,9,15));return n.t==='T3'&&isoOf(n.date)==='2026-11-02'}));
await p.evaluate(()=>nav('more','decl'));await p.waitForSelector('.card');
T('fiche de période : échéance initiale et report indiqués',/Échéance initiale : \d+ \S+ \d{4}\. Reportée au premier jour ouvrable qui suit \(CGI, art\. 163-I\)/.test(N(await p.textContent('body'))));
T('règle « Déclaration » : mention du report, source art. 163-I',await p.evaluate(()=>{const r=REGLES.find(x=>x.id==='dc');return /premier jour ouvrable/.test(r.t)&&/163-I/.test(r.s)}));
for(const f of['langues.js','lang-en.js','lang-ar.js','lang-ary.js']){const s=await (await fetch(BASE+f)).text();T('clé dc.report et 163-I dans '+f,s.includes('dc.report')&&s.includes('163-I'))}
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
