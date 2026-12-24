// Tests V2.1.105 (KVES) : trois langues ; un appareil réglé sur la darija passe en arabe sans perdre ses données
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'..'),BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:320,height:700},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
T('fichiers darija absents',!['lang-ary.js','aide-ary.js','README.darija.md'].some(f=>fs.existsSync(path.join(R,f))));
T('plus aucun chargement ni cache des fichiers darija',!['index.html','sw.js'].some(f=>/-ary\.js/.test(fs.readFileSync(path.join(R,f),'utf8'))));
await p.goto(BASE+'index.html');await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw',PW);await p.fill('#pw2',PW);await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
T('sélecteur : trois langues, sans débordement (320 px)',await p.evaluate(()=>{nav('more','aff');return [...document.querySelectorAll('.langbar button')].map(x=>x.dataset.lang).join()==='fr,en,ar'&&document.documentElement.scrollWidth<=document.documentElement.clientWidth}));
T('choix « ary » refusé',await p.evaluate(()=>{setLang('ary');return LANG==='fr'}));
await p.evaluate(async()=>{db.clients.push({id:'c1',nom:'Client témoin'});db.encaissements.push({id:'e1',date:'2026-12-01',montant:12345,clientId:'c1',mode:'esp'});await persist()});
await p.evaluate(()=>localStorage.setItem('amk.lang','ary'));await p.reload();await p.waitForTimeout(500);
T('ancien réglage darija : écran en arabe, de droite à gauche',await p.evaluate(()=>LANG==='ar'&&document.documentElement.lang==='ar'&&document.documentElement.dir==='rtl'));
T('réglage enregistré en arabe',await p.evaluate(()=>localStorage.getItem('amk.lang')==='ar'));
await p.fill('#upw',PW);await p.click('#ugo');await p.waitForSelector('nav');
T('coffre ouvert avec le même mot de passe : client et encaissement intacts',await p.evaluate(()=>db.clients.some(c=>c.id==='c1'&&c.nom==='Client témoin')&&db.encaissements.some(e=>e.id==='e1'&&e.montant===12345)));
await p.reload();await p.waitForTimeout(300);T('arabe conservé après un second rechargement',await p.evaluate(()=>LANG==='ar'&&document.documentElement.dir==='rtl'));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
