// Tests V2.1.98 : fiche d'installation, raccourcis de l'icône et ouverture d'un fichier .kves. Lancés par run.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const m=JSON.parse(fs.readFileSync(path.join(R,'manifest.webmanifest'),'utf8'));
const dim=f=>{const b=fs.readFileSync(path.join(R,f));if(b[0]===0x89)return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);let i=2;while(i<b.length){const c=b[i+1];if(c>=0xC0&&c<=0xC3)return b.readUInt16BE(i+7)+'x'+b.readUInt16BE(i+5);i+=2+b.readUInt16BE(i+2)}return''};
T('identifiant = adresse historique (pas de 2e application installée)',m.id==='/Auto-Manag-KVES/'&&m.start_url==='./'&&m.scope==='./');
T('images du manifeste présentes, tailles exactes',[...m.screenshots,...m.shortcuts.flatMap(s=>s.icons),...m.icons].every(x=>dim(x.src)===x.sizes));
const swTxt=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const swFiles=new Set((swTxt.match(/FILES=\[([^\]]+)\]/)?.[1].match(/'([^']+)'/g)||[]).map(x=>x.slice(1,-1).replace(/^\.\//,'')));
T('icônes et raccourcis du manifeste présents dans sw.js FILES',[...m.icons,...m.shortcuts.flatMap(s=>s.icons)].every(x=>swFiles.has(x.src.replace(/^\.\//,''))));
T('sw.js : cache partiel supprimé en cas d\'échec et fetch filtré par origine',/catch\(err\)\{await caches\.delete\(V\);throw err\}/.test(swTxt)&&/u\.origin!==self\.location\.origin/.test(swTxt));
(async()=>{const b=await chromium.launch();const mk=async(init)=>{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',x=>{if(x.type()==='error')p.errs.push(x.text())});
 await p.addInitScript(()=>{localStorage.setItem('amk.pwn','{"off":1}');const q={c:null,l:[]};Object.defineProperty(window,'launchQueue',{configurable:true,value:{setConsumer(f){q.c=f;q.l.splice(0).forEach(x=>f(x))}}});window.__lance=x=>q.c?q.c(x):q.l.push(x)});return p};
const go=async(p,pw)=>{await p.waitForSelector('#nopw');if(pw){await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw',pw);await p.fill('#pw2',pw);await p.click('#go')}else await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav')};
const ou=p=>p.evaluate(()=>route.tab+':'+(route.sub||''));
const p=await mk();await p.goto(BASE+m.shortcuts[0].url.slice(2));await p.waitForSelector('#nopw');T('première ouverture par un raccourci : écran de bienvenue normal',true);await go(p);T('après la création du coffre : accueil',await ou(p)==='home:');
for(const [i,e] of [[0,'more:encform'],[1,'inv:form'],[2,'ech:']]){await p.goto(BASE+m.shortcuts[i].url.slice(2));await p.waitForSelector('nav');T('raccourci « '+m.shortcuts[i].short_name+' » : bon écran, adresse nettoyée',await ou(p)===e&&!(await p.evaluate(()=>location.search)))}
await p.reload();await p.waitForSelector('nav');T('recharger ne rejoue pas le raccourci',await ou(p)==='home:');
await p.goto(BASE+'?raccourci=constructor');await p.waitForSelector('nav');T('raccourci inconnu ignoré',await ou(p)==='home:');
await p.evaluate(()=>window.__lance({targetURL:location.href+'?raccourci=echeances',files:[]}));T('application déjà ouverte : le raccourci change d\'écran',await ou(p)==='ech:');
await p.evaluate(()=>{nav('inv','form');window.__lance({targetURL:location.href+'?raccourci=echeances',files:[]})});T('saisie en cours : jamais remplacée',await ou(p)==='inv:form');
const kves=await p.evaluate(async()=>{db.clients.push({id:'c9',nom:'Client Sauvé',cree:nowIso()});await persist();return expS(await kvGet('vault'))});
const lance=(q,x)=>q.evaluate(x=>window.__lance({files:[{getFile:async()=>new File([x],'s.kves')}]}),x);
await p.evaluate(()=>nav('home'));await lance(p,kves);await p.waitForSelector('#imptxt');T('fichier .kves : écran Sauvegarde, texte chargé, rien restauré',await ou(p)==='more:sav'&&await p.inputValue('#imptxt')===kves&&await p.evaluate(()=>db.clients.length===1));
await p.evaluate(()=>nav('home'));await lance(p,'{"app":"autre"}');await p.waitForTimeout(150);T('fichier invalide : refusé',await ou(p)==='more:sav'&&await p.inputValue('#imptxt')==='');
T('aucune erreur JS/CSP',p.errs.length===0);if(p.errs.length)console.log(p.errs);
// avec mot de passe : rien avant le déverrouillage
const v=await mk();await v.goto(BASE);await go(v,'Phrase-test-2026!');await v.goto(BASE+'?raccourci=facture');await v.waitForSelector('#upw');T('mot de passe : le raccourci attend le déverrouillage',await v.locator('nav').count()===0);
await v.fill('#upw','Phrase-test-2026!');await v.click('#ugo');await v.waitForSelector('nav');T('après déverrouillage : facture ouverte',await ou(v)==='inv:form');
await v.goto(BASE);await v.waitForSelector('#upw');await lance(v,kves);await v.fill('#upw','Phrase-test-2026!');await v.click('#ugo');await v.waitForSelector('#imptxt');T('fichier .kves reçu verrouillé : chargé après déverrouillage',await v.inputValue('#imptxt')===kves);
// nouvel appareil
const n=await mk();await n.goto(BASE);await n.waitForSelector('#nopw');await lance(n,kves);await n.waitForSelector('#imptxt');T('nouvel appareil : écran « Restaurer une sauvegarde » rempli',await n.inputValue('#imptxt')===kves);
T('aucune erreur JS/CSP (verrouillé, nouveau)',v.errs.length+n.errs.length===0);if(v.errs.length+n.errs.length)console.log(v.errs,n.errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
