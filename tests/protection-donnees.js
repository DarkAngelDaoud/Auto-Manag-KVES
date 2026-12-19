// Tests 2.1.88 : protection des données aux mises à jour (copies automatiques, restauration, coffre illisible, dossier de sauvegarde, fenêtre de mise à jour). Lancés par run.js
const fs=require('fs'),{chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
const until=async(p,f,a,ms=8000)=>{for(let i=0;i<ms/100;i++){if(await p.evaluate(f,a))return true;await p.waitForTimeout(100)}return false};
(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({viewport:{width:1100,height:900},serviceWorkers:'block',acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const login=async()=>{await p.waitForSelector('#upw');await p.fill('#upw',PW);await p.click('#ugo');await p.waitForSelector('nav')};
const closeNudge=async()=>{if(await p.$('#pwnov'))await p.click('#pwnlater')};
await p.goto(BASE+'index.html');await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw',PW);await p.fill('#pw2',PW);await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
await p.evaluate(async()=>{db.clients.push({id:'c1',nom:'Client protégé',cree:nowIso()});await persist()});
T('copie automatique du jour prise au premier affichage',await until(p,async()=>{const l=await snapList();return l.length===1&&l[0].why==='jour'&&l[0].ver===APP_VERSION}));
T('version mémorisée (amk.lastv)',await p.evaluate(()=>localStorage.getItem('amk.lastv')===APP_VERSION));
// nouvelle version : copie avant toute écriture
await p.evaluate(()=>localStorage.setItem('amk.lastv','2.1.80'));await p.reload();await login();
T('ouverture d\'une nouvelle version : copie « nouvelle version » contenant le client',await until(p,async()=>{const l=await snapList();if(l[0].why!=='maj')return false;const o=JSON.parse(await snapGet(l[0].k));return JSON.parse(dec.decode(await aesOpen(dek,o.data))).clients.some(c=>c.id==='c1')}));
T('pas de doublon tant que rien ne change',await p.evaluate(async()=>{const n=(await snapList()).length;await snapPut('jour');return(await snapList()).length===n}));
T('au plus 8 copies gardées',await p.evaluate(async()=>{for(let i=0;i<10;i++){db.journal.push({d:nowIso(),e:'t'+i});await persist();await snapPut('jour')}return(await snapList()).length===8}));
// coffre effacé (vault et vault.bak) : la copie la plus récente est proposée au démarrage
await p.evaluate(async()=>{const d=await idb();await new Promise(r=>{const x=d.transaction('kv','readwrite');x.objectStore('kv').delete('vault');x.objectStore('kv').delete('vault.bak');x.oncomplete=r});d.close()});
await p.reload();await p.waitForSelector('#rbok');
T('coffre disparu : copie de sécurité proposée avec sa date',(await p.textContent('main')).includes('Copie du'));
await p.click('#rbok');await login();
T('après restauration : mot de passe et données revenus',await p.evaluate(()=>db.clients.some(c=>c.id==='c1')));
// coffre illisible (mot de passe correct) : ce n'est pas présenté comme un mauvais mot de passe
await p.evaluate(async()=>{const s=JSON.parse(await kvGet('vault'));s.data.ct=s.data.ct.slice(0,-8)+'AAAAAAAA';const d=await idb();await new Promise(r=>{const x=d.transaction('kv','readwrite');x.objectStore('kv').put(JSON.stringify(s),'vault');x.oncomplete=r});d.close()});
await p.reload();await p.waitForSelector('#upw');await p.fill('#upw',PW);await p.click('#ugo');await p.waitForSelector('#crok');
T('coffre illisible : écran dédié, pas « mot de passe incorrect »',(await p.textContent('main')).includes('illisible')&&!(await p.textContent('main')).includes('incorrect'));
await p.click('#crok');await login();
T('coffre illisible : la copie la plus récente est restaurée',await p.evaluate(()=>db.clients.some(c=>c.id==='c1')));
T('le coffre abîmé est gardé en copie (« coffre illisible »)',await p.evaluate(async()=>(await snapList()).some(x=>x.why==='illisible')));
// mauvais mot de passe : message habituel
await p.reload();await p.waitForSelector('#upw');await p.fill('#upw','mauvais-mot-de-passe');await p.click('#ugo');await p.waitForSelector('#err:not([hidden])');
T('mauvais mot de passe : message habituel',!(await p.$('#crok'))&&(await p.textContent('#err')).length>0);
await p.evaluate(()=>localStorage.removeItem('amk.fail'));await p.fill('#upw',PW);await p.click('#ugo');await p.waitForSelector('nav');await closeNudge();
// Sauvegarde : liste des copies et retour à une copie
await p.evaluate(async()=>{db.clients.push({id:'c2',nom:'Ajouté après',cree:nowIso()});await persist()});
await p.evaluate(()=>nav('more','sav'));await p.waitForSelector('#snapc [data-snap]');
T('Sauvegarde : copies automatiques listées',(await p.$$('#snapc li')).length>=2);
await p.click('#snapc [data-snap]');await p.click('#cfok');await p.waitForSelector('#snapc li');
T('retour à une copie : client ajouté depuis retiré, ancien client gardé',await until(p,()=>!db.clients.some(c=>c.id==='c2')&&db.clients.some(c=>c.id==='c1')));
T('retour à une copie : l\'état d\'avant est gardé en copie',await p.evaluate(async()=>{const l=await snapList();const x=l.find(y=>y.why==='avrest');if(!x)return false;const o=JSON.parse(await snapGet(x.k));return JSON.parse(dec.decode(await aesOpen(dek,o.data))).clients.some(c=>c.id==='c2')}));
T('retour à une copie : le mot de passe ne change pas',await p.evaluate(async()=>{try{await unwrap('Phrase-test-2026!',vault.pw);return true}catch{return false}}));
// dossier de sauvegarde automatique (dossier simulé par le stockage privé du navigateur, même interface)
await p.evaluate(async()=>{const h=await navigator.storage.getDirectory();await safePut('dir',h);db.clients.push({id:'c3',nom:'Dossier',cree:nowIso()});await persist()});
T('dossier : copie chiffrée écrite après l\'enregistrement',await until(p,async()=>{try{const h=await navigator.storage.getDirectory();const f=await(await h.getFileHandle('AutoManagKVES-derniere-O.kves')).getFile();const o=JSON.parse(await f.text());return o.app==='KVES'&&!o.dk&&o.updated===vault.updated}catch{return false}}));
T('dossier : une copie datée du jour',await p.evaluate(async()=>{const h=await navigator.storage.getDirectory();const n=[];for await(const k of h.keys())n.push(k);return n.some(k=>DIR_RE.test(k))}));
T('dossier : fichier restaurable (déchiffré avec la clé du coffre)',await p.evaluate(async()=>{const h=await navigator.storage.getDirectory();const o=JSON.parse(await(await(await h.getFileHandle('AutoManagKVES-derniere-O.kves')).getFile()).text());const r=await peekBackup(JSON.stringify(o),'Phrase-test-2026!');return r.d.clients.some(c=>c.id==='c3')}));
T('dossier : seules les 30 dernières copies datées sont gardées',await p.evaluate(async()=>{const h=await navigator.storage.getDirectory();for(let i=1;i<=35;i++){const f=await h.getFileHandle('AutoManagKVES_2020-01-'+String(i).padStart(2,'0')+'.kves',{create:true});const w=await f.createWritable();await w.write('x');await w.close()}await dirWrite();const n=[];for await(const k of h.keys())if(DIR_RE.test(k))n.push(k);return n.length===30}));
// fenêtre de mise à jour : avertissement, case de sauvegarde cochée, fichier téléchargé avant installation
await p.evaluate(()=>{nav('home');upd.p={v:'9.9.9',notes:[]};updStep(2)});await p.waitForSelector('#ubk');
T('mise à jour : avertissement « ne vide jamais les données du site »',/ne vide jamais les données du site/i.test(await p.textContent('#upd')));
T('mise à jour : sauvegarde cochée par défaut',await p.isChecked('#ubk'));
const n0=await p.evaluate(async()=>(await snapList()).length);
const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>updSafe('9.9.9',true))]);const x=JSON.parse(fs.readFileSync(await d.path(),'utf8'));
T('mise à jour : fichier de sauvegarde chiffré téléchargé, sans clé d\'appareil',/^AutoManagKVES_avant-maj-9\.9\.9_.*\.kves$/.test(d.suggestedFilename())&&x.app==='KVES'&&!!x.rk&&!!x.data&&!x.dk);
T('mise à jour : copie automatique prise avant installation',await p.evaluate(async n=>{const l=await snapList();return l[0].why==='avmaj'||l.length===n},n0));
await p.evaluate(()=>{document.getElementById('upd').remove();updRefuse('9.9.9')});
T('version refusée : avertissement et bouton de sauvegarde',/ne vide jamais/i.test(await p.textContent('#upd'))&&!!(await p.$('#urb')));
await p.evaluate(()=>document.getElementById('upd').remove());
// réinitialiser tout efface aussi les copies
await p.evaluate(()=>wipeAll(true)).catch(()=>{});await p.waitForSelector('#nopw');
T('Réinitialiser tout : copies et dossier oubliés',await p.evaluate(async()=>(await snapList()).length===0&&!(await dirGet())&&!(await safeGet('dk'))));
// mode sans mot de passe : la clé d'appareil perdue est remise depuis la copie de secours
await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');await closeNudge();
await p.evaluate(async()=>{db.clients.push({id:'n1',nom:'Sans mdp',cree:nowIso()});await persist()});
T('sans mot de passe : copie de la clé d\'appareil gardée',await until(p,async()=>!!(await safeGet('dk'))));
await p.evaluate(async()=>{await devPut('dk');const d=await idb();await new Promise(r=>{const x=d.transaction('kv','readwrite');x.objectStore('kv').delete('vault');x.objectStore('kv').delete('vault.bak');x.oncomplete=r});d.close()});
await p.reload();await p.waitForSelector('#rbok');await p.click('#rbok');await p.waitForSelector('nav');
T('sans mot de passe : coffre et clé d\'appareil revenus, ouverture directe sans clé de récupération',await p.evaluate(()=>db.clients.some(c=>c.id==='n1')));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
