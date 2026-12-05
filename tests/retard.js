// Tests V2.1.22 : estimation des pénalités de retard (CGI art. 184 et 208-I, loi 98-15 art. 27) dans le simulateur
const {chromium}=require('playwright');const until=require('./attendre.js');
const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
(async()=>{const b=await chromium.launch();const errs=[];const P=await(await b.newContext({viewport:{width:390,height:844}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto(BASE+'index.html');await P.fill('#pw',PW);await P.fill('#pw2',PW);await P.click('#go');await P.waitForSelector('#rk');await P.check('#ok');await P.click('#next');await P.waitForSelector('nav');
const L=o=>P.evaluate(o=>lateCalc(o),o);
T('déclaration 10 j, impôt 600 : 5 % = 30 → minimum 100',(await L({imp:600,jd:10})).maj===100);
T('déclaration 10 j, impôt 4000 : 5 % = 200',(await L({imp:4000,jd:10})).maj===200);
T('déclaration 45 j, impôt 4000 : 15 % = 600',(await L({imp:4000,jd:45})).maj===600);
T('déclaration en retard, impôt 0 : minimum 100',(await L({imp:0,jd:5})).maj===100);
T('paiement 20 j, impôt 1000 : 5 % + 5 % = 100',(await L({imp:1000,jp:20})).pay===100);
T('paiement 40 j (2 mois), impôt 1000 : 10 % + 5,5 % = 155',(await L({imp:1000,jp:40})).pay===155);
T('cotisation 600 DH, 2 mois : 1 % par mois = 12',(await L({co:600,mo:2})).amo===12);
T('plafond : un mois de cotisation (limite saisie 5)',(await L({co:600,mo:2,me:5})).amo===5);
T('sans retard : rien',JSON.stringify(await L({imp:1000}))===JSON.stringify({maj:0,pay:0,amo:0}));
await P.evaluate(()=>nav('more','sim'));await P.waitForSelector('#lt_imp');
T('carte Retard : aucun résultat tant que vide',/\S/.test(await P.textContent('#lo'))&&!(await P.locator('#lo .row').count()));
await P.fill('#lt_imp','4000');await P.fill('#lt_jd','10');
await until(P,()=>document.querySelectorAll('#lo .row').length===1);
T('carte Retard : ligne majoration affichée (200 DH)',/200/.test(await P.textContent('#lo .row b')));
// carte déclaration en retard
await P.evaluate(()=>{const y=new Date().getFullYear();db.encaissements.push({id:'e-r1',date:y+'-02-10',montant:400000,annule:null,clientId:null,mode:'vir',note:'',cree:nowIso()});});
await P.evaluate(()=>nav('more','decl'));await P.waitForSelector('.card .chip');
T('déclaration en retard : ligne « majoration estimée » affichée',await P.evaluate(()=>document.querySelectorAll('.chip.bad').length>0&&/estimée/.test(document.querySelector('#m').textContent)));
T('clé dc.est présente',await P.evaluate(()=>!!LANGS.fr['dc.est']));for(const l of ['en','ar','ary'])T('clés lt.* présentes en '+l,await P.evaluate(l=>['lt.title','lt.warn','lt.amo'].every(k=>LANGS[l][k]),l));
T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
