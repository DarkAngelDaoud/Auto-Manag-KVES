// Tests V2.1.3 (KVES) : montants en arabe isolés gauche-droite, séparateur espace insécable ; fr/en inchangés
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
 for(const [l,exp] of [['fr',/^122\s300\sDH$/],['en',/^122,300\sDH$/],['ar',/^\u2066122[\u00a0\u202f]300\u00a0DH\u2069$/]]){
  const P=await mk(BASE,{width:390,height:844},l);
  const r=await P.evaluate(()=>({a:dh(12230000),b:dhp(122300),c:dhx(12230050)}));
  T('montant '+l+' : dh() = '+JSON.stringify(r.a),exp.test(r.a.replace(/ | /g,m=>m===' '?' ':m).replace(/ /g,' '))||exp.test(r.a));
  T('montant '+l+' : dhp() identique à dh()',r.b===r.a);
  T('montant '+l+' : dhx() deux décimales',/,50|\.50|٫50/.test(r.c)||/50/.test(r.c));
  if(l==='ar')T('ar : jamais « 122.300 »',!/122\.300/.test(r.a+r.b)&&!r.a.startsWith('DH'));
  if(l!=='ar')T(l+' : pas de caractère d\'isolation',!/[⁦⁩]/.test(r.a));
  await P.context().close()}
 {const P=await mk(BASE,{width:390,height:844},'ar');await P.evaluate(()=>nav('more','sim'));await P.waitForTimeout(300);
  T('ar : écran simulateur sans « DH 122.300 »',await P.evaluate(()=>!/DH\s*\d{1,3}\.\d{3}/.test(document.body.textContent)));await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
