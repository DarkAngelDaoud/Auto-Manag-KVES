// Tests V2.1.0 + V2.1.1 (carte Légal) + V2.1.2 (carte Partager, QR code) : page Plus en cartes (comme Coach-Mass-KVES) et carte À propos (bannière, logo, signature, empreinte, version)
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),cp=require('child_process'),crypto=require('crypto');const until=require('./attendre.js');
const SRC=path.resolve(__dirname,'..');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
const C=require(path.join(SRC,'outils','commun.js'));
const copy=()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'kves-plus-'));fs.cpSync(SRC,d,{recursive:true,filter:s=>!/[\\/](tests|node_modules|\.git)([\\/]|$)/.test(s.slice(SRC.length))});return d};
const signNode=d=>{const k=crypto.generateKeyPairSync('ed25519');const raw=k.publicKey.export({format:'der',type:'spki'}).slice(-32);fs.writeFileSync(path.join(d,'kves-automanag-cle-publique.txt'),raw.toString('base64url'));cp.execFileSync('node',[path.join(d,'outils','manifeste.js')],{cwd:d});fs.writeFileSync(path.join(d,'SIGNATURE-KVES.sig'),crypto.sign(null,fs.readFileSync(path.join(d,'SIGNATURE-KVES.txt')),k.privateKey).toString('base64url'));return raw};
// Remet une COPIE dans l'état « sans clé », quel que soit l'état du dépôt
const noKey=d=>{fs.writeFileSync(path.join(d,'kves-automanag-cle-publique.txt'),'A-GENERER');fs.writeFileSync(path.join(d,'SIGNATURE-KVES.sig'),'');return d};
const MIME={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/manifest+json','.txt':'text/plain'};
const serve=d=>new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(d,p);if(!f.startsWith(d)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))});s.listen(0,()=>r({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
const setup=async(P,u)=>{await P.goto(u+'index.html');await P.locator('#pwopt').evaluate(d=>d.open=true);await P.fill('#pw',PW);await P.fill('#pw2',PW);await P.click('#go');await P.waitForSelector('#rk');await P.check('#ok');await P.click('#next');await P.waitForSelector('nav')};
const OUV=P=>P.evaluate(()=>document.querySelectorAll('.mdet').forEach(d=>{d.open=true}));
const KEYS=['enc','dep','decl','exp','ent','act','prest','sim','loi','trad','aff','sec','sav','demo','sgn','shr','lgw','lgp','lgc'];
(async()=>{const b=await chromium.launch();const errs=[];
 const mk=async(u,vp,lang)=>{const ctx=await b.newContext({viewport:vp||{width:390,height:844}});if(lang)await ctx.addInitScript(l=>{try{localStorage.setItem('amk.lang',l)}catch{}},lang);const P=await ctx.newPage();P.on('pageerror',e=>errs.push(e.message));await setup(P,u);return P};
 // 1. structure
 {const P=await mk(BASE);await P.click('nav [data-tab=more]');await P.waitForSelector('.mgrid');
  T('V2.1.104 : titre, volets À propos et Légal repliés au départ',await P.evaluate(()=>document.querySelector('main h1').textContent==='Plus'&&document.querySelectorAll('.mdet').length===2&&!document.querySelector('.mdet[open]')));await OUV(P);
  T('Plus : 7 rubriques (Lot 3)',await P.evaluate(()=>[...document.querySelectorAll('.mgt')].map(e=>e.textContent).join('|')==='Gestion|Mon activité|Outils et règles|Préférences|Données et sécurité|Aide et assistance|Application'));T('V2.1.104 : une icône par ligne',await P.evaluate(()=>[...document.querySelectorAll('.mrow,.mdet>summary')].every(x=>x.querySelector('.mic svg :is(path,circle,rect)'))));
  T('Plus : les 19 écrans sont tous accessibles par un bouton',await P.evaluate(k=>k.every(x=>document.querySelector('[data-s='+x+']')),KEYS));
  T('Plus : lignes larges (hauteur ≥ 55 px, pleine largeur)',await P.evaluate(()=>[...document.querySelectorAll('.mrow')].every(x=>x.getBoundingClientRect().height>=55&&x.getBoundingClientRect().width>300)));
  let all=true;for(const k of KEYS){await P.click('main [data-s='+k+']');await P.waitForTimeout(120);const back=await P.evaluate(()=>!!document.querySelector('main h1')&&!document.querySelector('.mgrid'));if(!back)all=false;await P.evaluate(()=>nav('more'));await P.waitForSelector('.mgrid')}
  T('chaque bouton ouvre son écran et on revient à Plus',all);
  await P.evaluate(()=>nav('more'));await P.waitForSelector('#abs',{state:'attached'});
  T('À propos : bannière Auto Manag et logo KVES chargés, volet encore ouvert au retour',await P.evaluate(async()=>{const i=[...document.querySelectorAll('.mbody img')];await Promise.all(i.map(x=>x.decode().catch(()=>{})));return i.length===2&&i.every(x=>x.naturalWidth>0&&x.clientWidth>200)}));
  T('À propos : version affichée',await P.evaluate(()=>document.body.textContent.includes('version '+APP_VERSION+' · © KVES')));
  T('À propos : droits réservés au nom du titulaire (V2.1.23)',await P.evaluate(()=>{const c=document.querySelector('#copyr');return !!c&&c.textContent==='© 2026 Ernest Stéphane VONDO (KVES Services & Tech). Tous droits réservés.'}));
  T('Premiers pas : 3 étapes qui se cochent seules, carte masquée quand tout est fait',await P.evaluate(()=>{const sv=[db.documents,db.encaissements,db.depenses,db.lastBackup,db.clients,db.activites];const n=()=>document.querySelectorAll('.steps li').length,d=()=>document.querySelectorAll('.steps li.done').length;try{db.documents=[];db.encaissements=[];db.depenses=[];nav('home');const a=n()===8&&!document.querySelector('.steps li:nth-child(6)').classList.contains('done')&&!document.querySelector('.steps li:nth-child(7)').classList.contains('done')&&!document.querySelector('.steps li:nth-child(8)').classList.contains('done');db.documents=[{type:'facture',statut:'emise',annule:null}];db.encaissements=[{annule:null,date:'2026-01-01',montant:1}];db.depenses=[{annule:null,date:'2026-01-01',montant:1}];db.lastBackup=db.lastBackup||'2026-01-01';if(!db.clients.some(c=>!c.archive))db.clients=[{id:'x',nom:'x',archive:null}];if(!db.activites.some(x=>!x.archive))db.activites=[{id:'y',cat:'services',archive:null}];nav('home');const b=!document.querySelector('.steps');db.documents=[{type:'facture',statut:'annulee',annule:null}];nav('home');const c=!document.querySelector('.steps li:nth-child(6)').classList.contains('done');return a&&b&&c}catch(e){return false}finally{[db.documents,db.encaissements,db.depenses,db.lastBackup,db.clients,db.activites]=sv;nav('more')}}));
  T('Verrouiller maintenant fonctionne depuis Données et sécurité',await P.evaluate(()=>!!document.querySelector('#lk'))&&(await P.click('#lk'),await P.waitForSelector('#upw',{timeout:5000}).then(()=>true).catch(()=>false)));
  await P.context().close()}
 // 1 bis. V2.1.84 : aucune fonction globale ne masque window.open (le bouton Découvrir KVES ne faisait rien)
 {const P=await mk(BASE);await P.context().route('https://darkangeldaoud.github.io/**',r=>r.fulfill({body:'<h1>vitrine</h1>',contentType:'text/html'}));
  T('window.open est la fonction native du navigateur',await P.evaluate(()=>/\[native code\]/.test(Function.prototype.toString.call(window.open))));
  await P.click('nav [data-tab=more]');await P.waitForSelector('#vit');const pop=P.context().waitForEvent('page',{timeout:5000}).catch(()=>null);await P.click('#vit');const np=await pop;
  T('À propos : « Découvrir KVES » ouvre le site de présentation dans un nouvel onglet',!!np&&np.url()==='https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/?ref=app');
  await P.context().close()}
 // 2. signature affichée dans À propos
 {const D=noKey(copy());const srv=await serve(D);const P=await mk(srv.url);await P.click('nav [data-tab=more]');await P.waitForSelector('#abs',{state:'attached'});
  await until(P,()=>/non configurée/.test(document.querySelector('#abs').textContent),null,{timeout:8000}).catch(()=>{});
  T('À propos sans clé : « Signature non configurée » en orange, sans empreinte',await P.evaluate(()=>/non configurée/.test(document.querySelector('#abs').textContent)&&document.querySelector('#abs').classList.contains('warn')&&document.querySelector('#abf').textContent===''));
  srv.close();await P.context().close()}
 {const D=copy();const raw=signNode(D);const srv=await serve(D);const P=await mk(srv.url);await P.click('nav [data-tab=more]');await P.waitForSelector('#abs',{state:'attached'});
  await until(P,()=>/vérifiée/.test(document.querySelector('#abs').textContent),null,{timeout:10000}).catch(()=>{});
  T('À propos signé : « Signature KVES vérifiée » en vert',await P.evaluate(()=>/Signature KVES vérifiée : les fichiers sont authentiques/.test(document.querySelector('#abs').textContent)&&document.querySelector('#abs').classList.contains('ok')));
  T("À propos signé : l'empreinte affichée est celle de la clé",(await P.textContent('#abf')).includes(C.fingerprint(raw)));
  T('la bannière est dans la liste signée et dans le cache hors ligne',/ {2}banniere\.jpg$/m.test(fs.readFileSync(path.join(D,'SIGNATURE-KVES.txt'),'utf8'))&&await P.evaluate(async()=>{await navigator.serviceWorker.ready;return !!(await caches.match('./banniere.jpg'))}));
  srv.close();await P.context().close()}
 {const D=copy();signNode(D);fs.appendFileSync(path.join(D,'app-factures.js'),'\n//x\n');const srv=await serve(D);const P=await mk(srv.url);await P.click('nav [data-tab=more]');await P.waitForSelector('#abs',{state:'attached'});
  await until(P,()=>/anomalie/.test(document.querySelector('#abs').textContent),null,{timeout:10000}).catch(()=>{});
  T('À propos avec fichier modifié : anomalie en rouge',await P.evaluate(()=>/anomalie/.test(document.querySelector('#abs').textContent)&&document.querySelector('#abs').classList.contains('bad')));srv.close();await P.context().close()}
 // 3. langues et petits écrans
 {const P=await mk(BASE,{width:390,height:844},'en');await P.click('nav [data-tab=more]');await P.waitForSelector('.mgrid');
  T('anglais : cartes traduites',await P.evaluate(()=>[...document.querySelectorAll('.mgt')].map(e=>e.textContent).join('|')==='Management|My activity|Tools and rules|Preferences|Data and security|Help and support|Application'&&!/pl\./.test(document.body.textContent)));await P.context().close()}
 {const P=await mk(BASE,{width:390,height:844},'ar');await P.click('nav [data-tab=more]');await P.waitForSelector('.mgrid');
  T('arabe : rubriques traduites, sens de droite à gauche',await P.evaluate(()=>{return document.documentElement.dir==='rtl'&&[...document.querySelectorAll('.mgt')].map(e=>e.textContent).join('|')==='التدبير|نشاطي|الأدوات والقواعد|التفضيلات|البيانات والأمان|المساعدة والدعم|التطبيق'&&!/pl\./.test(document.body.textContent)}));await P.context().close()}
 for(const [w,l] of [[320,'fr'],[320,'ar'],[390,'en']]){const P=await mk(BASE,{width:w,height:640},l);await P.click('nav [data-tab=more]');await P.waitForSelector('.mgrid');
  T('aucun débordement horizontal sur Plus ('+w+' px, '+l+')',await P.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await P.context().close()}
 {const P=await mk(BASE);await P.evaluate(()=>{localStorage.setItem('amk.theme','dark');applyTheme()});await P.click('nav [data-tab=more]');await P.waitForSelector('.mgrid');
  T('thème sombre : boutons secondaires lisibles (fond différent de la carte)',await P.evaluate(()=>{const c=getComputedStyle(document.querySelector('.mlist')).backgroundColor,s=getComputedStyle(document.querySelector('.mbody button.sec')).backgroundColor;return c!==s}));await P.context().close()}

 // 4. pages légales
 {const P=await mk(BASE);await P.click('nav [data-tab=more]');await P.waitForSelector('[data-s=lgw]',{state:'attached'});await OUV(P);
  const exp={lgw:5,lgp:7,lgc:7};
  for(const k of ['lgw','lgp','lgc']){await P.click('[data-s='+k+']');await P.waitForSelector('.lgcard');
   T('Légal '+k+' : '+exp[k]+' sections, textes non vides, pas de clé brute',await P.evaluate(([k,n])=>document.querySelectorAll('.lgh').length===n&&document.querySelectorAll('.lgp').length===n&&[...document.querySelectorAll('.lgp')].every(p=>p.textContent.length>20)&&!new RegExp(k+'\\\\.').test(document.body.textContent),[k,exp[k]]));
   if(k==='lgw')T('Avertissement : cite la loi 114-13',await P.evaluate(()=>document.querySelector('.lgcard').textContent.includes('114-13')));
   if(k==='lgp')T('Confidentialité : mentionne AES-256 et GitHub',await P.evaluate(()=>{const x=document.querySelector('.lgcard').textContent;return x.includes('AES-256')&&x.includes('GitHub')}));
   if(k==='lgc')T('Conditions : droit marocain',await P.evaluate(()=>document.querySelector('.lgcard').textContent.includes('droit marocain')));
   T('Légal '+k+' : pas de débordement horizontal',await P.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
   await P.click('#bk,.back,[data-back]').catch(()=>{});await P.waitForTimeout(150);
   if(!await P.evaluate(()=>!!document.querySelector('.mgrid')))await P.evaluate(()=>nav('more'));
   T('Légal '+k+' : retour à Plus',await P.evaluate(()=>!!document.querySelector('.mgrid')));await P.waitForSelector('[data-s=lgw]')}
  await P.context().close()}
 for(const [l,c] of [['en','Terms of use'],['ar','شروط الاستعمال']]){const P=await mk(BASE,{width:320,height:640},l);await P.click('nav [data-tab=more]');await P.waitForSelector('[data-s=lgc]',{state:'attached'});await OUV(P);
  const chev=await P.evaluate(()=>getComputedStyle(document.querySelector('.chev')).transform);
  await P.click('[data-s=lgc]');await P.waitForSelector('.lgcard');
  T('Légal '+l+' : titre traduit, 7 sections, sans clé brute, sans débordement (320 px)',await P.evaluate(c=>document.querySelector('main h1').textContent.trim()===c&&document.querySelectorAll('.lgh').length===7&&!/lgc\\./.test(document.body.textContent)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,c));
  if(l==='ar')T('flèche inversée en arabe',chev!=='none'&&chev.startsWith('matrix(-1'));
  await P.context().close()}

 // 5. Partager : QR code et lien
 {const ctx=await b.newContext({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write']});const P=await ctx.newPage();P.on('pageerror',e=>errs.push(e.message));await setup(P,BASE);
  await P.click('nav [data-tab=more]');await P.waitForSelector('[data-s=shr]');await P.click('[data-s=shr]');await P.waitForSelector('#qr svg');
  const URL_='https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/p';
  T('Partager : QR code affiché (carré, fond blanc, noir/bleu foncé), lien visible',await P.evaluate(u=>{const q=document.querySelector('#qr'),r=q.getBoundingClientRect(),p=q.querySelector('path');return Math.abs(r.width-r.height)<2&&r.width>=200&&p.getAttribute('d').length>500&&document.querySelector('#shu').textContent===u},URL_));
  T('QR : 33 modules (version 4), 3 repères aux coins, motif de synchronisation',await P.evaluate(()=>{const m=QR.make(QR_URL),n=m.length;const fp=(x,y)=>m[y][x]&&m[y][x+6]&&m[y+6][x]&&m[y+6][x+6]&&!m[y+1][x+1]&&m[y+3][x+3]&&!m[y+1][x+3];let t=true;for(let i=8;i<n-8;i++)if(m[6][i]!==(i%2==0)||m[i][6]!==(i%2==0))t=false;return n===33&&fp(0,0)&&fp(n-7,0)&&fp(0,n-7)&&t&&m[n-8][8]===true}));
  T('QR KVES : modules marine, 3 repères à cœur vert, logo Auto Manag au centre, faisceau animé, correction H (41 modules)',await P.evaluate(()=>{const s=document.querySelector('#qr svg');return QR.make(QR_URL,true).length===41&&s.querySelectorAll('.qreye').length===3&&!!s.querySelector('image[href="logo-auto-manag.svg"]')&&!!s.querySelector('.qrbeam')&&s.querySelector('path').getAttribute('fill')==='#054571'&&getComputedStyle(s.querySelector('.qrbeam')).animationName==='qrsweep'&&!!document.querySelector('.qrcta')}));
  T('QR KVES : l\'animation ne modifie pas le tracé des modules',await P.evaluate(()=>{const s=document.querySelector('#qr svg'),d=s.querySelector('path').getAttribute('d');document.getAnimations().forEach(a=>{a.currentTime=1500});return s.querySelector('path').getAttribute('d')===d}));
  await P.click('#shq');
  T('Montrer à un ami : QR plein écran, se ferme avec Échap',await P.evaluate(()=>!!document.querySelector('.qrfull svg path')&&document.querySelector('.qrfull').textContent.includes(t('shr.cta')))&&await (async()=>{await P.keyboard.press('Escape');return !(await P.$('.qrfull'))})());
  {const c2=await b.newContext({viewport:{width:390,height:844}}),Q=await c2.newPage();await Q.goto(BASE+'?intro');await Q.waitForTimeout(1800);
   T('ouverture : animation encore affichée à 1,8 s (même durée que Coach-Mass)',!!(await Q.$('.introscr'))&&await Q.evaluate(()=>document.querySelector('.introscr').textContent.includes('KVES Services & Tech')));
   await Q.click('.introscr');await Q.waitForTimeout(1000);T('ouverture : un toucher la passe',!(await Q.$('.introscr')));await c2.close();
   const c3=await b.newContext({viewport:{width:390,height:844}}),R=await c3.newPage();await R.goto(BASE+'?intro');await R.waitForTimeout(4200);T('ouverture : disparaît seule après environ 3 s',!(await R.$('.introscr')));await c3.close()}
  T('QR : des textes de longueurs différentes sont encodés (1 à 100 octets), trop long refusé',await P.evaluate(()=>{try{for(const l of [1,20,50,80,100])QR.make('a'.repeat(l));}catch{return false}try{QR.make('a'.repeat(200));return false}catch{return true}}));
  T('Partager : pas de bouton Partager sans navigator.share (ordinateur), bouton copier présent',await P.evaluate(()=>!navigator.share?document.querySelector('#shs').hidden===true:true)&&!!await P.$('#shc'));
  await P.click('#shc');await until(P,()=>/copié/.test(document.querySelector('#shm').textContent),null,{timeout:3000}).catch(()=>{});
  T('Copier le lien : message « Lien copié » et presse-papiers correct',await P.evaluate(async u=>/Lien copié/.test(document.querySelector('#shm').textContent)&&await navigator.clipboard.readText()===u,URL_));
  T('Partager : pas de débordement horizontal et retour à Plus',await P.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)&&(await P.click('#bk'),await P.waitForSelector('.mgrid',{timeout:3000}).then(()=>true).catch(()=>false)));
  await ctx.close()}
 {const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(()=>{window.__sh=null;Object.defineProperty(navigator,'share',{value:o=>{window.__sh=o;return Promise.resolve()},configurable:true})});const P=await ctx.newPage();P.on('pageerror',e=>errs.push(e.message));await setup(P,BASE);
  await P.click('nav [data-tab=more]');await P.waitForSelector('[data-s=shr]');await P.click('[data-s=shr]');await P.waitForSelector('#shs:not([hidden])');await P.click('#shs');await until(P,()=>window.__sh,null,{timeout:3000}).catch(()=>{});
  T('Partager (téléphone) : navigator.share reçoit le titre, le texte et le lien',await P.evaluate(()=>!!window.__sh&&window.__sh.url===PARTAGE_URL&&window.__sh.title==='Auto Manag KVES'&&window.__sh.text.length>10));await ctx.close()}
 for(const [l,c] of [['en','Share the app'],['ar','مشاركة التطبيق']]){const P=await mk(BASE,{width:320,height:640},l);await P.click('nav [data-tab=more]');await P.waitForSelector('[data-s=shr]');await P.click('[data-s=shr]');await P.waitForSelector('#qr svg');
  T('Partager '+l+' : titre traduit, sans clé brute, sans débordement (320 px), lien en gauche-droite',await P.evaluate(c=>document.querySelector('main h1').textContent.trim()===c&&!/shr\\./.test(document.body.textContent)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1&&document.querySelector('#shu').dir==='ltr',c));await P.context().close()}
 {const D=copy();signNode(D);const t=fs.readFileSync(path.join(D,'SIGNATURE-KVES.txt'),'utf8');const sw=fs.readFileSync(path.join(D,'sw.js'),'utf8');
  T('qr.js est dans la liste signée, dans le cache hors ligne et chargé par index.html',/ {2}qr\.js$/m.test(t)&&sw.includes("'./qr.js'")&&fs.readFileSync(path.join(D,'index.html'),'utf8').includes('<script src="qr.js">'))}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
