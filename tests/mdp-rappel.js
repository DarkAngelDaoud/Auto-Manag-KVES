// Tests 2.1.86 : premier lancement sans mot de passe et fenêtre « Sécurise ton application ». Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');
T('premier lancement : aucun champ de mot de passe visible',!(await p.isVisible('#pw'))&&!(await p.isVisible('#pw2')));
T('bouton principal « Commencer »',(await p.textContent('#nopw')).trim()==='Commencer');
await p.click('#pwopt summary');T('option repliée : le mot de passe peut être créé tout de suite',await p.isVisible('#pw')&&await p.isVisible('#go'));
await p.click('#pwopt summary');
await p.click('#nopw');await p.waitForSelector('#rk');T('clé de récupération affichée',(await p.textContent('#rk')).length>20);await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
await p.waitForSelector('#pwnov [role=dialog]');T('fenêtre « Sécurise ton application » affichée',(await p.textContent('#pwnt')).includes('Sécurise'));
T('boutons Activer maintenant et Plus tard',await p.isVisible('#pwngo')&&await p.isVisible('#pwnlater'));
T('premier affichage : pas de « Ne plus me le rappeler »',(await p.$('#pwnoff'))===null);
T('focus sur Activer maintenant',await p.evaluate(()=>document.activeElement&&document.activeElement.id==='pwngo'));
await p.click('#pwnlater');T('Plus tard : fenêtre fermée',(await p.$('#pwnov'))===null);
const u=await p.evaluate(()=>JSON.parse(localStorage.getItem('amk.pwn')));T('Plus tard : rappel dans 3 jours',u.n===1&&Math.abs(u.u-Date.now()-3*864e5)<60000);
await p.evaluate(()=>nav('home'));await p.waitForTimeout(700);T('pas de nouvel affichage avant la date',(await p.$('#pwnov'))===null);
await p.reload();await p.waitForSelector('nav');await p.waitForTimeout(700);T('réouverture : toujours pas de fenêtre avant la date',(await p.$('#pwnov'))===null);
await p.evaluate(()=>{localStorage.setItem('amk.pwn',JSON.stringify({n:1,u:0}));nav('home')});await p.waitForSelector('#pwnov');T('date passée : la fenêtre revient, avec « Ne plus me le rappeler »',!!(await p.$('#pwnoff')));
await p.keyboard.press('Escape');T('Échap = Plus tard (rappel dans 7 jours)',(await p.$('#pwnov'))===null&&await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('amk.pwn'));return o.n===2&&Math.abs(o.u-Date.now()-7*864e5)<60000}));
await p.evaluate(()=>{localStorage.setItem('amk.pwn',JSON.stringify({n:2,u:0}));nav('home')});await p.waitForSelector('#pwnov');await p.click('#pwnlater');
T('3e Plus tard : rappel dans 30 jours',await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('amk.pwn'));return Math.abs(o.u-Date.now()-30*864e5)<60000}));
await p.evaluate(()=>{localStorage.setItem('amk.pwn',JSON.stringify({n:3,u:0}));nav('clients')});await p.waitForTimeout(700);T('pas de fenêtre hors de l\'Accueil',(await p.$('#pwnov'))===null);
await p.evaluate(()=>nav('home'));await p.waitForSelector('#pwnov');await p.click('#pwnoff');await p.evaluate(()=>nav('home'));await p.waitForTimeout(700);T('« Ne plus me le rappeler » : plus de fenêtre',(await p.$('#pwnov'))===null);
await p.evaluate(()=>{localStorage.setItem('amk.pwn',JSON.stringify({n:0,u:0}));nav('home')});await p.waitForSelector('#pwnov');await p.click('#pwngo');await p.waitForSelector('#pwon');T('Activer maintenant : ouvre Plus > Sécurité',(await p.$('#pwnov'))===null);
await p.fill('#n','Phrase de test 2026 ok');await p.fill('#n2','Phrase de test 2026 ok');await p.click('#pwon');await p.waitForSelector('#pwoff');
await p.evaluate(()=>{localStorage.setItem('amk.pwn',JSON.stringify({n:0,u:0}));nav('home')});await p.waitForTimeout(700);T('mot de passe actif : plus jamais de fenêtre',(await p.$('#pwnov'))===null);
// création avec mot de passe dès le départ : pas de fenêtre
const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(BASE+'index.html');await q.click('#pwopt summary');
await q.fill('#pw','Phrase-test-2026!');await q.fill('#pw2','Phrase-test-2026!');await q.click('#go');await q.waitForSelector('#rk');await q.check('#ok');await q.click('#next');await q.waitForSelector('nav');await q.waitForTimeout(700);
T('créé avec mot de passe : pas de fenêtre',(await q.$('#pwnov'))===null&&await q.evaluate(()=>!!vault.pw));
// arabe : textes traduits, sens de lecture de droite à gauche
const c3=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const r=await c3.newPage();r.on('pageerror',e=>errs.push(e.message));await r.goto(BASE+'index.html');await r.waitForSelector('#nopw');
await r.evaluate(()=>{localStorage.setItem('amk.lang','ar');location.reload()});await r.waitForSelector('#nopw');T('arabe : bouton « ابدأ »',(await r.textContent('#nopw')).trim()==='ابدأ');
await r.click('#nopw');await r.waitForSelector('#rk');await r.check('#ok');await r.click('#next');await r.waitForSelector('#pwnov');T('arabe : fenêtre traduite',(await r.textContent('#pwnt')).includes('أمّن'));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
