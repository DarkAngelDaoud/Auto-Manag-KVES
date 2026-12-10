// Tests V2.1.6 (KVES) : prestations enregistrées et client de passage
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
  await P.evaluate(()=>{db.entreprise.nom='KVES';db.entreprise.ice='001234567000089';db.activites.push({id:'a1',nom:'Conseil',cat:'services',archive:null});nav('more','prest')});
  await P.waitForSelector('#p_nom');
  T('écran Prestations : vide au départ',await P.evaluate(()=>db.prestations.length===0&&/Aucune prestation/.test(document.body.textContent)));
  await P.fill('#p_nom','Audit informatique');await P.click('#sv');
  T('désignation sans prix refusée',await P.evaluate(()=>!document.querySelector('#err').hidden&&db.prestations.length===0));
  await P.fill('#p_prix','1500,50');await P.selectOption('#p_act','a1');await P.click('#sv');await P.waitForTimeout(400);
  T('prestation enregistrée (centimes, activité)',await P.evaluate(()=>db.prestations.length===1&&db.prestations[0].prix===150050&&db.prestations[0].act==='a1'&&db.prestations[0].nom==='Audit informatique'));
  await P.evaluate(()=>{route.fd=null;nav('inv','form')});await P.waitForSelector('select[data-pr]');
  await P.selectOption('select[data-pr="0"]',{index:1});await P.waitForTimeout(300);
  T('choisir la prestation remplit désignation et prix (modifiables)',await P.evaluate(()=>{const d=document.querySelector('[data-l=d]'),p=document.querySelector('[data-l=p]');return d.value==='Audit informatique'&&p.value==='1500,50'}));
  T('sans client enregistré : formulaire accessible, option « Client de passage »',await P.evaluate(()=>{const s=document.querySelector('select[data-k=cl]');return !!s&&s.value==='_p'&&!!document.querySelector('input[data-k=pn]')}));
  await P.fill('input[data-k=pn]','M. Alami');
  const r=await P.evaluate(()=>{route.fd.date=localIso();const x=facDraft(route.fd);return x.f?{n:x.f.cl.nom,id:x.f.clientId,ice:x.f.cl.ice,tot:x.f.total,e:null}:{e:x.e}});
  T('facture client de passage : nom saisi, sans fiche, total correct',r.n==='M. Alami'&&r.id===null&&r.tot===150050);
  const r2=await P.evaluate(()=>{const F={...route.fd,pn:''};const x=facDraft(F);return x.f&&x.f.cl.nom});
  T('client de passage sans nom : « Client de passage »',r2==='Client de passage');
  await P.evaluate(()=>nav('more','prest'));await P.waitForSelector('[data-d]');await P.click('[data-d]');await P.waitForSelector('#cfb');
  await P.click('#cfok');await P.waitForTimeout(400);
  T('suppression confirmée de la prestation',await P.evaluate(()=>db.prestations.length===0));
  await P.context().close()}
 for(const l of ['en','ar']){const P=await mk(BASE,{width:390,height:844},l);await P.evaluate(()=>nav('more','prest'));await P.waitForSelector('#p_nom');
  T('prestations '+l+' : traduit, sans clé brute, sans débordement',await P.evaluate(()=>!/\b(pr|fac|more)\.[a-z.]+/.test(document.body.textContent)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth));await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
