// Tests V2.1.48 : export des échéances au format calendrier (.ics). Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(BASE+'index.html');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
const Y=await p.evaluate(()=>{db.params.periodicite='T';db.params.alerteJours=7;route.xy=null;route.xq=0;nav('more','exp');return yr()});
await p.waitForSelector('#x9');
const dl=async()=>{const [d]=await Promise.all([p.waitForEvent('download'),p.click('#x9')]);const fs=require('fs');return{name:d.suggestedFilename(),txt:fs.readFileSync(await d.path(),'utf8')}};
const a=await dl(),L=a.txt.split('\r\n');
T('fichier echeances-AAAA.ics, calendrier valide',a.name==='echeances-'+Y+'-O.ics'&&L[0]==='BEGIN:VCALENDAR'&&L.includes('VERSION:2.0')&&L[L.length-2]==='END:VCALENDAR'&&L[L.length-1]==='');
T('4 événements et 4 rappels (trimestriel)',(a.txt.match(/BEGIN:VEVENT/g)||[]).length===4&&(a.txt.match(/BEGIN:VALARM/g)||[]).length===4&&(a.txt.match(/END:VEVENT/g)||[]).length===4);
const {d1,e1}=await p.evaluate(Y=>{const s=isoOf(dueDate(Y,'T1'));return{d1:s.replace(/-/g,''),e1:addDays(s,1).replace(/-/g,'')}},Y);
T('T1 : échéance 30 avril (reportée si jour non ouvrable, art. 163-I), journée entière, fin le lendemain',a.txt.includes('DTSTART;VALUE=DATE:'+d1)&&a.txt.includes('DTEND;VALUE=DATE:'+e1)&&a.txt.includes('UID:amk-'+Y+'-T1@auto-manag-kves'));
T('T1 : en 2028, le 30 avril (dimanche) et le 1er mai (férié) sont reportés au mardi 2 mai',await p.evaluate(()=>isoOf(dueDate(2028,'T1'))==='2028-05-02'));
const iso4=(await p.evaluate(Y=>isoOf(dueDate(Y,'T4')),Y)).replace(/-/g,'');T('T4 : échéance du 31 janvier de l\'année suivante, reportée si jour non ouvrable (art. 163-I)',a.txt.includes('DTSTART;VALUE=DATE:'+iso4)&&iso4.startsWith(String(Y+1)));
T('rappel 7 jours avant (délai d\'alerte des Réglages)',a.txt.includes('TRIGGER:-P7D'));
T('titre en français avec période et année',a.txt.includes('SUMMARY:Déclaration et paiement du CA ')&&a.txt.includes(' '+Y+'\r\n'));
T('mention du report art. 163-I',a.txt.includes('art. 163-I'));
await p.evaluate(()=>{db.params.periodicite='M';db.params.alerteJours=3;nav('more','exp')});await p.waitForSelector('#x9');
const m=await dl();
T('mensuel : 12 événements, rappel 3 jours, M01 à la fin février (reportée si non ouvrable)',(m.txt.match(/BEGIN:VEVENT/g)||[]).length===12&&m.txt.includes('TRIGGER:-P3D')&&m.txt.includes('DTSTART;VALUE=DATE:'+(await p.evaluate(Y=>isoOf(dueDate(Y,'M01')),Y)).replace(/-/g,'')));
await p.evaluate(()=>{route.xy=null;});
T('aucune donnée modifiée',await p.evaluate(()=>db.encaissements.length===0&&db.declarations.length===0));
for(const f of['langues.js','lang-en.js','lang-ar.js']){const s=await (await fetch(BASE+f)).text();T('clés ex.ics dans '+f,s.includes('ex.ics')&&s.includes('ex.ics.w'))}
T('aucune erreur JS/CSP',errs.length===0);if(errs.length)console.log(errs);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
