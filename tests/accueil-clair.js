// Tests V2.1.97 : accueil « Tableau clair » (jauge, échéance réunie, retards sur une ligne). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.clock.setFixedTime(new Date('2026-11-20T10:00:00'));await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const ca=v=>p.evaluate(v=>{db.encaissements=v?[{id:'e1',date:'2026-11-10',montant:v*100,annule:null,cat:'services'}]:[];nav('home');const j=document.querySelector('.jauge'),f=j.querySelector('.j1');return{c:j.getAttribute('class'),w:f?f.getAttribute('width'):null,a:j.getAttribute('aria-label'),pc:document.querySelector('.jl b').textContent.replace(/\s/g,' ')}},v);
let r=await ca(0);T('0 DH : jauge vide',r.w===null&&r.pc==='0 %');
r=await ca(83700);T('83 700 DH : 42 %, vert',r.w==='41.85%'&&r.pc==='42 %'&&r.c==='jauge'&&r.a.includes('42'));
r=await ca(160000);T('seuil d\'alerte atteint (80 %) : orange',r.c.includes('jw')&&r.pc==='80 %');
r=await ca(260000);T('plafond dépassé : rouge, jauge pleine, vrai pourcentage (130 %)',r.c.includes('jo')&&r.w==='100.00%'&&r.pc==='130 %');
await ca(83700);
const n=await p.evaluate(()=>{const x=nextDeadline(),c=document.querySelector('#nxt'),k=taxe(encPer(x.annee,x.t)),s=c.textContent;return{d:c.querySelector('.nxd b').textContent===String(x.date.getDate()),f:s.includes(fmt(x.date)),ca:s.includes(dhx(k.caTotal)),t:s.includes(dhe(k.total)),one:document.querySelectorAll('#nxt').length===1}});
T('échéance : jour, date, chiffre d\'affaires et impôt dans une seule carte',n.d&&n.f&&n.ca&&n.t&&n.one);
const L=await p.evaluate(()=>{db.params.anneeInscription=2026;db.encaissements=[1,4,7].map((m,i)=>({id:'e'+i,date:'2026-0'+m+'-10',montant:100000,annule:null,cat:'services'}));nav('home');const k=todoDecl().filter(x=>x.k==='late').length,g=document.querySelector('#lateg');return{k,g:g&&g.textContent,notes:[...document.querySelectorAll('.note.bad')].filter(x=>/en retard/.test(x.textContent)).length}});
T('plusieurs retards : une seule ligne avec le nombre et les périodes',L.k>1&&L.notes===1&&L.g.startsWith(L.k+' déclarations en retard')&&L.g.includes('T1 2026'));
await p.evaluate(()=>document.querySelector('#lateg').click());T('la ligne ouvre Déclarations',await p.evaluate(()=>route.tab==='more'&&route.sub==='decl'));
for(const l of ['fr','en','ar','ary'])for(const w of [320,390,1280])for(const th of ['light','dark'])for(const d of ['2026-11-20','2026-12-20','2026-12-26','2027-01-02']){await p.setViewportSize({width:w,height:844});await p.clock.setFixedTime(new Date(d+'T10:00:00'));
 const q=await p.evaluate(([l,th])=>{localStorage.setItem('amk.theme',th);applyTheme();setLang(l);nav('home');const R=s=>[...document.querySelectorAll(s)].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5});return document.documentElement.scrollWidth<=innerWidth&&R('.hero *')&&R('#nxt *')&&R('#lateg')},[l,th]);if(!q)T([l,w,th,d].join(' ')+' : rien ne déborde',false)}
T('4 langues, 3 largeurs, clair et sombre, avec et sans fête : contrôlés',true);
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
