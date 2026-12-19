// Tests V2.1.7 (KVES) : impression et PDF au nom de la société
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),cp=require('child_process'),crypto=require('crypto');const until=require('./attendre.js');
const SRC=path.resolve(__dirname,'..');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};const PW='Phrase-test-2026!';
const C=require(path.join(SRC,'outils','commun.js'));
const copy=()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'kves-plus-'));fs.cpSync(SRC,d,{recursive:true,filter:s=>!/[\\/](tests|node_modules|\.git)([\\/]|$)/.test(s.slice(SRC.length))});return d};
const signNode=d=>{const k=crypto.generateKeyPairSync('ed25519');const raw=k.publicKey.export({format:'der',type:'spki'}).slice(-32);fs.writeFileSync(path.join(d,'kves-automanag-cle-publique.txt'),raw.toString('base64url'));cp.execFileSync('node',[path.join(d,'outils','manifeste.js')],{cwd:d});fs.writeFileSync(path.join(d,'SIGNATURE-KVES.sig'),crypto.sign(null,fs.readFileSync(path.join(d,'SIGNATURE-KVES.txt')),k.privateKey).toString('base64url'));return raw};
const MIME={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/manifest+json','.txt':'text/plain'};
const serve=d=>new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(d,p);if(!f.startsWith(d)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))});s.listen(0,()=>r({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
const setup=async(P,u)=>{await P.goto(u+'index.html');await P.locator('#pwopt').evaluate(d=>d.open=true);await P.fill('#pw',PW);await P.fill('#pw2',PW);await P.click('#go');await P.waitForSelector('#rk');await P.check('#ok');await P.click('#next');await P.waitForSelector('nav')};
const KEYS=['enc','dep','decl','exp','ent','act','sim','loi','regles','trad','aff','sec','sav','demo','sgn','shr','lgw','lgp','lgc'];
(async()=>{const b=await chromium.launch();const errs=[];
 const mk=async(u,vp,lang)=>{const ctx=await b.newContext({viewport:vp||{width:390,height:844}});if(lang)await ctx.addInitScript(l=>{try{localStorage.setItem('amk.lang',l)}catch{}},lang);const P=await ctx.newPage();P.on('pageerror',e=>errs.push(e.message));await setup(P,u);return P};
 {const P=await mk(BASE);
  const r=await P.evaluate(()=>{const out={};db.entreprise.nom='';out.def=docOwner();db.entreprise.nom='Ma Société SARL';out.nom=docOwner();const orig=document.title;let seen=null;window.print=()=>{seen=document.title};printDoc('Facture 2026-001');out.during=seen;window.dispatchEvent(new Event('afterprint'));out.after=document.title===orig;out.orig=orig;return out});
  T('sans nom de société : « Auto Manag KVES » (aucune autre société)',r.def==='Auto Manag KVES');
  T('titre imprimé = nom de la société + document',r.during==='Ma Société SARL · Facture 2026-001-O'&&!/Auto Manag/.test(r.during));
  T('titre de la page restauré après impression',r.after);
  const pdf=await P.evaluate(()=>{const f={numero:'2026-001',date:'2026-11-29',ent:{...db.entreprise,nom:'Ma Société SARL',ice:'001234567000089'},cl:{nom:'Client'},lignes:[{d:'Audit',qm:1000,p:100000}],total:100000,statut:'emise',annule:null};const x=pdfFacture(f);const s=typeof x==='string'?x:new TextDecoder('latin1').decode(x.bytes||x.data||x);return s.slice(0,40)+'|'+(s.match(/\/Creator \([^)]*\)/)||[''])[0]});
  T('PDF : propriété Creator = nom de la société',/Creator \(Ma Société SARL\)/.test(pdf)||/Creator \(Ma Soci/.test(pdf));
  await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
