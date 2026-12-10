// Tests V2.1.29 : écran « Mon année » (lecture seule). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const Y=await p.evaluate(()=>yr());
await p.evaluate(Y=>{db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null},{id:'a2',nom:'Boutique',cat:'commerce',archive:null});
 db.clients.push({id:'c1',nom:'Alpha',archive:null},{id:'c2',nom:'Beta',archive:null},{id:'c3',nom:'Gamma Archivé',archive:'2026-01-01'});
 const E=(id,d,m,c,a,an)=>db.encaissements.push({id,date:d,clientId:c,activiteId:a,factureId:null,montant:m,mode:'vir',note:'',annule:an?nowIso():null,cree:nowIso()});
 E('1',Y+'-01-10',100000,'c1','a1');E('2',Y+'-01-20',50050,'c2','a1');E('3',Y+'-03-05',250000,'c1','a2');E('4',Y+'-03-06',80000,'c3','a2');E('5',Y+'-05-01',30000,null,'a1');
 E('6',Y+'-03-07',999999,'c1','a1',true);E('7',(Y-1)+'-11-02',77700,'c2','a1')},Y);
const open=async()=>{await p.evaluate(()=>{route.sy=null;nav('more','stat')});await p.waitForSelector('#sm')};
await open();
const r=await p.evaluate(()=>({tot:document.querySelector('.big').textContent,months:[...document.querySelectorAll('#sm .srow')].map(x=>x.querySelector('b').textContent),best:document.querySelectorAll('#sm .srow.best').length,
 cl:[...document.querySelectorAll('#sc .srow span')].map(x=>x.textContent),ac:[...document.querySelectorAll('#sa .srow span')].map(x=>x.textContent),pbs:document.querySelectorAll('#sm progress').length,
 exp:{tot:dhx(510050),m1:dhx(150050),m3:dhx(330000),m5:dhx(30000),z:dhx(0)},ca:caCatY('services',yr())+caCatY('commerce',yr())}));
T('total de l\'année = encaissements non annulés',r.tot===r.exp.tot&&r.ca===510050);
T('12 mois affichés avec 12 barres',r.months.length===12&&r.pbs===12);
T('montants par mois exacts (janvier, mars, mai)',r.months[0]===r.exp.m1&&r.months[2]===r.exp.m3&&r.months[4]===r.exp.m5&&r.months[1]===r.exp.z);
T('un seul mois mis en avant (le plus fort : mars)',r.best===1);
T('clients : triés, archivé inclus, sans client = Passage',r.cl.length===4&&r.cl[0].startsWith('Alpha')&&r.cl[1].startsWith('Gamma Archivé')&&r.cl.some(x=>x.startsWith('Beta'))&&r.cl.some(x=>x.startsWith('Passage')));
T('activités : Conseil et Boutique avec pourcentages',r.ac.length===2&&r.ac.every(x=>/\s%$/.test(x))&&r.ac[0].startsWith('Boutique'));
T('pourcentage du meilleur client (Alpha 350000/510050 = 69 %)',/69\s%/.test(r.cl[0]));
const sums=await p.evaluate(()=>{const n=s=>[...document.querySelectorAll(s+' progress')].reduce((a,x)=>a+(+x.value),0);return{m:n('#sm'),c:n('#sc'),a:n('#sa')}});
T('somme des mois = somme des clients = somme des activités',sums.m===510050&&sums.c===510050&&sums.a===510050);
await p.selectOption('#sy',String(Y-1));await p.waitForSelector('#sm');
T('changement d\'année : 77 700 centimes en novembre',await p.evaluate(()=>document.querySelector('.big').textContent===dhx(77700)&&document.querySelectorAll('#sc .srow').length===1));
await p.evaluate(()=>{route.sy=yr()-3;nav('more','stat')});await p.waitForTimeout(200);
T('année sans encaissement : message clair',!(await p.$('#sm'))&&(await p.textContent('#m')).includes('Aucun encaissement'));
T('lecture seule : aucun encaissement ajouté ou modifié',await p.evaluate(()=>db.encaissements.length===7&&db.encaissements.filter(e=>e.annule).length===1));
await p.evaluate(()=>{route.sy=null;nav('more','stat')});await p.waitForSelector('#sm');
T('menu Plus : entrée « Mon année »',await p.evaluate(()=>{nav('more');return!!document.querySelector('[data-s=stat]')}));
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
