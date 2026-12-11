// Tests V2.1.57 : guide de démarrage intégré au mode d'emploi (lecture seule). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
await p.evaluate("window.__norm=()=>{const d=JSON.parse(JSON.stringify(db));if(d.params)delete d.params.reglesAn;delete d._mo;delete d._del;return JSON.stringify(d,(k,v)=>k==='_m'?undefined:v)}");const snap=await p.evaluate(()=>window.__norm());
T('accueil : lien vers le guide dans « Premiers pas »',await p.isVisible('#gdl'));
await p.click('#gdl');await p.waitForSelector('#aidov');
T('le lien ouvre le mode d\'emploi sur « Premiers pas » avec 5 rubriques',await p.evaluate(()=>{const d=document.querySelector('#aidl details');return d.open&&d.querySelector('summary').textContent.includes('Guide')&&d.querySelectorAll('dt').length===5}));
T('texte : installation, Sauvegarde et Vérifier une sauvegarde cités',await p.evaluate(()=>{const x=document.querySelector('#aidl details').textContent;return x.includes('écran d\'accueil')&&x.includes('Exporter une sauvegarde chiffrée')&&x.includes('Vérifier une sauvegarde')&&x.includes('Restaurer une sauvegarde')}));
await p.keyboard.press('Escape');await p.click('[data-tab=more]');await p.waitForSelector('[data-s=aide]');
T('Plus : plus d\'entrée « Guide de démarrage », « Mode d\'emploi » présent',await p.locator('[data-s=guide]').count()===0&&(await p.textContent('[data-s=aide]')).includes('Mode d\'emploi'));
T('lecture seule : les données sont inchangées',await p.evaluate(s=>window.__norm()===s,snap));
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
