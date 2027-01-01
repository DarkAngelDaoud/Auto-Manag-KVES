// Tests V2.1.47 : fraîcheur des règles (bandeau d'année). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const N=s=>s.replace(/\s/g,' ');
async function boot(b,fake){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 if(fake)await p.route('**/regles-2027.js',r=>r.fulfill({status:200,contentType:'text/javascript',body:'/* fichier 2027 absent (test) */'}));
 await p.addInitScript(F=>{const R=Date;class D extends R{constructor(...a){a.length?super(...a):super(F)}static now(){return new R(F).getTime()}}window.Date=D},fake?'2027-01-15T10:00:00':'2026-12-15T10:00:00');
 await p.goto(BASE+'index.html');await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');return{p,errs}}
(async()=>{const b=await chromium.launch();
let {p,errs}=await boot(b,false);
const A=await p.evaluate(()=>({an:REGLES_AN,v:REGLES_VERIF,y:yr()}));
T('constantes : année 2026 et date de relecture',A.an===2026&&/^\d{4}-\d\d-\d\d$/.test(A.v));
await p.evaluate(()=>nav('home'));await p.waitForTimeout(300);
T('année couverte : aucun bandeau sur l\'accueil',!/loi de finances/.test(N(await p.textContent('body')))||A.y>A.an);
await p.evaluate(()=>nav('more','regles'));await p.waitForSelector('#ai');
T('écran Règles : date de relecture et année affichées',/Règles relues le 6 déc\. 2026, d'après les textes en vigueur pour l'année 2026/.test(N(await p.textContent('body'))));
T('année couverte : aucun bandeau d\'avertissement',A.y>A.an||!/datent de la loi de finances/.test(await p.textContent('body')));
T('aucune erreur (année courante)',errs.length===0);
const q=await boot(b,true);
T('horloge simulée en 2027',await q.p.evaluate(()=>yr()===2027));
await q.p.evaluate(()=>nav('home'));await q.p.waitForTimeout(300);
T('2027 : bandeau d\'avertissement sur l\'accueil',/datent de la loi de finances 2026. Nous sommes en 2027/.test(N(await q.p.textContent('body'))));
await q.p.evaluate(()=>nav('more','regles'));await q.p.waitForSelector('#ai');
T('2027 : bandeau aussi dans l\'écran Règles',/datent de la loi de finances 2026/.test(N(await q.p.textContent('body'))));
T('aucune donnée stockée par le bandeau',await q.p.evaluate(()=>!JSON.stringify(db).includes('REGLES_')));
T('aucune erreur (2027)',q.errs.length===0);if(q.errs.length)console.log(q.errs);
for(const f of['langues.js','lang-en.js','lang-ar.js']){const s=await (await fetch(BASE+f)).text();T('clés rg.old et rg.fresh dans '+f,s.includes('rg.old')&&s.includes('rg.fresh'))}
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
