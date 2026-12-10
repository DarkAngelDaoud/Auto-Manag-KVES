// Tests V2.1.12 (KVES) : darija en lettres latines (écrans principaux), repli sur le français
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
 {const src=fs.readFileSync(path.join(SRC,'langues.js'),'utf8');const L0=src.slice(0,src.indexOf('let LANG='));const G=new Function(L0.replace("'use strict';",'')+';return LANGS')();
  const ary=new Function('LANGS',fs.readFileSync(path.join(SRC,'lang-ary.js'),'utf8').replace("'use strict';",'')+';return LANGS.ary')(G);
  const ks=Object.keys(ary),vars=s=>(String(s).match(/\{\d+\}/g)||[]).sort().join(),AR=/[؀-ۿ]/;
  T('darija : au moins 150 textes traduits',ks.length>=150);
  T('darija : aucune clé inconnue du français',ks.every(k=>k in G.fr));
  T('darija : mêmes variables {0} que le français',ks.every(k=>k==='m'||vars(ary[k])===vars(G.fr[k])));
  T('darija : lettres latines uniquement (aucune écriture arabe)',ks.every(k=>!AR.test(JSON.stringify(ary[k]))));
  T('darija : aucune valeur vide',ks.every(k=>String(ary[k]).trim().length>0));
  T('darija : 12 mois',Array.isArray(ary.m)&&ary.m.length===12)}
 {const P=await mk(BASE,{width:320,height:700});
  T('sélecteur de langue : 4 boutons dont Darija, sans débordement (320 px)',await P.evaluate(()=>{nav('more','aff');return document.querySelectorAll('.langbar button').length>=4&&!!document.querySelector('[data-lang=ary]')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth}));
  await P.evaluate(()=>nav('more','aff'));await P.click('[data-lang=ary]');await P.waitForTimeout(300);
  T('choisir Darija : langue enregistrée, page de gauche à droite',await P.evaluate(()=>LANG==='ary'&&document.documentElement.dir==='ltr'&&document.documentElement.lang==='ary'&&localStorage.getItem('amk.lang')==='ary'&&document.querySelector('[data-lang=ary]').textContent==='Darija'));
  T('textes darija (onglets) et repli sur le français pour les textes absents',await P.evaluate(()=>t('tab.inv')==='L-factourat'&&t('tab.more')==='Zid'&&t('sm.warn')===LANGS.fr['sm.warn']&&!/[؀-ۿ]/.test(t('sm.warn'))));
  T('montants darija : format français, sans isolation arabe',await P.evaluate(()=>!/[⁦⁩]/.test(dh(12230000))&&/122.300.DH/.test(dh(12230000))));
  T('mois en darija latin',await P.evaluate(()=>Array.isArray(t('m'))&&t('m').length===12&&t('m')[0]==='yanayer'));
  let bad=[];for(const [n,a] of [['home'],['clients'],['inv'],['ech'],['more'],['more','enc'],['more','ent'],['more','decl'],['more','sim'],['more','prest']]){await P.evaluate(([x,y])=>{db.entreprise.nom='KVES';route.fd=null;nav(x,y)},[n,a]);await P.waitForTimeout(150);
    const r=await P.evaluate(()=>({raw:/\b(tab|pl|more|cl|fac|enc|hero|tx|sm|dc|loi)\.[a-z0-9.]+\b/.test(document.body.textContent),ovf:document.documentElement.scrollWidth>document.documentElement.clientWidth,ar:/[؀-ۿ]/.test(document.body.textContent)&&false}));if(r.raw||r.ovf)bad.push(n+'/'+(a||'')+JSON.stringify(r))}
  T('écrans principaux en darija : pas de clé brute, pas de débordement (320 px)'+(bad.length?' '+bad.join(' '):''),bad.length===0);
  await P.evaluate(()=>nav('more'));
  T('menu Plus en darija : cartes traduites',await P.evaluate(()=>[...document.querySelectorAll('.pcard .ph')].some(e=>e.textContent.trim()==='T-tasyir')));
  await P.reload();await P.waitForTimeout(500);
  T('langue darija conservée après rechargement (écran de verrouillage)',await P.evaluate(()=>document.documentElement.lang==='ary'&&document.documentElement.dir==='ltr'));
  await P.context().close()}
 {const P=await mk(BASE,{width:390,height:844},'fr');
  T('facture toujours en français quelle que soit la langue',await P.evaluate(()=>{setLang('ary');const h=invBody({numero:'2026-001',date:'2026-11-29',ent:{...db.entreprise,nom:'KVES',ice:'001234567000089'},cl:{nom:'C'},lignes:[],total:0,statut:'emise'},false);return /FACTURE/.test(h)&&/Facturé à/.test(h)}));
  await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
