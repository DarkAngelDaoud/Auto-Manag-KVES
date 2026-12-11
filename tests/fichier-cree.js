// Tests V2.1.91 : message « Fichier créé » avec l'endroit où trouver le fichier selon l'appareil. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
const UA={and:'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',ios:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'};
const doc=num=>({id:'f1',type:'facture',numero:num,date:'2026-11-20',echeance:'2026-12-20',clientId:'c1',activiteId:'a1',statut:'emise',total:100000,ent:{nom:'Test'},cl:{nom:'Client'},lignes:[{d:'Prestation',qm:1000,p:100000}]});
(async()=>{const b=await chromium.launch();const errs=[];
const open=async(o)=>{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',acceptDownloads:true,...o});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(BASE+'index.html');await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw',PW);await p.fill('#pw2',PW);await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
 await p.evaluate(()=>{const x=document.querySelector('#pwnlater');if(x)x.click()});return{ctx,p}};
// ordinateur (Linux/Windows) : PDF de facture
let {ctx,p}=await open({});
await p.evaluate(d=>{db.documents.push(d);nav('inv','fiche','f1')},doc('2026-001'));await p.waitForSelector('#fpdf');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#fpdf')]);const name=dl.suggestedFilename();
await p.waitForSelector('#fdone');
T('PDF téléchargé et message « Fichier créé » affiché',/\.pdf$/.test(name)&&await p.textContent('#fdone .fdt')==='Fichier créé');
T('le message donne le nom exact du fichier',await p.textContent('#fdone .fdn')===name);
T('ordinateur : dossier Téléchargements et Ctrl+J',/Téléchargements/.test(await p.textContent('#fdone .fdw'))&&/Ctrl\+J/.test(await p.textContent('#fdone .fdw')));
T('message annoncé aux lecteurs d\'écran (role=status)',await p.getAttribute('#fdone','role')==='status');
T('ordinateur : pas de bouton Partager',await p.locator('#fdsh').count()===0);
await p.click('#fdok');T('OK ferme le message',await p.locator('#fdone').count()===0);
// export ICS : même message, un seul à la fois
await p.evaluate(()=>{route.xy=null;nav('more','exp')});await p.waitForSelector('#x9');
await Promise.all([p.waitForEvent('download'),p.click('#x9')]);await Promise.all([p.waitForEvent('download'),p.click('#x9')]);
T('export ICS confirmé, un seul message à la fois',await p.locator('#fdone').count()===1&&/\.ics$/.test(await p.textContent('#fdone .fdn')));
T('message masqué à l\'impression',await p.evaluate(()=>{const s=[...document.styleSheets].flatMap(x=>[...x.cssRules]).some(r=>r.media&&r.media.mediaText==='print'&&/\.fdone/.test(r.cssText));return s}));
// anglais et arabe
await p.evaluate(()=>{setLang('en')});await p.evaluate(()=>saveFile('a.csv','text/csv','x'));
T('anglais : « File created » et Downloads',await p.textContent('#fdone .fdt')==='File created'&&/Downloads/.test(await p.textContent('#fdone .fdw')));
await p.evaluate(()=>{setLang('ar')});await p.evaluate(()=>saveFile('a.csv','text/csv','x'));
T('arabe : message traduit, nom de fichier de gauche à droite',await p.textContent('#fdone .fdt')==='تم إنشاء الملف'&&await p.getAttribute('#fdone .fdn','dir')==='ltr');
await p.evaluate(()=>{setLang('fr')});await ctx.close();
// Mac
({ctx,p}=await open({userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'}));
await p.evaluate(()=>Object.defineProperty(navigator,'platform',{get:()=>'MacIntel'}));await p.evaluate(()=>saveFile('a.csv','text/csv','x'));
T('Mac : Finder et Cmd+Option+L',/Finder/.test(await p.textContent('#fdone .fdw'))&&/Cmd\+Option\+L/.test(await p.textContent('#fdone .fdw')));await ctx.close();
// Android (téléphone ou tablette)
({ctx,p}=await open({userAgent:UA.and,hasTouch:true,isMobile:true}));
await p.evaluate(()=>{navigator.canShare=()=>true;navigator.share=async()=>{window.__sh=(window.__sh||0)+1}});
await p.evaluate(()=>saveFile('auto-manag-kves-donnees.json','application/json','{}'));
T('Android : appli Fichiers > Téléchargements et notification',/Android/.test(await p.textContent('#fdone .fdw'))&&/Fichiers/.test(await p.textContent('#fdone .fdw'))&&/notification/.test(await p.textContent('#fdone .fdw')));
T('Android : bouton « Partager ou envoyer »',await p.locator('#fdsh').count()===1);
await p.click('#fdsh');await p.waitForFunction(()=>document.querySelector('#fdone .fdt')&&document.querySelector('#fdone .fdt').textContent==='Fichier partagé');
T('après partage : « Fichier partagé »',await p.evaluate(()=>window.__sh===1)&&/WhatsApp/.test(await p.textContent('#fdone .fdw')));
// partage direct du PDF depuis la fiche
await p.evaluate(d=>{db.documents.push(d);nav('inv','fiche','f1')},doc('2026-002'));await p.waitForSelector('#fsh');await p.click('#fsh');
await p.waitForFunction(()=>window.__sh===2);T('bouton Partager le PDF : « Fichier partagé » avec le nom du PDF',await p.textContent('#fdone .fdt')==='Fichier partagé'&&/\.pdf$/.test(await p.textContent('#fdone .fdn')));
await ctx.close();
// iPhone
({ctx,p}=await open({userAgent:UA.ios,hasTouch:true,isMobile:true}));await p.evaluate(()=>saveFile('a.csv','text/csv','x'));
T('iPhone : appli Fichiers et « Enregistrer dans Fichiers »',/iPhone ou iPad/.test(await p.textContent('#fdone .fdw'))&&/Enregistrer dans Fichiers/.test(await p.textContent('#fdone .fdw')));await ctx.close();
// iPad (se présente comme un Mac tactile)
({ctx,p}=await open({userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',hasTouch:true}));
await p.evaluate(()=>{Object.defineProperty(navigator,'platform',{get:()=>'MacIntel'});Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5})});await p.evaluate(()=>saveFile('a.csv','text/csv','x'));
T('iPad : reconnu comme iPhone/iPad, pas comme Mac',/iPhone ou iPad/.test(await p.textContent('#fdone .fdw')));await ctx.close();
for(const f of['langues.js','lang-en.js','lang-ar.js','lang-ary.js']){const s=await (await fetch(BASE+f)).text();T('clés fd.* dans '+f,['fd.t','fd.t.sh','fd.and','fd.ios','fd.pc','fd.mac','fd.shared','fd.share','fd.ok'].every(k=>s.includes(k+"'")||s.includes(k+'"')))}
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
