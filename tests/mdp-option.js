// Tests 2.1.76 : mot de passe facultatif (activer / désactiver). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');T('bouton « Commencer » (sans mot de passe) présent au lancement',true);
await p.click('#nopw');await p.waitForSelector('#rk');T('clé de récupération toujours affichée',(await p.textContent('#rk')).length>20);await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');await p.click('#pwnlater');
T('coffre sans mot de passe : pw nul, clé d\'appareil présente',await p.evaluate(()=>vault.pw===null&&!!vault.dk));
T('l\'export ne contient pas la clé d\'appareil',await p.evaluate(()=>!('dk' in expV())&&expV().pw===null));
await p.evaluate(()=>lock());T('lock() ne verrouille pas sans mot de passe',await p.evaluate(()=>!!db));
await p.evaluate(async()=>{db.entreprise=db.entreprise||{};db.entreprise.nom='TEST-SANS-MDP';await persist()});
await p.reload();await p.waitForSelector('nav');T('réouverture directe sans écran de connexion, données conservées',await p.evaluate(()=>db.entreprise.nom==='TEST-SANS-MDP'));
await p.click('nav [data-tab=more]');await p.click('[data-s=sec]');await p.waitForSelector('#pwon');
await p.fill('#n','court1234');await p.fill('#n2','court1234');await p.click('#pwon');T('activation : mot de passe court refusé',(await p.textContent('#err')).includes('12 caractères'));
await p.fill('#n','Phrase de test 2026 ok');await p.fill('#n2','Phrase de test 2026 ok');await p.click('#pwon');await p.waitForSelector('#pwoff');
T('activation : pw présent, clé d\'appareil retirée',await p.evaluate(()=>!!vault.pw&&!vault.dk));
await p.evaluate(()=>lock());await p.waitForSelector('#upw');T('avec mot de passe : verrouillage normal',true);
await p.fill('#upw','Phrase de test 2026 ok');await p.click('#ugo');await p.waitForSelector('nav');T('déverrouillage OK, données conservées',await p.evaluate(()=>db.entreprise.nom==='TEST-SANS-MDP'));
await p.click('nav [data-tab=more]');await p.click('[data-s=sec]');await p.waitForSelector('#pwoff');
await p.fill('#dpw','mauvais mot de passe');await p.click('#pwoff');await p.waitForSelector('#derr:not([hidden])');T('désactivation : mauvais mot de passe refusé',await p.evaluate(()=>!!vault.pw));
await p.fill('#dpw','Phrase de test 2026 ok');await p.click('#pwoff');await p.waitForSelector('#pwon');T('désactivation acceptée avec le bon mot de passe',await p.evaluate(()=>vault.pw===null&&!!vault.dk));
// restauration d'une sauvegarde sans mot de passe : clé de récupération demandée
const x=await p.evaluate(()=>JSON.stringify(expV()));
const c2=await b.newContext({serviceWorkers:'block'});const q=await c2.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));await q.goto(BASE+'index.html');await q.waitForSelector('#have');
T('une sauvegarde sans mot de passe est acceptée à l\'import',await q.evaluate(v=>okBackup(v),x));
await q.evaluate(async v=>{await kvSet('vault',v);await boot()},x);await q.waitForSelector('#rkin');T('sur un autre appareil : écran de clé de récupération',true);
T('aucune erreur JS',errs.length===0&&e2.length===0);if(errs.length||e2.length)console.log(errs,e2);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
