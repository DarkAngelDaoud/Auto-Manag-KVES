// Tests V2.1.33 : règles légales. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');

await p.evaluate(()=>nav('more','regles'));await p.waitForSelector('[data-r], .card');
const R=await p.evaluate(()=>({n:REGLES.length,ids:REGLES.map(r=>r.id),act:REGLES.find(r=>r.id==='act'),exc:REGLES.find(r=>r.id==='exc'),cum:REGLES.find(r=>r.id==='cum'),ice:REGLES.find(r=>r.id==='ice')}));
T('35 règles, sans doublon d\'identifiant',R.n===35&&new Set(R.ids).size===35);
T('activités admises : décret 2-15-303, listes 1 et 2, modifiables par arrêté ; exclusions : 2-15-263 modifié par 2-15-942',R.act.ok===1&&R.act.s.includes('2-15-303')&&R.act.t.includes('liste n°1')&&R.act.t.includes('liste n°2')&&R.act.t.includes('arrêté')&&R.exc.s.includes('2-15-263')&&R.exc.s.includes('2-15-942'));
const ex=['Architectes','Avocats','Notaires','Pharmaciens','Vétérinaires','Transitaires','Géomètres','Hôteliers','Comptables','Imprimeurs'];
T('liste des exclusions : 41 professions, exemples présents',R.exc.t.includes('41 professions')&&ex.every(x=>R.exc.t.toLowerCase().includes(x.toLowerCase().replace(/s$/,''))));
T('cumul : règle vérifiée (art. 43-5°), plus « à confirmer »',R.cum.ok===1&&R.cum.s.includes('43-5')&&!R.cum.t.includes('confirme la règle'));
T('ICE : règle vérifiée, non obligatoire (145-XI)',R.ice.ok===1&&R.ice.s.includes('145-XI')&&R.ice.t.includes("n'est donc pas obligatoire"));
const need=['rad2','dep','lib','tva','tp','elig','loc','insc','mail','tel','cess','att','ctl'];
T('13 règles ajoutées présentes et vérifiées',need.every(i=>R.ids.includes(i))&&await p.evaluate(n=>n.every(i=>REGLES.find(r=>r.id===i).ok===1&&REGLES.find(r=>r.id===i).s),need));
const pg=await p.evaluate(()=>document.body.textContent);
T('écran : seule la règle csm reste « À vérifier » ; cs (1,57), csp et csr vérifiées avec le décret 2-21-928',pg.includes('Vérifié d\'après les textes fournis')&&pg.includes('À vérifier')&&(await p.locator('[data-r]').count())===1&&await p.evaluate(()=>{const g=i=>REGLES.find(r=>r.id===i);return g('csm').ok===0&&['cs','csp','csr'].every(i=>g(i).ok===1&&g(i).s.includes('2-21-928'))&&g('cs').t.includes('1,57')&&!g('cs').t.includes('pas pu être confirmé')}));
T('écran : textes sourcés visibles (ADC450, SIMPL, 43-4°)',pg.includes('ADC450')&&pg.includes('SIMPL')&&pg.includes('43-4'));
T('aucune règle de calcul modifiée (taux, plafonds, barème)',await p.evaluate(()=>{const g=id=>REGLES.find(r=>r.id===id);return db.params.taux===1&&db.params.plafond===200000&&db.params.tauxCommerce===0.5&&db.params.plafondCommerce===500000&&g('dcx').t.includes('3 600')&&g('dcx').ok===1&&g('imm').ok===1&&g('dc').ok===1&&g('cl').ok===1}));
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
