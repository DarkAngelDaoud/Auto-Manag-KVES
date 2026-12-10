// Tests 2.1.77 : sauvegarde en un geste, cadenas adapté, rappel précoce. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');await p.click('#pwnlater');
T('sans mot de passe : le cadenas mène aux réglages de sécurité',await(async()=>{await p.click('#hl');await p.waitForSelector('#pwon');return true})());
await p.evaluate(()=>{db.lastBackup=new Date(Date.now()-2.5*864e5).toISOString();bkMirror()});await p.evaluate(()=>nav('home'));await p.waitForSelector('#bkgo');T('rappel dès 2 jours sans mot de passe',true);
const dl=p.waitForEvent('download');await p.click('#bkgo');const d=await dl;T('un fichier .kves est téléchargé (sans partage disponible)',d.suggestedFilename().endsWith('.kves'));
const txt=require('fs').readFileSync(await d.path(),'utf8');const v=JSON.parse(txt);T('le fichier est un coffre chiffré valide, sans clé d\'appareil',v.app==='KVES'&&!!v.rk&&!!v.data&&!('dk' in v));
await p.waitForSelector('.note.ok');T('confirmation affichée et rappel disparu',(await p.$('#bkgo'))===null);
T('date de dernière sauvegarde mise à jour',await p.evaluate(()=>Date.now()-new Date(db.lastBackup)<60000));
await p.evaluate(()=>nav('more','sav'));await p.waitForSelector('#exs');T('bouton « Sauvegarder et partager » dans Sauvegarde',true);
// avec mot de passe : le cadenas verrouille
await p.evaluate(async()=>{await enablePw('Phrase de test 2026 ok');nav('home')});await p.waitForSelector('#hl');await p.click('#hl');await p.waitForSelector('#upw');T('avec mot de passe : le cadenas verrouille',true);
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
