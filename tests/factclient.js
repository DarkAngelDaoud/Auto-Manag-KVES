// Tests V2.1.16 (KVES) : fiche client, facturé en plus de l'encaissé (services, hors annulées)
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
 for(const [l,re] of [['fr',/Facturé en \d{4}/],['en',/Invoiced in \d{4}/],['ar',/المفوتر في/],['ary',/Mfawtar f/]]){const P=await mk(BASE,null,l);
  const r=await P.evaluate(()=>{const Y=yr();db.activites.push({id:'s',nom:'Conseil',cat:'services',archive:null},{id:'c',nom:'Vente',cat:'commerce',archive:null});db.clients.push({id:'k1',nom:'Client',archive:null});
   const F=(id,t,a,x)=>({id,type:'facture',annee:Y,date:Y+'-02-01',clientId:'k1',activiteId:a,total:t,statut:'emise',annule:x||null,lignes:[],numero:Y+'-'+id});
   db.documents.push(F('1',6000000,'s'),F('2',4000000,'s'),F('3',9000000,'c'),F('4',7000000,'s',{d:'x'}));return factClient('k1')});
  T(l+' : facturé = services non annulés (100 000 DH, ni commerce ni annulée)',r===10000000);
  await P.evaluate(()=>{nav('clients','fiche','k1')});await P.waitForTimeout(300);
  T(l+' : ligne « facturé » affichée avec alerte au-dessus du seuil',await P.evaluate(re=>{const x=document.body.textContent;return re.test(x)&&!!document.querySelector('.chip.warn')&&!/\bcl\.fact/.test(x)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth},re));
  await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
