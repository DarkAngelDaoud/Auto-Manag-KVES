// Tests V2.1.5 (KVES) : mode de règlement par facture (virement, chèque, espèces)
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
  const B=await P.evaluate(()=>{const e={...db.entreprise,nom:'KVES',ice:'001234567000089',iban:'MA64 0000 1111'};const mk=m=>invBody({numero:'2026-001',date:'2026-11-29',ent:e,cl:{nom:'Client'},lignes:[],total:0,statut:'emise',mode:m},false);return{v:mk('vir'),c:mk('chq'),s:mk('esp'),n:mk(''),o:mk(undefined)}});
  T('virement : mode et RIB imprimés',/Mode de règlement : Virement bancaire/.test(B.v)&&/MA64 0000 1111/.test(B.v));
  T('chèque : mode imprimé, RIB masqué',/Mode de règlement : Chèque/.test(B.c)&&!/MA64 0000 1111/.test(B.c));
  T('espèces : mode imprimé, RIB masqué',/Mode de règlement : Espèces/.test(B.s)&&!/MA64 0000 1111/.test(B.s));
  T('non précisé et ancienne facture : comme avant (RIB, pas de mode)',[B.n,B.o].every(h=>!/Mode de règlement/.test(h)&&/MA64 0000 1111/.test(h)));
  await P.evaluate(()=>{db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null});db.clients.push({id:'c1',nom:'Client',ice:'',cree:nowIso(),archive:null});db.entreprise.nom='KVES';route.fd=null;nav('inv','form')}).catch(()=>{});
  await P.waitForTimeout(400);
  T('formulaire facture : liste du mode de règlement (4 choix, « Non précisé » par défaut)',await P.evaluate(()=>{const s=document.querySelector('select[data-k=mode]');return !!s&&s.options.length===4&&s.value===''}));
  await P.context().close()}
 for(const l of ['en','ar']){const P=await mk(BASE,{width:390,height:844},l);await P.evaluate(()=>{db.activites.push({id:'a1',nom:'X',cat:'services',archive:null});db.clients.push({id:'c1',nom:'C',ice:'',cree:nowIso(),archive:null});db.entreprise.nom='KVES';route.fd=null;nav('inv','form')}).catch(()=>{});await P.waitForTimeout(400);
  T('formulaire '+l+' : libellés traduits, sans clé brute',await P.evaluate(()=>{const s=document.querySelector('select[data-k=mode]');return !!s&&!/fac\.mode/.test(document.body.textContent)&&s.options[1].text!=='Virement bancaire'}));await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
