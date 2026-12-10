// Tests V2.1.42 : pénalités de retard calculées sur les dates (CGI art. 184 et 208-I). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const N=s=>s.replace(/[  ]/g,' ');
const L=o=>p.evaluate(o=>{const r=lateCalc({...o,imp:Math.round((o.imp||0)*UE)});return{maj:r.maj/UE,pay:r.pay/UE,pct:r.pct,ppct:r.ppct,mois:r.mois,min:r.min,amende:r.amende/UE,jd:r.jd,jp:r.jp}},o);
// Article 208-I : paiement
let r=await L({imp:1000,due:'2026-04-30',paid:'2026-06-15'});T('paiement 15/06 pour échéance 30/04 (46 j, 2 mois civils) : 10 % + 5 % + 0,5 % = 155',r.pay===155&&r.ppct===15.5&&r.mois===2&&r.jp===46);
r=await L({imp:1000,due:'2026-04-30',paid:'2026-05-29'});T('paiement 29 j : 5 % + 5 % = 100 (1 mois)',r.pay===100&&r.ppct===10&&r.mois===1);
r=await L({imp:1000,due:'2026-04-30',paid:'2026-05-30'});T('paiement 30 j exactement : toujours 5 % + 5 %',r.pay===100&&r.jp===30);
r=await L({imp:1000,due:'2026-04-30',paid:'2026-05-31'});T('paiement 31 j : 10 % + 5 % + 0,5 % (2e mois entamé) = 155',r.pay===155&&r.mois===2);
r=await L({imp:1000,due:'2026-01-31',paid:'2026-02-28'});T('échéance 31/01, paiement 28/02 : fin de mois, 1 mois civil, 28 j = 100',r.pay===100&&r.mois===1);
r=await L({imp:1000,due:'2026-01-15',paid:'2026-05-10'});T('plus de 100 j (115 j, 4 mois entamés) : 10 % + 5 % + 1,5 % = 165',r.pay===165&&r.mois===4&&r.ppct===16.5);
r=await L({imp:1000,due:'2026-04-30',paid:'2026-04-30'});T('paiement à l\'échéance : aucune pénalité',r.pay===0&&r.jp===0);
r=await L({imp:1000,due:'2026-04-30',paid:'2026-04-20'});T('paiement avant l\'échéance : aucune pénalité',r.pay===0);
r=await L({imp:0,due:'2026-04-30',paid:'2026-06-15'});T('impôt 0 : pas de pénalité de paiement',r.pay===0);
// Article 184 : déclaration
r=await L({imp:4000,due:'2026-04-30',filed:'2026-05-10'});T('déclaration 10 j de retard, impôt 4000 : 5 % = 200',r.maj===200&&r.pct===5);
r=await L({imp:4000,due:'2026-04-30',filed:'2026-05-30'});T('déclaration 30 j : 5 %',r.maj===200);
r=await L({imp:4000,due:'2026-04-30',filed:'2026-05-31'});T('déclaration 31 j : 15 % = 600',r.maj===600&&r.pct===15);
r=await L({imp:600,due:'2026-04-30',filed:'2026-05-10'});T('impôt 600, 10 j : 5 % = 30 → minimum 100 DH',r.maj===100&&r.min===true);
r=await L({imp:4000,due:'2026-04-30',filed:'2026-05-10',office:true});T('imposition d\'office : 20 % = 800',r.maj===800&&r.pct===20);
r=await L({imp:600,due:'2026-04-30',filed:'2026-05-10',office:true});T('imposition d\'office, impôt 600 : 20 % = 120 (> minimum)',r.maj===120&&!r.min);
r=await L({imp:0,due:'2026-04-30',filed:'2026-05-02'});T('déclaration à zéro en retard : minimum 100',r.maj===100&&r.min);
r=await L({imp:4000,due:'2026-04-30',filed:'2026-04-30'});T('déclaration à l\'échéance : aucune majoration',r.maj===0);
r=await L({imp:4000,incomplete:true});T('amende de 100 DH pour déclaration incomplète ou insuffisante',r.amende===100&&r.maj===0&&r.pay===0);
T('exactitude en entiers : 15 % d\'un impôt de 123456,78901234 DH',await p.evaluate(()=>{const imp=Math.round(123456.78901234*UE);return lateCalc({imp,due:'2026-01-01',filed:'2026-03-01'}).maj===Math.round(imp*15/100)}));
// simulateur
await p.evaluate(()=>nav('more','sim'));await p.waitForSelector('#lt_imp');
T('simulateur : échéance préremplie (dernière échéance échue), invite tant que vide',/^\d{4}-\d\d-\d\d$/.test(await p.inputValue('#lt_due'))&&(await p.textContent('#lo')).includes('Saisis l\'impôt dû'));
await p.fill('#lt_imp','1000');await p.fill('#lt_due','2026-04-30');await p.fill('#lt_pay','2026-06-15');
T('simulateur : pénalité de paiement 155 DH avec le taux 15,5 %',await p.locator('#lo .row').count()===1&&/155/.test(await p.textContent('#lo .row b'))&&/15,5 %/.test(await p.textContent('#lo .row')));
await p.fill('#lt_imp','4000');await p.fill('#lt_dec','2026-05-10');await p.fill('#lt_pay','');
T('simulateur : majoration 200 DH à 5 %',await p.locator('#lo .row').count()===1&&/200/.test(await p.textContent('#lo .row b'))&&/5 %/.test(await p.textContent('#lo .row')));
await p.check('#lt_off');T('simulateur : case imposition d\'office : 800 DH à 20 %',/800/.test(await p.textContent('#lo .row b'))&&/20 %/.test(await p.textContent('#lo .row')));
await p.uncheck('#lt_off');await p.check('#lt_inc');T('simulateur : case amende : ligne 100 DH en plus',await p.locator('#lo .row').count()===2&&/Amende pour déclaration incomplète/.test(await p.textContent('#lo')));
await p.fill('#lt_dec','2026-04-30');await p.uncheck('#lt_inc');T('simulateur : dates à l\'échéance : « Aucun retard »',(await p.textContent('#lo')).includes('Aucun retard'));
T('simulateur : mentions des points non confirmés, sans mot « estimation » et sans total',await p.evaluate(()=>{const t=document.querySelector('main, #app, body').textContent;return /ne sont pas additionnés/.test(t)&&/assurance maladie n'est pas incluse/i.test(t)&&/art\. 163-I/.test(t)&&!/estimation/i.test(document.querySelector('#lo').closest('.card').textContent)&&!/total/i.test(document.querySelector('#lo').textContent)}));
// déclarations
const Y=await p.evaluate(()=>new Date().getFullYear()-1);
await p.evaluate(Y=>{db.params.periodicite='T';db.encaissements.push({id:'e-r1',date:Y+'-02-10',montant:400000,annule:null,clientId:null,activiteId:null,mode:'vir',note:'',cree:nowIso()})},Y);
await p.evaluate(Y=>{route.xy=Y;nav('more','decl')},Y);await p.waitForSelector('.card .chip');
let tx=N(await p.textContent('body'));
T('déclaration en retard non faite : majoration et pénalité, note « si tu déclares et paies aujourd\'hui »',/Majoration de retard de déclaration/.test(tx)&&/Pénalité de paiement en retard/.test(tx)&&/si tu déclares et paies aujourd'hui/.test(tx));
const imp=await p.evaluate(Y=>taxe(encPer(Y,'T1')).total,Y);T('impôt à déclarer inchangé',imp===400000*(await p.evaluate(()=>rateK(db.params.taux))));
const dd=await p.evaluate(Y=>{const d=dueDate(Y,'T1'),f=n=>{const x=new Date(d);x.setDate(x.getDate()+n);return isoOf(x)};return{due:isoOf(d),dec:f(10),pay:f(45)}},Y);
await p.evaluate(([Y,dd])=>{db.declarations.push({id:'dx',annee:Y,t:'T1',statut:'paye',dateDecl:dd.dec,datePaie:dd.pay,montant:0})},[Y,dd]);
await p.evaluate(Y=>{route.xy=Y;nav('more','decl')},Y);await p.waitForSelector('.card .chip');
const exp=await p.evaluate(([imp,dd])=>{const c=lateCalc({imp,due:dd.due,filed:dd.dec,paid:dd.pay});return{maj:dheFr(c.maj),pay:dheFr(c.pay),pp:String(c.ppct).replace('.',',')}},[imp,dd]);
tx=N(await p.textContent('body'));
T('déclaration payée en retard : montants réels avec les dates enregistrées',tx.includes('d\'après tes dates enregistrées')&&tx.includes(N(exp.maj))&&tx.includes(N(exp.pay))&&tx.includes(exp.pp+' %'));
await p.evaluate(([Y,dd])=>{const r=db.declarations[0];r.dateDecl=dd.due;r.datePaie=dd.due},[Y,dd]);
await p.evaluate(Y=>{route.xy=Y;nav('more','decl')},Y);await p.waitForSelector('.card .chip');
T('déclaration et paiement à l\'échéance : aucune pénalité affichée',!/Majoration de retard de déclaration/.test(await p.textContent('body'))&&!/Pénalité de paiement en retard/.test(await p.textContent('body')));
for(const l of ['en','ar','ary'])T('clés lt.* et dc.cal.* présentes en '+l,await p.evaluate(l=>['lt.title','lt.warn','lt.imp','lt.due','lt.dec','lt.paid','lt.off','lt.inc','lt.maj','lt.pay','lt.min','lt.amd','lt.none','lt.zero','dc.cal.p','dc.cal.d','dc.cal.r'].every(k=>LANGS[l][k]),l));
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
