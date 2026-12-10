// Tests V2.1.10 (KVES) : simulateur mensuel et bouton « logo KVES »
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
  await P.evaluate(()=>nav('more','sim'));await P.waitForSelector('#sca');
  T('simulateur trimestriel : libellé « du trimestre » et tableau des tranches',await P.evaluate(()=>/du trimestre/.test(document.body.textContent)&&!!document.querySelector('#st')&&document.querySelector('#st').children.length>0));
  await P.evaluate(()=>{db.params.periodicite='M';nav('more','sim')});await P.waitForSelector('#sca');
  T('simulateur mensuel : libellés « du mois », pas de tableau trimestriel',await P.evaluate(()=>/du mois/.test(document.body.textContent)&&/par mois/.test(document.body.textContent)&&!document.querySelector('#st')&&!/Droit complémentaire selon/.test(document.body.textContent)));
  await P.fill('#sca','100000');await P.waitForTimeout(200);
  T('mensuel : impôt 1 % = 1 000 DH, cotisation « À confirmer », reste 99 000 DH',await P.evaluate(()=>{const s=document.querySelector('#so').textContent.replace(/[\s  ]/g,'');return /1000,00DH/.test(s)&&/Àconfirmer/.test(s)&&/99000,00DH/.test(s)}));
  await P.fill('#sn','8000');await P.waitForTimeout(200);
  T('mensuel : prix minimum pour 8 000 DH nets = 8 081 DH',await P.evaluate(()=>/8[\s  ]?081/.test(document.querySelector('#sp').textContent)&&/dans le mois/.test(document.querySelector('#sp').textContent)));
  await P.selectOption('#sc','commerce');await P.fill('#sca','100000');await P.waitForTimeout(200);
  T('mensuel commerce : impôt 0,5 % = 500 DH',await P.evaluate(()=>/(^|[^\d])500,00\sDH/.test(document.querySelector('#so').textContent.replace(/[\u00a0\u202f]/g,' '))));
  await P.context().close()}
 for(const l of ['en','ar']){const P=await mk(BASE,{width:390,height:844},l);await P.evaluate(()=>{db.params.periodicite='M';nav('more','sim')});await P.waitForSelector('#sca');await P.fill('#sca','100000');await P.fill('#sn','8000');await P.waitForTimeout(200);
  T('simulateur mensuel '+l+' : traduit, sans clé brute, sans débordement',await P.evaluate(()=>!/\bsm\.[a-z.]+/.test(document.body.textContent)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth));await P.context().close()}
 {const P=await mk(BASE);await P.evaluate(()=>{db.entreprise.nom='KVES Services & Tech';nav('more','ent')});await P.waitForSelector('#lgk');
  T('Mon entreprise : bouton logo KVES présent, aucun logo au départ',await P.evaluate(()=>!db.entreprise.logoId&&!!document.querySelector('#lgk')));
  await P.click('#lgk');await until(P,()=>!!db.entreprise.logoId,null,{timeout:10000}).catch(()=>{});
  T('clic : logo KVES enregistré (chiffré) et affiché, retirable',await P.evaluate(()=>{const l=db.logos[db.entreprise.logoId];return !!l&&/^data:image\//.test(l.u)&&!!document.querySelector('#lgx')&&!!document.querySelector('.pcard img, img.logo-prev')}));
  T('la facture reprend le logo',await P.evaluate(()=>/class="inv-logo"/.test(invBody({numero:'2026-001',date:'2026-11-29',ent:{...db.entreprise,nom:'KVES'},cl:{nom:'C'},lignes:[],total:0,statut:'emise'},false))));
  await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
