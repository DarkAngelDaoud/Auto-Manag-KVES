// Tests V2.1.4 (KVES) : IF et TP facultatifs (Mon entreprise, facture, récapitulatif, instantané)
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
  await P.evaluate(()=>nav('more','ent'));await P.waitForSelector('#n_fisc');
  T('Mon entreprise : champs IF et TP présents (facultatifs)',await P.evaluate(()=>!!document.querySelector('#n_tpro')&&document.querySelector('#n_fisc').maxLength===20));
  await P.fill('#n_fisc','12345678');await P.fill('#n_tpro','98765432');await P.click('#sv');await P.waitForTimeout(500);
  T('IF et TP enregistrés dans l\'entreprise',await P.evaluate(()=>db.entreprise.fisc==='12345678'&&db.entreprise.tpro==='98765432'));
  const h=await P.evaluate(()=>invBody({numero:'2026-001',date:'2026-11-29',ent:{...db.entreprise,nom:'KVES',ice:'001234567000089'},cl:{nom:'Client'},lignes:[],total:0,statut:'emise'},false));
  T('facture : IF et TP imprimés',/IF : 12345678/.test(h)&&/TP : 98765432/.test(h));
  const h2=await P.evaluate(()=>invBody({numero:'2026-002',date:'2026-11-29',ent:{nom:'KVES',ice:'001234567000089'},cl:{nom:'Client'},lignes:[],total:0,statut:'emise'},false));
  T('ancienne facture sans IF/TP : rien d\'ajouté',!/IF :|TP :/.test(h2));
  T('pied de page contient IF et TP',await P.evaluate(()=>/IF 12345678 · TP 98765432/.test(invFoot(db.entreprise))));
  await P.evaluate(()=>nav('more','ent'));await P.waitForSelector('#n_fisc');await P.fill('#n_fisc','');await P.fill('#n_tpro','');await P.click('#sv');await P.waitForTimeout(500);
  T('champs vidés : facultatifs, enregistrement accepté',await P.evaluate(()=>db.entreprise.fisc===''&&db.entreprise.tpro===''));
  await P.context().close()}
 for(const l of ['fr','en','ar']){const P=await mk(BASE,{width:390,height:844},l);await P.evaluate(()=>nav('more','ent'));await P.waitForSelector('#n_fisc');
  T('ent '+l+' : libellés IF/TP traduits, sans clé brute, sans débordement',await P.evaluate(()=>!/ent\.f\./.test(document.body.textContent)&&/IF/.test(document.querySelector('label[for],label:has(#n_fisc)').textContent)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth));await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
