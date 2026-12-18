// Tests 2.1.100 : stockage plein ou bloqué, aucune perte silencieuse ni doublon. Lancés par run.js
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const full=on=>p.evaluate(on=>{const P=IDBObjectStore.prototype;window.__put=window.__put||P.put;P.put=on==='abort'?function(...a){const r=window.__put.apply(this,a);this.transaction.abort();return r}:on?function(){throw new DOMException('plein','QuotaExceededError')}:window.__put},on);
const saved=()=>p.evaluate(async()=>{const v=JSON.parse(await kvGet('vault'));return JSON.parse(dec.decode(await aesOpen(dek,v.data))).clients.map(c=>c.nom)}),mem=()=>p.evaluate(()=>db.clients.map(c=>c.nom));
const add=async n=>{await p.evaluate(()=>nav('clients','form'));await p.waitForSelector('#f_nom');await p.fill('#f_nom',n);await p.click('#sv')};
await p.goto(BASE+'index.html');await p.waitForSelector('#nopw');
await full(1);await p.click('#nopw');await p.waitForSelector('#err:not([hidden])');T('création : stockage plein annoncé, pas « existe déjà »',/stockage est plein/.test(await p.textContent('#err')));
await full(0);await p.click('#nopw');await p.waitForSelector('#rk');T('création possible ensuite',true);await p.check('#ok');await p.click('#next');await p.waitForSelector('#pwnov');await p.click('#pwnlater');
await add('Avant');await p.waitForFunction(()=>route.sub==='fiche');T('enregistrement normal : aucune fenêtre',!(await p.$('#sfov')));
await full(1);await add('Client A');await p.waitForSelector('#sfov');T('stockage plein : fenêtre « Pas encore enregistré »',/Pas encore enregistré/.test(await p.textContent('#sft')));
T('écran derrière bloqué : pas de second enregistrement',await p.evaluate(()=>document.querySelector('#app').inert)&&(await mem()).length===2);
T('rien de faux n\'est écrit',(await saved()).join()==='Avant');
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#sfexp')]);const bk=JSON.parse(require('fs').readFileSync(await d.path(),'utf8'));
T('sauvegarde .kves sans clé d\'appareil',/\.kves$/.test(d.suggestedFilename())&&bk.app==='KVES'&&!bk.dk);
T('la sauvegarde contient la dernière saisie',await p.evaluate(async x=>okBackup(JSON.stringify(x))&&JSON.parse(dec.decode(await aesOpen(dek,x.data))).clients.some(c=>c.nom==='Client A'),bk));
await p.click('#sfgo');await p.waitForFunction(()=>/Toujours impossible/.test(document.querySelector('#sfm').textContent));T('nouvel échec annoncé, fenêtre gardée',await p.isVisible('#sfov'));
await full(0);await p.click('#sfgo');await p.waitForFunction(()=>route.sub==='fiche');T('place libérée : enregistré une seule fois, écran suivant ouvert',(await saved()).join()==='Avant,Client A'&&!(await p.$('#sfov'))&&!(await p.evaluate(()=>document.querySelector('#app').inert)));
await full('abort');await add('Client B');await p.waitForSelector('#sfov');T('écriture annulée par le navigateur : détectée aussi',true);
await p.click('#sfno');T('abandon : demande une confirmation',await p.isVisible('#sfov')&&/Confirmer/.test(await p.textContent('#sfno')));
await full(0);await p.click('#sfno');await p.waitForFunction(()=>!document.querySelector('#sfov')&&route.tab==='home');T('abandon : mémoire revenue à ce qui est enregistré',(await mem()).join()==='Avant,Client A');
await add('Client C');await p.waitForFunction(()=>route.sub==='fiche');T('on peut enregistrer ensuite, sans conflit',(await saved()).join()==='Avant,Client A,Client C');
// deux écritures refusées en même temps : une seule fenêtre, les deux aboutissent
await full(1);await p.evaluate(()=>{window.__n=0;persist().then(()=>window.__n++);persist().then(()=>window.__n++)});await p.waitForSelector('#sfov');await p.waitForTimeout(300);T('une seule fenêtre à la fois',(await p.$$('#sfov')).length===1);
await full(0);await p.click('#sfgo');await p.waitForFunction(()=>window.__n===2);T('toutes les demandes en attente aboutissent',true);
// verrouillage pendant l'attente
await p.evaluate(()=>enablePw('Phrase-test-2026!'));await full(1);await add('Client D');await p.waitForSelector('#sfov');await p.evaluate(()=>lock());await p.waitForSelector('#sfok');
T('verrouillage : la perte est dite',/n'a pas été gardée/.test(await p.textContent('#sfx'))&&await p.evaluate(()=>db===null));await full(0);await p.click('#sfok');await p.fill('#upw','Phrase-test-2026!');await p.click('#ugo');await p.waitForSelector('nav');T('déverrouillage : données enregistrées intactes',(await mem()).join()==='Avant,Client A,Client C');
// langues : textes présents
T('textes présents dans les 4 langues',await p.evaluate(()=>['sf.t','sf.x','sf.x2','sf.exp','sf.done','sf.retry','sf.again','sf.drop','sf.drop2','sf.lost','sf.ok','sf.new','sf.rest'].every(k=>t(k)&&t(k)!==k)));
T('numéro 2.1.100 reconnu plus récent que 2.1.99',await p.evaluate(()=>newer('2.1.100','2.1.99')&&!newer('2.1.99','2.1.100')));
T('aucune erreur JS inattendue ('+errs.join(' | ')+')',errs.filter(m=>!/conflict/.test(m)).length===0);
console.log(ok+' OK, '+ko+' échecs');await b.close();process.exit(ko?1:0)})();
