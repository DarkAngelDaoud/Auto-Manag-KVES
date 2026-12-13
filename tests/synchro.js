// Tests 2.1.89+ : synchronisation entre deux appareils (code commun, consentement explicite, WebRTC, validation, sauvegarde vérifiée). Lancés par run.js
const fs=require('fs'),{chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.addInitScript(()=>{try{localStorage.setItem('amk.pwn',JSON.stringify({n:1,u:0,off:1}))}catch{}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+'index.html');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');if(await p.$('#pwnov'))await p.click('#pwnlater');return p};
const A=await mk(),P=await mk();
await A.evaluate(async()=>{db.clients.push({id:'pc1',nom:'Client du PC',cree:nowIso()});db.documents.push({id:'fa',type:'facture',numero:'2026-001',cree:nowIso()});await persist()});
await P.evaluate(async()=>{db.clients.push({id:'tel1',nom:'Client du téléphone',cree:nowIso()});db.documents.push({id:'fb',type:'facture',numero:'2026-001',cree:nowIso()});await persist()});
T('modifications datées à l\'enregistrement (_m)',await A.evaluate(()=>!!db.clients.find(c=>c.id==='pc1')._m));
// écran
await A.evaluate(()=>nav('more'));T('Plus : entrée Synchroniser',!!(await A.$('[data-s=sync]')));await A.click('[data-s=sync]');await A.waitForSelector('#syA');
await P.evaluate(()=>nav('more','sync'));await P.waitForSelector('#syB');
await A.click('#syA');await A.waitForSelector('.syqr');
const code=await A.inputValue('#sycode');
T('code QR affiché et code texte court (format K1)',/^K1~o~/.test(code)&&code.length<230);
T('le QR affiché se relit (jsQR) et donne le même code',await A.evaluate(async c=>{await jsqrLoad();const svg=document.querySelector('.syqr'),img=new Image(),u=URL.createObjectURL(new Blob([svg.outerHTML],{type:'image/svg+xml'}));img.src=u;await img.decode();const cv=document.createElement('canvas');cv.width=cv.height=600;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,600);x.drawImage(img,0,0,600,600);const r=jsQR(x.getImageData(0,0,600,600).data,600,600);return!!r&&r.data===c},code));
// le téléphone « scanne » (caméra indisponible : repli sur le code texte)
await P.evaluate(()=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new Error('no'))});await P.click('#syB');await P.waitForSelector('#syscx');
T('caméra indisponible : message clair',(await P.textContent('.syscan')).includes('Caméra indisponible'));
await P.click('#syscx');await P.waitForSelector('#sypaste');await P.fill('#sypaste',code);await P.click('#sypok');await P.waitForSelector('#syst');
const ans=await P.inputValue('#sycode');T('code réponse produit (K1 réponse)',/^K1~a~/.test(ans));
await A.locator('details.pwopt').evaluate(d=>d.open=true);await A.fill('#sypaste',ans);await A.click('#sypok');
// code commun et consentement explicite avant tout envoi
for(const p of[A,P])await p.waitForSelector('#sysas',{timeout:20000});
T('aucun envoi automatique avant consentement',!(await A.$('#syap'))&&!(await P.$('#syap'))&&!(await A.evaluate(()=>sy.sent))&&!(await P.evaluate(()=>sy.sent)));
const sasA=(await A.textContent('#sysas')).trim(),sasP=(await P.textContent('#sysas')).trim();
T('code de vérification commun identique sur les deux appareils',/^\d{3} \d{3}$/.test(sasA)&&sasA===sasP);
T('liste des catégories de données affichée avant consentement',(await A.textContent('#syz')).includes('IBAN'));
await A.click('#syauth');await P.click('#syauth');
for(const p of[A,P])await p.waitForSelector('#syap',{timeout:20000});
const sz=await A.textContent('#syz');T('résumé : ajouts reçus (client et facture)',/[2-9] ajout/.test(sz));if(!/[2-9] ajout/.test(sz))console.log(sz);
T('conflit de numéro de facture signalé',(await A.textContent('#syz')).includes('2026-001'));
await A.click('#syap');await P.click('#syap');
for(const p of[A,P])await p.waitForFunction(()=>!document.getElementById('syap'));
const st=p=>p.evaluate(()=>({c:db.clients.map(c=>c.id).sort().join(),d:db.documents.map(c=>c.id).sort().join()}));const sa=await st(A),sp=await st(P);
T('les deux appareils ont les mêmes données après application',sa.c===sp.c&&sa.d===sp.d&&sa.c.includes('pc1')&&sa.c.includes('tel1'));
T('rien n\'est perdu : les deux factures sont gardées',sa.d.split(',').length===2);
T('copie automatique « avant synchronisation » prise et vérifiée',await A.evaluate(async()=>(await snapList()).some(x=>x.why==='avsync')));
T('journal : synchronisation tracée',await A.evaluate(()=>db.journal.some(j=>/Synchronisation/.test(j.e))));
T('enregistré dans le coffre',await P.evaluate(async()=>{const v=JSON.parse(await kvGet('vault'));return v.updated===vault.updated}));
// rejets de sécurité
const r=await A.evaluate(()=>{sy.onData({app:'KVES',ver:'2.0.0',d:db});return{ap:!!document.getElementById('syap'),t:document.getElementById('syz').textContent}});
T('version différente : pas d\'application, message',!r.ap&&r.t.includes('2.0.0'));
const rBad=await A.evaluate(()=>{const bad=JSON.parse(JSON.stringify(db));bad.clients.push({id:'pc1',nom:'Dup',cree:nowIso()});sy.onData({app:'KVES',ver:APP_VERSION,d:bad});return{ap:!!document.getElementById('syap'),t:document.getElementById('syz').textContent}});
T('schéma invalide (doublon ID) refusé avant fusion',!rBad.ap&&rBad.t.includes('valide'));
T('code invalide refusé',await A.evaluate(()=>{try{sdpUnpack('n\'importe quoi');return false}catch{return true}}));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
