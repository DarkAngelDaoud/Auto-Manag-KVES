// Tests V2.1.109 : jauge animée, tampon « Payée », vibration réglable. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();
const ouvre=async(rm,sansVib)=>{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:rm});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});
 await p.addInitScript(s=>{window.__v=[];Object.defineProperty(Navigator.prototype,'vibrate',{configurable:true,writable:true,value:s?undefined:function(x){window.__v.push(JSON.stringify(x));return true}})},!!sansVib);
 await p.clock.setFixedTime(new Date('2026-11-20T10:00:00'));await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');return p};
const seed=p=>p.evaluate(()=>{const c={id:'c1',nom:'Client Test',archive:null};db.clients.push(c);if(!db.activites.length)db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null});const a=db.activites[0].id;
 db.documents.push({id:'f1',type:'facture',numero:'2026-001',annee:2026,date:'2026-11-01',ech:'2026-12-01',clientId:'c1',activiteId:a,cl:{nom:'Client Test'},ent:{nom:'Moi'},lignes:[{d:'Service',qm:1000,p:100000}],total:100000,statut:'emise'});nav('inv','fiche','f1')});
const paie=async(p,v)=>{await p.click('#fe');await p.waitForSelector('#e_m');await p.fill('#e_m',v);await p.click('#sv');await p.waitForSelector('#e_m',{state:'detached'})};
const st=p=>p.evaluate(()=>{const e=document.querySelector('.chip.tampon');return e?{c:e.className,t:e.textContent,a:getComputedStyle(e).animationName,np:!!e.closest('.noprint')}:null});
let p=await ouvre('no-preference');await seed(p);
T('facture non réglée : pas de tampon',await st(p)===null);
await paie(p,'400,00');T('paiement partiel : pas de tampon, une vibration courte',await st(p)===null&&(await p.evaluate(()=>__v.join('|')))==='40');
await paie(p,'600,00');let s=await st(p);T('facture réglée : tampon « Payée » animé',s&&/pay/i.test(s.t)&&s.c.includes('frappe')&&s.a==='tamponner');T('le tampon ne s\'imprime pas',s&&s.np);
T('facture réglée : vibration en deux temps',(await p.evaluate(()=>__v[1]))==='[40,60,40]');
await p.evaluate(()=>nav('inv','fiche','f1'));s=await st(p);T('réouverture : tampon présent, sans animation',s&&!s.c.includes('frappe')&&s.a==='none');
await p.evaluate(()=>nav('home'));T('accueil : la jauge se remplit',await p.evaluate(()=>getComputedStyle(document.querySelector('.hero .j1')).animationName)==='jrempli');
await p.evaluate(()=>nav('more','aff'));T('réglage actif par défaut',await p.isChecked('#vibc'));await p.uncheck('#vibc');const n=await p.evaluate(()=>__v.length);
await p.evaluate(()=>vibre(40));T('réglage coupé : plus aucune vibration, choix gardé',await p.evaluate(n=>__v.length===n&&localStorage.getItem('amk.vib')==='0',n));
for(const l of['fr','en','ar'])for(const w of[320,390,1280])for(const th of['light','dark']){await p.setViewportSize({width:w,height:844});const q=await p.evaluate(([l,th])=>{localStorage.setItem('amk.theme',th);applyTheme();setLang(l);nav('inv','fiche','f1');const r=document.querySelector('.chip.tampon').getBoundingClientRect(),o=r.left>=0&&r.right<=innerWidth;nav('more','aff');return o&&!!document.querySelector('#vibc')&&document.documentElement.scrollWidth<=innerWidth},[l,th]);if(!q)T([l,w,th].join(' ')+' : rien ne déborde',false)}
T('3 langues, 3 largeurs, clair et sombre : contrôlés',true);T('aucune erreur JS/CSP',p.errs.length===0);if(p.errs.length)console.log(p.errs);
p=await ouvre('reduce');await seed(p);await paie(p,'1000,00');s=await st(p);await p.evaluate(()=>nav('home'));T('mouvements réduits : tampon et jauge sans animation',s&&s.a==='none'&&await p.evaluate(()=>getComputedStyle(document.querySelector('.hero .j1')).animationName)==='none');
p=await ouvre('no-preference',true);await seed(p);await paie(p,'1000,00');await p.evaluate(()=>nav('more','aff'));T('sans vibreur (iPhone) : paiement normal, réglage caché',await p.evaluate(()=>!document.querySelector('#vibc')&&db.encaissements.length===1)&&p.errs.length===0);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
