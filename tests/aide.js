// Tests V2.1.54 : mode d emploi et aide contextuelle. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const N=s=>s.replace(/\s/g,' ');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const M=await p.evaluate(()=>({n:AIDE.length,keys:AIDE.flatMap(x=>x.k),subs:Object.keys(subs)}));
T('mode d\'emploi : au moins 35 sections, chacune avec titre, intro et boutons',M.n>=35&&await p.evaluate(()=>AIDE.every(x=>x.t&&x.p&&x.b.length&&x.b.every(b=>b.length===2&&b[0]&&b[1]))));
const need=['home:','clients:','clients:form','clients:fiche','inv:','inv:form','inv:apercu','inv:fiche','inv:dlist','inv:dfiche','inv:alist','inv:aform','inv:afiche','ech:','more:'].concat(M.subs.filter(s=>!['aide'].includes(s)).map(s=>'more:'+s));
const miss=need.filter(k=>!M.keys.includes(k));T('chaque écran a sa section d\'aide'+(miss.length?' (manque : '+miss.join(', ')+')':''),miss.length===0);
for(const [tab,sub,key] of [['home',null,'home:'],['clients',null,'clients:'],['ech',null,'ech:'],['inv',null,'inv:'],['more',null,'more:'],['more','enc','more:enc'],['more','decl','more:decl'],['more','sav','more:sav']]){
 await p.evaluate(([a,b])=>nav(a,b),[tab,sub]);await p.waitForSelector('.aidebtn');
 T('bouton ? présent sur '+key,await p.locator('.aidebtn').count()===1);
 await p.click('.aidebtn');await p.waitForSelector('#aidov');
 const o=await p.evaluate(k=>{const x=AIDE.find(a=>a.k.includes(k));const d=document.querySelector('#aidl details');return {t:d.querySelector('summary').textContent,open:d.open,exp:x.t}},key);
 T('l\'aide de '+key+' s\'ouvre sur sa section',o.t===o.exp&&o.open);
 await p.keyboard.press('Escape');T('Échap ferme l\'aide',await p.locator('#aidov').count()===0)}
await p.evaluate(()=>nav('more','enc'));await p.click('.aidebtn');await p.fill('#aids','quittance');await p.waitForTimeout(100);
const vis=await p.evaluate(()=>[...document.querySelectorAll('#aidl details')].filter(d=>!d.hidden).map(d=>d.querySelector('summary').textContent));
T('la recherche filtre les sections ('+vis.join(', ')+')',vis.length>=1&&vis.length<10&&vis.includes('Déclarations'));
await p.fill('#aids','zzzzqq');T('aucun résultat affiché',await p.locator('#aidn').isVisible());
await p.click('#aidx');T('Fermer ferme l\'aide',await p.locator('#aidov').count()===0);
await p.evaluate(()=>nav('more'));await p.locator('[data-s=aide]').click();await p.waitForSelector('#aidov');
T('Plus > Mode d\'emploi ouvre la section Plus',await p.evaluate(()=>document.querySelector('#aidl details summary').textContent==='Plus'));
await p.evaluate(()=>nav('clients'));T('changer d\'écran ferme l\'aide',await p.locator('#aidov').count()===0);
await p.evaluate(()=>nav('more','ent'));await p.waitForSelector('.aidebtn');await p.evaluate(()=>{const i=document.querySelector('#m textarea,#m input:not([type=date]):not([type=checkbox]):not([type=radio])');i.value='Brouillon'});await p.click('.aidebtn');await p.keyboard.press('Escape');
T('ouvrir l\'aide ne fait pas perdre la saisie en cours',await p.evaluate(()=>[...document.querySelectorAll('#m textarea,#m input')].some(i=>i.value==='Brouillon')));
for(const f of['langues.js','lang-en.js','lang-ar.js','lang-ary.js']){const s=await (await fetch(BASE+f)).text();T('clés aide dans '+f,['aide.btn','aide.title','aide.close','aide.search','aide.fr','aide.none','aide.tr','more.aide'].every(k=>s.includes(k+(f==='langues.js'?"'":'"'))))}
for(const l of['en','ar','ary']){const r=await p.evaluate(l=>{const T=AIDE_T[l];return{n:T.length,ok:AIDE.every((x,i)=>x.t&&(T[i]===null?!!x.get:true)||true)&&AIDE.every((x,i)=>i===25?T[i]===null:(T[i]&&T[i][0]&&T[i][1]&&T[i][2].length===x.b.length&&T[i][2].every(b=>b.length===2&&b[0]&&b[1])))}},l);T('traduction '+l+' : même structure que le français',r.n===M.n&&r.ok)}
await p.evaluate(()=>setLang('en'));await p.evaluate(()=>aideOpen('more:sav'));
T('aide en anglais : section affichée traduite',await p.evaluate(()=>document.querySelector('#aidl details[open] summary').textContent==='Backup'&&document.querySelector('#aidov .mute').textContent.includes('Translation')));
await p.evaluate(()=>{document.getElementById('aidov').remove();setLang('fr')});
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
