// Tests V2.1.53 : vérification d'une mise à jour sur connexion lente. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const R=await p.evaluate(async()=>{
 const txt=await (await fetch('SIGNATURE-KVES.txt')).text(),L=[...txt.matchAll(/^[0-9a-f]{64}  (.+)$/gm)].map(m=>m[1]),name='amk-vtest',c=await caches.open(name);
 for(const f of [...L.filter(f=>f!=='banniere.jpg'),'kves-automanag-cle-publique.txt','SIGNATURE-KVES.txt','SIGNATURE-KVES.sig'])await c.put('./'+f,await fetch(f));
 const t0=Date.now();const prom=updVerify(APP_VERSION,name);
 await new Promise(r=>setTimeout(r,2500));
 const encore=await Promise.race([prom.then(()=>'fini'),new Promise(r=>setTimeout(()=>r('attend'),50))]);
 await c.put('./banniere.jpg',await fetch('banniere.jpg'));
 const res=await prom;return{n:L.length,encore,res,ms:Date.now()-t0,gone:!(await caches.has(name))}});
T('liste signée complète lue ('+R.n+' fichiers)',R.n>=30);
T('cache incomplet (une image manque) : la vérification attend au lieu de refuser',R.encore==='attend');
T('dès que le dernier fichier arrive : mise à jour acceptée',R.res===true&&R.ms>2400&&R.ms<40000);
const S=await p.evaluate(async()=>(await (await fetch('sw.js')).text()));
T('sw.js : la signature est écrite en dernier',/LAST=\['\.\/SIGNATURE-KVES\.txt','\.\/SIGNATURE-KVES\.sig'\]/.test(S)&&/for\(const f of LAST\)await put\(f\)/.test(S));
const bad=await p.evaluate(async()=>{const name='amk-vbad',c=await caches.open(name),txt=await (await fetch('SIGNATURE-KVES.txt')).text();await c.put('./SIGNATURE-KVES.txt',new Response(txt));await c.put('./SIGNATURE-KVES.sig',new Response('AAAA'));
 return await updVerify(APP_VERSION,name)});
T('signature invalide : toujours refusée (sécurité inchangée)',bad===false);
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
