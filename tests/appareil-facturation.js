// Tests V2.1.91 : appareil de facturation (un seul appareil crée les pièces, les autres préviennent). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
(async()=>{const b=await chromium.launch();const errs=[];
const open=async()=>{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(BASE+'index.html');await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw',PW);await p.fill('#pw2',PW);await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
 await p.evaluate(()=>{const x=document.querySelector('#pwnlater');if(x)x.click()});return p};
const draft=()=>({type:'facture',annee:2026,date:'2026-12-11',clientId:'c1',activiteId:'a1',lignes:[{d:'Prestation',qm:1000,p:50000}],total:50000,statut:'emise',annule:null,echeance:null,mode:'',cl:{nom:'Client',ice:'',adr:'',tel:'',mail:''},ent:{nom:'Test'}});
const emit=async p=>{await p.evaluate(d=>{route.fdraft=d;nav('inv','apercu')},draft());await p.waitForSelector('#em');await p.click('#em')};
const A=await open(),B=await open();
await A.evaluate(()=>nav('more','sync'));await A.waitForSelector('#fdv');
T('écran Synchroniser : carte « Appareil de facturation », aucun choisi',/Appareil de facturation/.test(await A.textContent('#fdv'))&&/Aucun appareil/.test(await A.textContent('#fdv')));
await A.fill('#fdvn','Mon ordinateur');await A.click('#fdvset');await A.waitForFunction(()=>/Cet appareil est l'appareil de facturation/.test(document.querySelector('#fdv').textContent));
T('appareil A choisi, nom gardé, journal',await A.evaluate(()=>db.factDev.nom==='Mon ordinateur'&&!!db.factDev.id&&db.journal.some(j=>/Appareil de facturation : Mon ordinateur/.test(j.e))));
T('le choix est daté pour la synchro',await A.evaluate(()=>!!(db._mo&&db._mo.factDev)));
// synchro A -> B : B reçoit le choix
const dA=await A.evaluate(()=>JSON.parse(JSON.stringify(db)));
const n=await B.evaluate(async d=>{const r=syncMerge(db,norm(d));db=r.d;syncInit(db);await persist();return db.factDev&&db.factDev.nom},dA);
T('la synchronisation transmet l\'appareil de facturation à B',n==='Mon ordinateur');
await B.evaluate(()=>nav('more','sync'));await B.waitForSelector('#fdv');
T('B affiche « L\'appareil de facturation est Mon ordinateur »',/L'appareil de facturation est « Mon ordinateur »/.test(await B.textContent('#fdv')));
// B : avertissement avant de créer
await emit(B);await B.waitForSelector('#cfb');
T('B : avertissement avant de créer une facture',/n'est pas l'appareil de facturation \(« Mon ordinateur »\)/.test(await B.textContent('#cfb')));
await B.click('#cfno');T('Annuler : aucune facture créée',await B.evaluate(()=>db.documents.length===0));
await emit(B);await B.waitForSelector('#cfok');await B.click('#cfok');await B.waitForFunction(()=>db.documents.length===1);await B.waitForSelector('#fpdf');
T('« Créer quand même » : facture créée',await B.evaluate(()=>db.documents[0].numero==='2026-001'));
// A : pas d'avertissement
await emit(A);await A.waitForFunction(()=>db.documents.length===1);T('A (appareil de facturation) : facture créée sans avertissement',await A.locator('#cfb').count()===0);
// B prend le relais puis on retire
await B.evaluate(()=>nav('more','sync'));await B.waitForSelector('#fdvset');await B.click('#fdvset');await B.waitForFunction(()=>/Cet appareil est/.test(document.querySelector('#fdv').textContent));
await emit(B);await B.waitForFunction(()=>db.documents.length===2);await B.waitForSelector('#fpdf');T('B devenu appareil de facturation : plus d\'avertissement',await B.locator('#cfb').count()===0);
await B.evaluate(()=>nav('more','sync'));await B.waitForSelector('#fdvoff');await B.click('#fdvoff');await B.waitForFunction(()=>/Aucun appareil/.test(document.querySelector('#fdv').textContent));
T('« Ne plus utiliser » : aucun appareil choisi',await B.evaluate(()=>!db.factDev.id));
for(const f of['langues.js','lang-en.js','lang-ar.js','lang-ary.js']){const s=await (await fetch(BASE+f)).text();T('clés fdv.* dans '+f,['fdv.title','fdv.hint','fdv.warn','fdv.go','fdv.off','fdv.n.mac','log.fdv.off'].every(k=>s.includes(k+"'")||s.includes(k+'"')))}
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
