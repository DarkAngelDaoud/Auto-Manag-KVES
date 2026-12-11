// Tests 2.1.87 : logo auto-entrepreneur en haut à droite de chaque page des PDF et des documents imprimables. Lancés par run.js
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
const OUT=process.env.PDF_OUT||os.tmpdir();
(async()=>{
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Africa/Casablanca',acceptDownloads:true});const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));P.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await P.goto(BASE+'index.html');await P.click('#nopw');await P.waitForSelector('#rk');await P.check('#ok');await P.click('#next');await P.waitForSelector('nav');
if(await P.locator('#pwnlater').count())await P.click('#pwnlater');
T('logo embarqué (JPEG 678 x 243)',await P.evaluate(()=>typeof LOGO_AE==='object'&&LOGO_AE.w===678&&LOGO_AE.h===243&&atob(LOGO_AE.b64).slice(0,2)==='\xff\xd8'));
const mk=(id,type,num,nl,extra)=>({id,type,numero:num,date:'2026-11-20',echeance:'2026-12-20',valid:'2026-12-20',clientId:'c1',activiteId:'a1',statut:'emise',total:123456,
 ent:{nom:'Conseil Test',adresse:'12 rue des Écoles, Casablanca',ice:'001234567000089',idae:'AE123456',tva:'TVA non applicable'},
 cl:{nom:'Société Alpha',adr:'Rabat'},lignes:Array.from({length:nl},(_,i)=>({d:'Prestation numéro '+(i+1)+' : conseil, désignation assez longue pour passer à la ligne',qm:1000,p:1000})),...extra});
const docs=[mk('f1','facture','2026-001',2),mk('f3','facture','2026-003',45),mk('d1','devis','D-2026-001',3),mk('a1','avoir','A-2026-001',2,{factNum:'2026-001',factDate:'2026-11-20',motif:'Erreur'})];
for(const d of docs){
 const r=await P.evaluate(d=>{const x=pdfFacture(d);let s='';for(const c of x.bytes)s+=String.fromCharCode(c);return s},d);
 const f=path.join(OUT,'ae-'+d.id+'.pdf');fs.writeFileSync(f,Buffer.from(r,'latin1'));
 const n=+(cp.spawnSync('pdfinfo',[f]).stdout.toString().match(/Pages:\s+(\d+)/)||[])[1];
 const per=(r.match(/\/Im2 Do/g)||[]).length,res=(r.match(/\/Im2 \d+ 0 R/g)||[]).length;
 T(d.type+' '+d.numero+' : logo sur chacune des '+n+' page(s)',n>=1&&per===n&&res===n);
 const im=cp.spawnSync('pdfimages',['-list',f]).stdout.toString().split('\n').filter(l=>/\b678\s+243\b/.test(l)).length;T(d.type+' '+d.numero+' : image lisible par pdfimages ('+im+')',im===n);
 // position : en haut à droite, sous le bord, sans chevaucher le titre
 const ms=[...r.matchAll(/q ([\d.]+) 0 0 ([\d.]+) ([\d.]+) ([\d.]+) cm \/Im2 Do Q/g)].map(m=>m.slice(1).map(Number));
 T(d.type+' : zone haut-droite dans les marges',ms.every(([w,h,x,y])=>x+w<=545.3&&x>=400&&y+h<=841.89-20&&y>=740));
 const bbox=cp.spawnSync('pdftotext',['-bbox','-f','1','-l','1',f,'-']).stdout.toString();const lg=ms[0];
 const over=[...bbox.matchAll(/xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</g)].filter(m=>{const x1=+m[1],x2=+m[3],yt=841.89-+m[2],yb=841.89-+m[4];return x2>lg[2]&&x1<lg[2]+lg[0]&&yt>lg[3]&&yb<lg[3]+lg[1]}).map(m=>m[5]);
 T(d.type+' : aucun texte sous le logo en page 1'+(over.length?' ('+over.join(' ')+')':''),over.length===0);
 if(n>1){const b2=cp.spawnSync('pdftotext',['-bbox','-f','2','-l','2',f,'-']).stdout.toString();const o2=[...b2.matchAll(/xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</g)].filter(m=>{const x1=+m[1],x2=+m[3],yt=841.89-+m[2],yb=841.89-+m[4];return x2>lg[2]&&x1<lg[2]+lg[0]&&yt>lg[3]&&yb<lg[3]+lg[1]});T(d.type+' : aucun texte sous le logo en page 2',o2.length===0)}
 if(d.id==='f1')fs.copyFileSync(f,path.join(OUT,'apercu-logo-ae.pdf'));
}
// documents imprimables : logo en tête, image locale chargée
await P.evaluate(()=>{db.documents.push({id:'f9',type:'facture',numero:'2026-009',annee:2026,seq:9,date:'2026-11-20',echeance:'2026-12-20',clientId:'c1',statut:'emise',total:1000,ent:{nom:'Conseil Test',adresse:'Casablanca'},cl:{nom:'Client'},lignes:[{d:'x',qm:1000,p:1000}]});nav('inv','fiche','f9')});
await P.waitForSelector('.invoice .ae-logo');await P.waitForFunction(()=>document.querySelector('.ae-logo').complete);
T('fiche facture : logo chargé en haut à droite',await P.evaluate(()=>{const i=document.querySelector('.ae-logo'),a=document.querySelector('.invoice').getBoundingClientRect(),r=i.getBoundingClientRect();return i.naturalWidth>0&&r.right>a.right-40&&r.top<a.top+60}));
await P.evaluate(()=>nav('more','recan'));await P.waitForSelector('.invoice .ae-logo');T('récapitulatif annuel : logo présent',true);
T('fichiers du logo dans le cache hors ligne',(()=>{const s=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');return s.includes("'./logo-ae.js'")&&s.includes("'./logo-auto-entrepreneur.svg'")})());
// impression Chromium : logo dans la marge haute de chaque page
await P.evaluate(()=>{const d=db.documents.find(x=>x.id==='f9');d.lignes=Array.from({length:60},(_,i)=>({d:'Ligne '+(i+1),qm:1000,p:1000}));nav('inv','fiche','f9')});await P.waitForSelector('.invoice .ae-logo');
await P.emulateMedia({media:'print'});const pp=path.join(OUT,'ae-print.pdf');fs.writeFileSync(pp,await P.pdf({format:'A4'}));await P.emulateMedia({media:'screen'});
const np=+(cp.spawnSync('pdfinfo',[pp]).stdout.toString().match(/Pages:\s+(\d+)/)||[])[1];
// rendu de chaque page en niveaux de gris (72 dpi) : des pixels colorés/foncés doivent exister dans la marge haute à droite
let pm=0;for(let i=1;i<=np;i++){const g=cp.spawnSync('pdftoppm',['-f',''+i,'-l',''+i,'-r','72','-gray','-x','420','-y','0','-W','175','-H','56',pp]).stdout;const px=g.slice(g.length-175*56);let dark=0;for(const v of px)if(v<200)dark++;if(dark>150)pm++}
T('impression : '+np+' pages, logo dans la marge haute de chacune ('+pm+')',np>=2&&pm===np);
T('aucune erreur JS',errs.length===0||(console.log(errs),false));
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
