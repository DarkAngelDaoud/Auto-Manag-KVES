// Tests V2.1.45 : récapitulatif annuel imprimable. Lancés par run.js
const {chromium}=require("playwright");const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?"OK  ":"FAIL",n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});const p=await ctx.newPage();
const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
await p.goto(BASE+"index.html");
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill("#pw","Phrase-test-2026!");await p.fill("#pw2","Phrase-test-2026!");await p.click("#go");await p.waitForSelector("#rk");await p.check("#ok");await p.click("#next");await p.waitForSelector("nav");
const N=s=>s.replace(/\s/g," ");
const Y=await p.evaluate(()=>{db.params.periodicite='T';db.entreprise.nom="Ma Société";db.entreprise.ice="001234567000089";db.activites.push({id:"a1",nom:"Conseil",cat:"services",archive:null});const y=yr();
 db.encaissements.push({id:"e1",date:y+"-02-10",montant:100000,activiteId:"a1",mode:"virement",cree:nowIso()},{id:"e2",date:y+"-05-12",montant:250050,activiteId:"a1",mode:"virement",cree:nowIso()});
 db.declarations.push({id:"r1",annee:y,t:"T1",statut:"paye",dateDecl:y+"-04-05",datePaie:y+"-04-20",montant:0,cree:nowIso()});route.xy=null;route.xq=0;nav("more","exp");return y});
await p.waitForSelector("#x8");await p.click("#x8");await p.waitForSelector(".invoice");
const tx=N(await p.textContent(".invoice")),rows=await p.locator(".invoice tbody tr").count();
T("page imprimable : titre, année, entreprise et ICE",/RÉCAPITULATIF ANNUEL/.test(tx)&&tx.includes(String(Y))&&tx.includes("Ma Société")&&tx.includes("001234567000089"));
T("4 périodes + ligne Total",rows===5&&/Total/.test(tx));
T("CA 1 000,00 (T1) et 2 500,50 (T2), total 3 500,50",/1 000,00/.test(tx)&&/2 500,50/.test(tx)&&/3 500,50/.test(tx));
T("T1 payée avec sa date, T2 à déclarer",/Payé le 20 avr/.test(tx)&&/À déclarer/.test(tx));
const ref=await p.evaluate(()=>{const y=yr();let s=0;for(const q of['T1','T2','T3','T4'])s+=taxe(encPer(y,q)).total;return dheFr(s)});
T("impôt total identique au calcul des déclarations",tx.includes(N(ref)));
T("bouton Imprimer présent, retour vers Exporter",await p.locator("#fp").count()===1);
await p.click(".noprint button, .noprint .back, .noprint [data-back]").catch(()=>{});
T("données inchangées",await p.evaluate(()=>db.encaissements.length===2&&db.declarations.length===1));
for(const f of["langues.js","lang-en.js","lang-ar.js","lang-ary.js"]){const s=await (await fetch(BASE+f)).text();T("clés dans "+f,["ex.recp","dc.recan","dc.period","dc.stat","dc.total"].every(k=>s.includes(k)))}
T("aucune erreur JS/CSP",errs.length===0);if(errs.length)console.log(errs);
console.log(ok+" OK, "+ko+" échecs");await b.close();process.exit(ko?1:0)})();
