// Tests V2.1.98 : fiche d'installation, raccourcis de l'icône et ouverture d'un fichier .kves. Lancés par run.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const m=JSON.parse(fs.readFileSync(path.join(R,'manifest.webmanifest'),'utf8'));
const dim=f=>{const b=fs.readFileSync(path.join(R,f));if(b[0]===0x89)return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);let i=2;while(i<b.length){const c=b[i+1];if(c>=0xC0&&c<=0xC3)return b.readUInt16BE(i+7)+'x'+b.readUInt16BE(i+5);i+=2+b.readUInt16BE(i+2)}return''};
T('identifiant = adresse historique (pas de 2e application installée)',m.id==='/Auto-Manag-KVES/'&&m.start_url==='./'&&m.scope==='./');
T('images du manifeste présentes, tailles exactes',[...m.screenshots,...m.shortcuts.flatMap(s=>s.icons),...m.icons].every(x=>dim(x.src)===x.sizes));
const swTxt=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const swFiles=new Set((swTxt.match(/FILES=\[([^\]]+)\]/)?.[1].match(/'([^']+)'/g)||[]).map(x=>x.slice(1,-1).replace(/^\.\//,'')));
T('icônes et raccourcis du manifeste présents dans sw.js FILES',[...m.icons,...m.shortcuts.flatMap(s=>s.icons)].every(x=>swFiles.has(x.src.replace(/^\.\//,''))));
T('sw.js : Promise.allSettled, cache partiel supprimé en cas d\'échec et fetch filtré par origine',/Promise\.allSettled\(/.test(swTxt)&&/catch\(err\)\{await caches\.delete\(V\);throw err\}/.test(swTxt)&&/u\.origin!==self\.location\.origin/.test(swTxt));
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
// test comportemental réel du service worker : requête lente + requête en échec, puis installation propre + lecture hors ligne
const http=require('http'),MIME={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.txt':'text/plain;charset=utf-8'};
const swVer=(swTxt.match(/const V='([^']+)'/)||[])[1]||'';
let swMode='fail-slow',slowStarted=0,slowSent=0;
const swSrv=http.createServer((q,s)=>{
 const u=decodeURIComponent(q.url.split('?')[0]);
 if(swMode==='fail-slow'&&u==='/docs/raccourci-facture.png'){s.writeHead(500);return s.end('boom')}
 const send=()=>{let f=path.join(R,path.normalize(u.endsWith('/')?u+'index.html':u));if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(s)};
 if(swMode==='fail-slow'&&u==='/docs/raccourci-encaissement.png'){slowStarted=Date.now();setTimeout(()=>{slowSent=Date.now();send()},900);return}
 send();
});
await new Promise(res=>swSrv.listen(0,'127.0.0.1',res));
const swUrl='http://127.0.0.1:'+swSrv.address().port+'/';
const cFail=await b.newContext({serviceWorkers:'allow'}),pFail=await cFail.newPage();
await pFail.goto(swUrl+'index.html');
const failRes=await pFail.evaluate(async()=>{
 const reg=await navigator.serviceWorker.register('sw.js');
 const w=reg.installing||reg.waiting||reg.active;
 if(!w)return{state:'none',rejectedAt:0};
 const st=await new Promise(res=>{
  const check=()=>{if(w.state==='redundant'||w.state==='activated')res({state:w.state,rejectedAt:Date.now()})};
  w.addEventListener('statechange',check);check();
  setTimeout(()=>res({state:'timeout:'+w.state,rejectedAt:Date.now()}),8000);
 });
 return st;
});
await pFail.waitForTimeout(400);
const failCaches=await pFail.evaluate(()=>caches.keys());
T('sw install : requête en échec rejette sans activer le SW',failRes.state==='redundant');
T('sw install : attend la fin de la requête lente avant de nettoyer',slowStarted>0&&slowSent>0&&failRes.rejectedAt>=slowSent-50);
T('sw install : aucun cache partiel laissé ou recréé après la requête lente',!failCaches.includes(swVer));
await cFail.close();
swMode='ok';
const cOk=await b.newContext({serviceWorkers:'allow'}),pOk=await cOk.newPage();
await pOk.goto(swUrl+'index.html');
await pOk.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
await pOk.waitForTimeout(600);
const okInfo=await pOk.evaluate(async v=>{
 const c=await caches.open(v),ks=(await c.keys()).map(r=>new URL(r.url).pathname);
 return{count:ks.length,racc:['/docs/raccourci-encaissement.png','/docs/raccourci-facture.png','/docs/raccourci-echeances.png'].every(x=>ks.includes(x)),ver:ks.includes('/version.json')};
},swVer);
await cOk.setOffline(true);
const offOk=await pOk.evaluate(async()=>{
 const out=[];for(const f of ['docs/raccourci-encaissement.png','docs/raccourci-facture.png','docs/raccourci-echeances.png']){try{out.push((await fetch(f)).status)}catch{out.push(0)}}return out;
});
T('sw install propre : 3 icônes raccourcis en cache (version.json hors cache)',okInfo.racc&&!okInfo.ver&&okInfo.count>=55);
T('sw hors ligne : 3 icônes raccourcis servies HTTP 200',offOk.every(x=>x===200));
await cOk.close();swSrv.close();
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
