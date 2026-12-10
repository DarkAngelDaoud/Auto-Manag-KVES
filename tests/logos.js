// Tests V2.1.9 (KVES) : logos et icônes d'application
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
 {const R=SRC,rd=f=>fs.readFileSync(path.join(R,f),'utf8'),man=JSON.parse(rd('manifest.webmanifest')),sw=rd('sw.js'),sig=rd('SIGNATURE-KVES.txt');
  const png=f=>{const b=fs.readFileSync(path.join(R,f));return{w:b.readUInt32BE(16),h:b.readUInt32BE(20)}};
  T('manifeste : icônes « any » et « maskable » séparées',man.icons.some(i=>i.purpose==='any'&&i.sizes==='512x512')&&man.icons.some(i=>i.purpose==='maskable')&&!man.icons.some(i=>/any maskable/.test(i.purpose)));
  T('toutes les icônes du manifeste existent aux bonnes dimensions',man.icons.every(i=>{const d=png(i.src),n=+i.sizes.split('x')[0];return d.w===n&&d.h===n}));
  T('icône iPhone 180×180 déclarée dans index.html',png('apple-touch-icon.png').w===180&&/rel="apple-touch-icon" href="apple-touch-icon\.png"/.test(rd('index.html')));
  T('nouvelles icônes dans le cache hors ligne',['icon-maskable-512.png','apple-touch-icon.png','icon-192.png','icon-512.png','logo-kves.png','logo-kves-mark.png'].every(f=>sw.includes("'./"+f+"'")));
  T('logos et icônes dans la liste signée',['icon-maskable-512.png','apple-touch-icon.png','logo-kves.png','logo-kves-mark.png'].every(f=>new RegExp('  '+f.replace('.','\\.')+'$','m').test(sig)));
  T('logos KVES vectoriels (SVG) dans le cache hors ligne, la liste signée et utilisés à l\'accueil et dans À propos',['logo-kves.svg','logo-kves-symbole.svg'].every(f=>sw.includes("'./"+f+"'")&&new RegExp('  '+f.replace('.','\\.')+'$','m').test(sig))&&/logo-kves\.svg/.test(rd('app-noyau.js'))&&/logo-kves\.svg/.test(rd('app-vues.js'))&&/logo-kves-symbole\.svg/.test(rd('app-noyau.js')));
  T('logo haute définition (≥ 1200 px de large) et léger (< 250 Ko)',png('logo-kves.png').w>=1200&&fs.statSync(path.join(R,'logo-kves.png')).size<250000);
  T('garde-fou : aucune image de l\'application ne dépasse 250 Ko (chargement rapide, cache hors ligne léger)',fs.readdirSync(R).filter(f=>/\.(png|jpe?g|webp)$/i.test(f)).every(f=>fs.statSync(path.join(R,f)).size<250000));
  const P=await mk(BASE);await P.evaluate(()=>nav('more'));await P.waitForSelector('.pcard img');
  T('À propos : logo affiché net (taille naturelle ≥ taille affichée)',await P.evaluate(async()=>{const i=[...document.querySelectorAll('.pcard img')].filter(x=>/logo/.test(x.src));await Promise.all(i.map(x=>x.decode().catch(()=>{})));return i.length>0&&i.every(x=>x.naturalWidth>=x.clientWidth)}));
  await P.context().close()}
 T('aucune erreur JS',errs.length===0);if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
