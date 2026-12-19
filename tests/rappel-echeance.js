// Tests 2.1.101 : rappel des échéances par notification. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const errs=[];
const go=async(perm,opt)=>{const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,...opt});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(v=>{localStorage.setItem('amk.pwn','{"off":1}');window.__p=v==='accord'?'default':v;if(v==='absent'){delete window.Notification;return}Object.defineProperty(Notification,'permission',{configurable:true,get:()=>window.__p});Notification.requestPermission=async()=>{window.__d=(window.__d||0)+1;window.__p=v==='accord'?'granted':'denied';return window.__p}},perm);
 await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');await p.click('#nopw');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');return p};
const p=await go('accord');const sw=p.context().serviceWorkers()[0]||await p.context().waitForEvent('serviceworker');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));
await sw.evaluate(()=>{self.__n=[];self.registration.showNotification=async(t,o)=>{self.__n.push({t,b:o.body,s:o.silent})}});
const etat=()=>p.evaluate(async()=>{if(!await caches.has('amk-rappel'))return null;const r=await(await caches.open('amk-rappel')).match('etat');return r?r.text():null});
await p.evaluate(()=>nav('ech'));T('désactivé par défaut, rien d\'écrit, aucune demande d\'autorisation',await p.isVisible('#rappb')&&(await p.textContent('#rappb'))==='Activer le rappel'&&await etat()===null&&!(await p.evaluate(()=>window.__d)));
await p.evaluate(async()=>{db.clients.push({id:'c',nom:'ClientSecret',cree:nowIso()});db.encaissements.push({id:'e',date:localIso(),montant:123456,annule:null,cat:'services',clientId:'c'});await persist()});
await p.click('#rappb');await p.waitForFunction(()=>/Désactiver/.test((document.querySelector('#rappb')||{}).textContent||''));T('activé après accord',await p.evaluate(()=>window.__d===1&&rappOn()));
await p.waitForFunction(()=>/seulement quand tu ouvres/.test(document.querySelector('#rappst').textContent));T('navigateur sans vérification en arrière-plan : c\'est dit',true);
const e0=await etat(),o=JSON.parse(e0);T('hors du coffre : seulement des dates et trois phrases',Object.keys(o).sort().join()==='d,n,s'&&o.d.length>=4&&o.d.every(x=>/^\d{4}-\d\d-\d\d$/.test(x))&&o.n.length===3&&!/ClientSecret|1234|T[1-4]/.test(e0));
T('mêmes dates que l\'application',await p.evaluate(d=>rappListe().map(x=>isoOf(x.date)).join()===d.join()&&isoOf(nextDeadline().date)===d[0],o.d));
// déroulé : chaque étape une seule fois
await sw.evaluate(async()=>{await(await caches.open('amk-rappel')).put('etat',new Response(JSON.stringify({d:['2027-02-01','2027-04-30'],n:['JOUR','VEILLE','AVANT'],s:{}})));self.__n=[]});
const voir=d=>sw.evaluate(async d=>{const n=self.__n.length;await rappelVoir(new Date(d));return self.__n.slice(n).map(x=>x.b+(x.s?' muet':'')).join()},d);
for(const [d,v,n] of [['2027-01-24T10:00:00','','8 jours avant : rien'],['2027-01-25T10:00:00','AVANT','7 jours avant'],['2027-01-25T20:00:00','','pas deux fois'],['2027-01-28T10:00:00','','4 jours avant : déjà prévenu'],['2027-01-31T10:00:00','VEILLE','la veille'],['2027-02-01T06:00:00','JOUR muet','le jour même, sans son avant 8 h'],['2027-02-01T18:00:00','','pas deux fois le jour même'],['2027-02-02T10:00:00','','après : rien'],['2027-04-29T10:00:00','VEILLE','étape sautée par le téléphone : la suivante rattrape']])T(d+' : '+n,await voir(d)===v);
await sw.evaluate(async()=>{await(await caches.open('amk-rappel')).put('etat',new Response('{abîmé'))});T('repère abîmé : aucune erreur, aucune notification',await voir('2027-01-31T10:00:00')==='');
// suivi des déclarations
const r=await p.evaluate(async()=>{const x=nextDeadline(),k=isoOf(x.date),L=()=>rappListe().some(y=>isoOf(y.date)===k);const a=L();db.declarations.push({annee:x.annee,t:x.t,statut:'declare',dateDecl:localIso()});const c=L();db.declarations[0].statut='paye';const d=L();await persist();return[a,c,d,k]});
T('déclarée mais pas payée : rappel gardé ; payée : retiré',r[0]&&r[1]&&!r[2]);await p.waitForTimeout(1300);T('les dates suivent l\'enregistrement',!JSON.parse(await etat()).d.includes(r[3]));
await p.evaluate(()=>nav('ech'));const [d]=await Promise.all([p.waitForEvent('download'),p.click('#rappics')]);const ics=require('fs').readFileSync(await d.path(),'utf8');
T('calendrier : échéances à venir, mêmes identifiants que les Exports',d.suggestedFilename()==='echeances-a-venir-O.ics'&&(ics.match(/BEGIN:VEVENT/g)||[]).length===await p.evaluate(()=>rappListe().length)&&/UID:amk-\d{4}-T\d@auto-manag-kves/.test(ics)&&!/undefined/.test(ics));
await p.click('#rappb');await p.waitForFunction(()=>/Activer le rappel/.test((document.querySelector('#rappb')||{}).textContent||''));T('désactivé : dates effacées',await etat()===null&&!(await p.evaluate(()=>localStorage.getItem('amk.rapp'))));
await p.evaluate(()=>persist());await p.waitForTimeout(1200);T('désactivé : plus rien n\'est réécrit',await etat()===null);
for(const l of ['fr','en','ar','ary'])for(const w of [320,390]){await p.setViewportSize({width:w,height:844});const x=await p.evaluate(l=>{setLang(l);nav('ech');return document.documentElement.scrollWidth<=innerWidth&&!/rem\./.test(document.querySelector('#rapp').textContent)},l);if(!x)T(l+' '+w+' px',false)}T('4 langues, 320 et 390 px : sans débordement',true);
const q=await go('refus');await q.evaluate(()=>nav('ech'));await q.click('#rappb');await q.waitForSelector('#rappst');T('refus : expliqué, rien d\'activé',/bloquées/.test(await q.textContent('#rappst'))&&!(await q.$('#rappb'))&&!(await q.evaluate(()=>localStorage.getItem('amk.rapp'))));
const n=await go('absent');await n.evaluate(()=>nav('ech'));T('navigateur sans notifications : calendrier proposé',/n'affiche pas/.test(await n.textContent('#rappst'))&&await n.isVisible('#rappics'));
T('aucune erreur JS ('+errs.join(' | ')+')',errs.length===0);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
