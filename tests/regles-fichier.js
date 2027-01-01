// Tests V2.1.52 : règles de l'année dans un fichier signé regles-AAAA.js. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const N=s=>s.replace(/\s/g,' ');
async function boot(b,fake){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
 await p.addInitScript(F=>{const R=Date;class D extends R{constructor(...a){a.length?super(...a):super(F)}static now(){return new R(F).getTime()}}window.Date=D},fake?'2027-01-15T10:00:00':'2026-12-15T10:00:00');
 await p.goto(BASE+'index.html');await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');return{p,errs}}
(async()=>{const b=await chromium.launch();
// 2026 : fichier présent, valeurs identiques aux réglages
let {p,errs}=await boot(b,false);
await p.waitForFunction(()=>window.REGLES_FICHIERS&&REGLES_FICHIERS[2026],null,{timeout:8000});
T('regles-2026.js chargé : année, date de relecture, valeurs',await p.evaluate(()=>{const f=REGLES_FICHIERS[2026];return f.annee===2026&&f.verifie==='2026-12-06'&&f.params.taux===1&&f.params.plafond===200000&&f.params.tauxCommerce===0.5&&f.params.plafondCommerce===500000}));
T('valeurs identiques : aucune proposition, année notée appliquée sans rien changer',await p.evaluate(()=>reglesPropo()===null&&db.params.reglesAn===yr()&&!db.paramsAn));
await p.evaluate(()=>nav('more','regles'));await p.waitForSelector('#ai');
T('écran Règles : date de relecture issue du fichier, pas de carte de proposition',/Règles relues le 6 déc\. 2026/.test(N(await p.textContent('body')))&&await p.locator('#rgap').count()===0);
T('fichier signé : listé dans la signature et dans le cache hors ligne',await p.evaluate(async()=>{const m=await (await fetch('SIGNATURE-KVES.txt')).text(),s=await (await fetch('sw.js')).text();return /  regles-2026\.js/.test(m)&&s.includes('./regles-2026.js')}));
T('aucune erreur (2026)',errs.length===0);
T('regles-2027.js listé dans la signature et dans le cache hors ligne',await p.evaluate(async()=>{const m=await (await fetch('SIGNATURE-KVES.txt')).text(),s=await (await fetch('sw.js')).text();return /  regles-2027\.js/.test(m)&&s.includes('./regles-2027.js')}));
T('2026 : le fichier 2027 est chargé à l\'avance, sans proposition avant le 1er janvier',await p.waitForFunction(()=>window.REGLES_FICHIERS&&REGLES_FICHIERS[2027],null,{timeout:8000}).then(()=>1,()=>0)&&await p.evaluate(()=>reglesPropo()===null));
// 2027 : vrai fichier regles-2027.js (loi de finances 2027)
const v=await boot(b,true);
await v.p.waitForFunction(()=>window.REGLES_FICHIERS&&REGLES_FICHIERS[2027],null,{timeout:8000});
T('regles-2027.js : taux et plafonds inchangés, seuil 100 000 DH, retenue 20 %',await v.p.evaluate(()=>{const f=REGLES_FICHIERS[2027],q=f.params;return f.annee===2027&&q.taux===1&&q.plafond===200000&&q.tauxCommerce===0.5&&q.plafondCommerce===500000&&q.seuilClient===100000&&q.retenue===20}));
T('2027 : proposition (seuil par client différent), rien d\'appliqué',await v.p.evaluate(()=>!!reglesPropo()&&db.params.seuilClient===80000&&db.params.retenue===30&&db.params.reglesAn!==2027));
await v.p.evaluate(()=>nav('more','regles'));await v.p.waitForSelector('#rgap');
const rv=N(await v.p.textContent('body'));
T('carte : ligne seuil par client 100 000 DH et 20 %, réglages actuels 80 000 DH et 30 %',/Seuil par client : 100[  .]?000 DH, retenue à la source de 20 %/.test(rv)&&/tes réglages actuels : 80[  .]?000 DH, 30 %/.test(rv));
await v.p.click('#rgap');await v.p.waitForTimeout(500);
T('Appliquer : seuil 100 000 DH et retenue 20 %, taux inchangés',await v.p.evaluate(()=>db.params.seuilClient===100000&&db.params.retenue===20&&db.params.taux===1&&db.params.plafond===200000&&db.params.reglesAn===2027&&reglesPropo()===null));
T('aucune erreur (vrai fichier 2027)',v.errs.length===0);if(v.errs.length)console.log(v.errs);
// 2027 : pas de fichier => bandeau
const q=await boot(b,true);
await q.p.waitForFunction(()=>window.REGLES_FICHIERS&&REGLES_FICHIERS[2027],null,{timeout:8000});await q.p.evaluate(()=>{delete REGLES_FICHIERS[2027];nav('home')});
await q.p.waitForTimeout(300);
T('2027 sans fichier : bandeau « règles non à jour »',await q.p.evaluate(()=>!regleFichier(2027)&&/datent de la loi de finances 2026/.test(document.body.textContent.replace(/\s/g,' '))||(nav('home'),/datent de la loi de finances 2026/.test(document.body.textContent.replace(/\s/g,' ')))));
await q.p.evaluate(()=>{db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null});db.encaissements.push({id:'e0',date:'2026-05-10',montant:100000,activiteId:'a1',mode:'virement',cree:nowIso()},{id:'e1',date:'2027-02-10',montant:100000,activiteId:'a1',mode:'virement',cree:nowIso()});
 (window.REGLES_FICHIERS=window.REGLES_FICHIERS||{})[2027]={annee:2027,verifie:'2027-01-10',source:'test',params:{taux:1.5,plafond:250000,tauxCommerce:0.75,plafondCommerce:600000}};nav('home')});
await q.p.waitForTimeout(300);
const home=N(await q.p.textContent('body'));
T('2027 avec fichier : le bandeau disparaît, la proposition apparaît sur l\'accueil',!/datent de la loi de finances/.test(home)&&/taux et plafonds 2027 sont disponibles/.test(home));
await q.p.evaluate(()=>nav('more','regles'));await q.p.waitForSelector('#rgap');
const rg=N(await q.p.textContent('body'));
T('carte de proposition : nouvelles valeurs et réglages actuels',/Règles 2027 disponibles/.test(rg)&&/services 1[.,]5 %/.test(rg)&&/Tes réglages actuels : services 1 %, commerce 0[.,]5 %/.test(rg));
T('rien n\'a changé avant validation',await q.p.evaluate(()=>db.params.taux===1&&db.params.plafond===200000&&!db.paramsAn));
await q.p.click('#rgap');await q.p.waitForTimeout(500);
T('Appliquer : nouvelles valeurs, année notée',await q.p.evaluate(()=>db.params.taux===1.5&&db.params.plafond===250000&&db.params.tauxCommerce===0.75&&db.params.plafondCommerce===600000&&db.params.reglesAn===2027));
T('année passée figée à 1 % (10 DH), année en cours à 1,5 % (15 DH)',await q.p.evaluate(()=>db.paramsAn[2026].taux===1&&taxe(encPer(2026,null)).total/UE===10&&taxe(encPer(2027,null)).total/UE===15));
T('plus de proposition ni de carte',await q.p.evaluate(()=>reglesPropo()===null)&&await q.p.locator('#rgap').count()===0);
T('aucune erreur (2027)',q.errs.length===0);if(q.errs.length)console.log(q.errs);
// Garder mes valeurs
const r=await boot(b,true);await r.p.waitForFunction(()=>window.REGLES_FICHIERS&&REGLES_FICHIERS[2027],null,{timeout:8000});
await r.p.evaluate(()=>{(window.REGLES_FICHIERS=window.REGLES_FICHIERS||{})[2027]={annee:2027,verifie:'2027-01-10',source:'test',params:{taux:2,plafond:250000,tauxCommerce:1,plafondCommerce:600000}};nav('more','regles')});await r.p.waitForSelector('#rgno');
await r.p.click('#rgno');await r.p.waitForTimeout(500);
T('Garder mes valeurs : réglages inchangés, plus de proposition',await r.p.evaluate(()=>db.params.taux===1&&db.params.plafond===200000&&db.params.reglesAn===2027&&reglesPropo()===null));
for(const f of['langues.js','lang-en.js','lang-ar.js']){const s=await (await fetch(BASE+f)).text();T('clés rg.pr.* dans '+f,['rg.pr.t','rg.pr.d','rg.pr.ok','rg.pr.no','rg.pr.n'].every(k=>s.includes(k)))}
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
