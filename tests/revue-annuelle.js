// Tests V2.1.49 : revue annuelle de la loi de finances. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const N=s=>s.replace(/\s/g,' ');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const I=await p.evaluate(()=>({n:REVUE_IDS.filter(i=>REGLES.some(r=>r.id===i)).length,all:REVUE_IDS.length,ry:yr()>REGLES_AN?yr():REGLES_AN+1}));
T('les 12 points de la revue existent dans les règles',I.n===12&&I.all===12);
await p.evaluate(()=>nav('more','regles'));await p.waitForSelector('#ai');
T('section « Revue annuelle : loi de finances » avec l\'année suivante',new RegExp('Revue annuelle : loi de finances '+I.ry).test(N(await p.textContent('body'))));
T('compteur initial : 0 point relu sur 12',/0 points relus sur 12/.test(N(await p.textContent('#rvp'))));
T('12 cases de revue',await p.locator('[data-rv]').count()===12);
T('valeur et source affichées (plafond services)',/200 000/.test(N(await p.textContent('body')))&&/Loi 114-13/.test(await p.textContent('body')));
await p.locator('[data-rv]').first().check();await p.waitForTimeout(400);
T('cocher : date enregistrée sous revAAAA-id, compteur 1 sur 12',await p.evaluate(ry=>/^\d{4}-/.test(db.verifie['rev'+ry+'-pf1']||''),I.ry)&&/1 points relus sur 12/.test(N(await p.textContent('#rvp'))));
await p.locator('[data-rv]').first().uncheck();await p.waitForTimeout(400);
T('décocher : remis à zéro',await p.evaluate(ry=>db.verifie['rev'+ry+'-pf1']===null,I.ry)&&/0 points relus sur 12/.test(N(await p.textContent('#rvp'))));
T('les règles et les calculs ne changent pas',await p.evaluate(()=>db.params.taux===1&&db.params.plafond===200000&&REGLES.length>30));
for(const f of['langues.js','lang-en.js','lang-ar.js','lang-ary.js']){const s=await (await fetch(BASE+f)).text();T('clés rg.rev dans '+f,['rg.rev"','rg.rev.n','rg.rev.p'].every(k=>s.includes(k.replace('"',''))))}
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
