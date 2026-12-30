'use strict';
/* Auto Manag KVES · signé KVES · logique de l'application (chiffrement et stockage : securite.js ; constantes et règles : donnees.js) */
let vault=null,dek=null,db=null,lockTimer=null;
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,8);
const nowIso=()=>new Date().toISOString();


/* ---- Données et règles légales (modifiables). Montants des opérations en CENTIMES (entiers) ; règles légales en DH. ---- */
const defaultDb=()=>({v:2,params:JSON.parse(JSON.stringify(DONNEES.params)),
 activites:[],clients:[],prestations:[],taches:[],documents:[],entreprise:{nom:'',adresse:'',ice:'',idae:'',fisc:'',tpro:'',tel:'',mail:'',iban:'',tva:tf('fac.tva.def'),cond:tf('fac.cond.def')},logos:{},verifie:{},encaissements:[],depenses:[],recurrentes:[],devis:[],avoirs:[],catDep:['mat','log','trans','tel','cot','four','form','autre'].map(k=>({id:k,nom:t('dep.c.'+k)})),declarations:[],journal:[{d:nowIso(),e:t('log.create')}],lastBackup:null});
function norm(d){if(!d||typeof d!=='object'||Array.isArray(d)||!noProtoObj(d))throw new Error('corrupt');const D=defaultDb();d.v=2;for(const k of Object.keys(D))if(d[k]===undefined)d[k]=D[k];for(const k of Object.keys(D.params))if(d.params[k]===undefined)d.params[k]=D.params[k];return d}
const log=e=>db.journal.push({d:nowIso(),e});
async function persistRun(creating){const run=async()=>{const cur=await kvGet('vault');if(!cur&&!creating){viewConflict();throw new Error('conflict')}if(cur){let u;try{u=JSON.parse(cur).updated}catch{}if(u!==vault.updated){viewConflict();throw new Error('conflict')}}   // une autre fenêtre a écrit entre-temps : on n'écrase jamais
 if(typeof syncStamp==='function')syncStamp(db);const v=vault,data=await seal(dek,enc.encode(JSON.stringify(db))),updated=nowIso(),str=JSON.stringify({...v,data,updated});if(cur)await kvSet('vault.bak',cur);await kvSet('vault',str);v.data=data;v.updated=updated;vaultBytes=str.length;await lastPut(str);dirSoon();rappSoon()};
 return navigator.locks?navigator.locks.request('amk-vault',run):run()}
/* V2.1.100 : écriture refusée (stockage plein ou bloqué) : rien n'est perdu en silence. La saisie reste en mémoire et une fenêtre propose de sauvegarder, de réessayer ou d'abandonner ;
   persist() attend la réponse, donc l'écran en cours reprend normalement après une nouvelle tentative réussie (aucun doublon). */
let sf=null;
const ovStack=[];
const ovFocusables=ov=>[...ov.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.closest('[hidden]')&&(!el.closest('details:not([open])')||(el.tagName==='SUMMARY'&&el.parentElement.matches('details:not([open])')))&&(el.getClientRects().length>0||el===document.activeElement));
function ovSync(){for(let i=ovStack.length-1;i>=0;i--)if(!ovStack[i].ov.isConnected)ovStack.splice(i,1);app.inert=ovStack.length>0;ovStack.forEach((x,i)=>{x.ov.inert=i!==ovStack.length-1})}
function trapOverlay(ov,onClose,opts={}){
 const prev=opts.restore!==undefined?opts.restore:(document.activeElement&&!ov.contains(document.activeElement)?document.activeElement:null);
 const idx=ovStack.findIndex(x=>x.ov===ov);if(idx>=0){ovStack[idx].release(false)}
 const entry={ov,prev,onClose,release:null};
 const onKey=e=>{if(ovStack[ovStack.length-1]!==entry)return;
  if(e.key==='Escape'&&entry.onClose){e.preventDefault();e.stopPropagation();entry.onClose();return}
  if(e.key==='Tab'){const L=ovFocusables(ov);if(!L.length){e.preventDefault();ov.tabIndex=-1;ov.focus();return}
   const cur=document.activeElement,first=L[0],last=L[L.length-1];
   if(e.shiftKey){if(!ov.contains(cur)||cur===first||!L.includes(cur)){e.preventDefault();last.focus()}}
   else{if(!ov.contains(cur)||cur===last||!L.includes(cur)){e.preventDefault();first.focus()}}}};
 let done=false;
 entry.release=(restore=true)=>{if(done)return;done=true;document.removeEventListener('keydown',onKey,true);const i=ovStack.indexOf(entry);if(i>=0)ovStack.splice(i,1);ovSync();
  if(restore&&prev&&prev.isConnected&&!prev.disabled&&typeof prev.focus==='function'){try{prev.focus()}catch{}}};
 entry.setOnClose=fn=>{entry.onClose=fn};
 ovStack.push(entry);ovSync();document.addEventListener('keydown',onKey,true);
 const tgt=typeof opts.focus==='string'?ov.querySelector(opts.focus):opts.focus;
 if(tgt&&typeof tgt.focus==='function')tgt.focus();else{const L=ovFocusables(ov);if(L[0])L[0].focus();else{ov.tabIndex=-1;ov.focus()}}
 return entry}
async function persist(creating){try{return await persistRun(creating)}catch(e){if(creating||!db||(e&&e.message==='conflict'))throw e;return saveFail()}}
function saveFail(){if(sf)return sf.p;const s=sf={};s.p=new Promise((res,rej)=>{s.res=res;s.rej=rej});
 const ov=s.ov=document.createElement('div');ov.id='sfov';ov.className='pwnov';ov.innerHTML=`<div class="pwnbox" role="alertdialog" aria-modal="true" aria-labelledby="sft" aria-describedby="sfx"><b class="pwnt" id="sft">${t('sf.t')}</b><p id="sfx">${t('sf.x')}</p><p>${t('sf.x2')}</p><div class="note" id="sfm" role="status" hidden></div><button id="sfexp">${t('sf.exp')}</button><button class="sec" id="sfgo">${t('sf.retry')}</button><button class="link" id="sfno">${t('sf.drop')}</button></div>`;
 document.body.appendChild(ov);const trap=trapOverlay(ov,null,{focus:'#sfexp'}),q=k=>ov.querySelector(k),say=k=>{const m=q('#sfm');m.textContent=t(k);m.hidden=false},end=(restore=true)=>{sf=null;ov.remove();trap.release(restore)},drop=()=>{end(false);s.rej(new Error('conflict'))};s.drop=drop;
 q('#sfexp').onclick=async e=>{busy(e.target,true);try{const r=expV();r.data=await seal(dek,enc.encode(JSON.stringify(db)));r.updated=nowIso();saveFile('auto-manag-kves-sauvegarde-'+localIso()+'.kves','application/json',JSON.stringify(r));say('sf.done')}catch{say('se.title')}busy(e.target,false)};
 q('#sfgo').onclick=async e=>{busy(e.target,true);try{await persistRun();end(true);s.res()}catch(x){if(sf!==s)return;if(x&&x.message==='conflict')return drop();busy(e.target,false);say('sf.again')}};
 let sure=false;q('#sfno').onclick=async e=>{if(!sure){sure=true;e.target.textContent=t('sf.drop2');return}   // retour à ce qui est réellement enregistré
  try{const v=JSON.parse(await kvGet('vault')),d=norm(JSON.parse(dec.decode(await aesOpen(dek,v.data))));vault=v;db=d;if(typeof syncInit==='function')syncInit(db);drop();setTimeout(()=>{if(db)nav('home')},0)}catch{drop();lock(true)}};
 return s.p}
/* verrouillage pendant l'attente : la saisie ne peut plus être gardée, on le dit */
function saveFailLock(){if(!sf)return;sf.drop();const ov=document.createElement('div');ov.id='sfov';ov.className='pwnov';ov.innerHTML=`<div class="pwnbox" role="alertdialog" aria-modal="true" aria-describedby="sfx"><p id="sfx">${t('sf.lost')}</p><button id="sfok">${t('sf.ok')}</button></div>`;document.body.appendChild(ov);const trap=trapOverlay(ov,null,{focus:'#sfok'});ov.querySelector('#sfok').onclick=()=>{ov.remove();trap.release(false);const f=$('#upw')||$('#rkin')||$('#nopw');if(f)f.focus()}}
addEventListener('beforeunload',e=>{if(sf){e.preventDefault();e.returnValue=''}});
addEventListener('unhandledrejection',e=>{if(e.reason&&e.reason.message==='conflict')e.preventDefault()});
async function setup(pw){if(await getVault())throw new Error('exists');const raw=crypto.getRandomValues(new Uint8Array(32)),rk=newRk();vault={v:1,app:'KVES',pw:pw?await wrap(pw,PW_ITER,raw):null,rk:await wrap(normRk(rk),RK_ITER,raw)};if(!pw)vault.dk=await devWrap(raw);dek=await importDek(raw);db=defaultDb();await persist(true);return rk}
async function load(v,raw){vault=v;dek=await importDek(raw);db=norm(JSON.parse(dec.decode(await aesOpen(dek,v.data))));if(typeof syncInit==='function')syncInit(db)}
// V1.8.1 : délai croissant après 5 échecs (protection contre l'essai à la main ; le coût PBKDF2 reste la vraie barrière)
const FAIL_KEY='amk.fail',failGet=()=>{try{const o=JSON.parse(localStorage.getItem(FAIL_KEY));return o&&o.n>=0?o:{n:0,u:0}}catch{return{n:0,u:0}}},failWait=()=>Math.max(0,Math.ceil((failGet().u-Date.now())/1000)),
 failAdd=()=>{const o=failGet();o.n++;o.u=o.n>=5?Date.now()+Math.min(900,30*2**(o.n-5))*1000:0;try{localStorage.setItem(FAIL_KEY,JSON.stringify(o))}catch{}},failClr=()=>{try{localStorage.removeItem(FAIL_KEY)}catch{}};
async function unlock(pw){const w=failWait();if(w)throw{wait:w};const v=JSON.parse(await getVault());let raw;try{raw=await unwrap(pw,v.pw)}catch(e){failAdd();throw e}failClr();try{await load(v,raw)}catch{vault=null;dek=null;db=null;throw{corrupt:true}}}   // V2.1.88 : mot de passe correct mais coffre illisible : ce n'est pas un mauvais mot de passe
async function recover(rk,npw){const w=failWait();if(w)throw{wait:w};const v=JSON.parse(await getVault());let raw;try{raw=await unwrap(normRk(rk),v.rk);await load(v,raw)}catch(e){failAdd();throw e}failClr();if(npw)vault.pw=await wrap(npw,PW_ITER,raw);else{vault.pw=null;vault.dk=await devWrap(raw)}log(t('log.pwr'));await persist()}
async function changePw(old,npw){const raw=await unwrap(old,vault.pw);vault.pw=await wrap(npw,PW_ITER,raw);log(t('log.pw'));await persist()}
async function quickBackup(){const x=JSON.stringify(expV()),name=nomApp('auto-manag-kves-sauvegarde-'+localIso()+'.kves');holdLock();let shared=false;try{const f=new File([x],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Auto Manag KVES'});shared=true;fileDone(name,'share')}}catch(e){if(e&&e.name==='AbortError')return false}
 if(!shared)saveFile(name,'application/json',x);db.lastBackup=nowIso();log(t('log.bk'));await persist();bkMirror();return true}
function chart12(){const now=new Date(),a=[];for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);a.push({y:d.getFullYear(),m:d.getMonth(),v:0})}
 for(const e of db.encaissements){if(e.annule)continue;const d=pd(e.date),x=a.find(k=>k.y===d.getFullYear()&&k.m===d.getMonth());if(x)x.v+=e.montant}
 const tot=a.reduce((s,k)=>s+k.v,0);if(!tot)return'';const mx=Math.max(...a.map(k=>k.v)),W=340,bw=22,cw=W/12;
 const bars=a.map((k,i)=>{const h=Math.max(2,Math.round(k.v/mx*80)),x=Math.round(i*cw+(cw-bw)/2);return`<rect class="${i===11?'c12n':'c12'}" x="${x}" y="${88-h}" width="${bw}" height="${h}" rx="4"><title>${esc(MOIS[k.m])} ${k.y} : ${dhx(k.v)}</title></rect>`}).join(''),mo=k=>{const s=String(MOIS[k.m]).replace(/\.$/,'');return s.length<=5?s:s.slice(0,3)},lbl=a.map(k=>`<span>${esc(mo(k))}</span>`).join('');
 const best=a.reduce((p,k)=>k.v>p.v?k:p,a[0]);
 return`<div class="card" id="c12"><b>${t('c12.t')}</b><svg viewBox="0 0 ${W} 90" width="100%" height="120" preserveAspectRatio="none" role="img" aria-label="${esc(t('c12.t'))}">${bars}</svg><div class="c12m" dir="ltr" aria-hidden="true">${lbl}</div><div class="row"><span>${t('c12.tot')}</span><b>${dhx(tot)}</b></div><div class="row"><span>${t('c12.best')}</span><b>${esc(MOIS[best.m])} · ${dhx(best.v)}</b></div></div>`}
const noPw=()=>!!vault&&!vault.pw;
const expV=()=>{const r={...vault};delete r.dk;return r};
async function enablePw(npw){const raw=new Uint8Array(await crypto.subtle.exportKey('raw',dek));vault.pw=await wrap(npw,PW_ITER,raw);delete vault.dk;log(t('log.pwon'));await persist();arm()}
async function disablePw(cur){const raw=await unwrap(cur,vault.pw);vault.dk=await devWrap(raw);vault.pw=null;log(t('log.pwoff'));await persist();clearTimeout(lockTimer)}
function lock(force){if(!force&&noPw())return;if(typeof aideClose==='function')aideClose(false);if(typeof updClose==='function')updClose(false);saveFailLock();dek=null;db=null;vault=null;clearTimeout(lockTimer);route.tab='home';route.sub=null;route.arg=null;boot()}
function arm(){clearTimeout(lockTimer);if(db&&vault&&vault.pw)lockTimer=setTimeout(lock,AUTOLOCK_MS)}
['pointerdown','keydown','scroll'].forEach(e=>addEventListener(e,arm,{passive:true}));
// V1.5.3 : verrouillage dès que l'appli passe en arrière-plan (réglable)
const lockBg=()=>{try{const s=localStorage.getItem('amk.lockbg');if(s===null)return 60000;const v=+s;return v===0||v===60000||v===300000?v:60000}catch{return 60000}};
let hideAt=0,hold=0,heldAtHide=false;const holdLock=()=>{hold=Date.now()+90000};
document.addEventListener('visibilitychange',()=>{if(!db)return;
 if(document.hidden){hideAt=Date.now();heldAtHide=Date.now()<hold||!!sf;if(!heldAtHide&&lockBg()===0)lock()}
 else if(hideAt){const d=Date.now()-hideAt;hideAt=0;if(d>=(heldAtHide?AUTOLOCK_MS:lockBg()))lock()}});


/* ---- Calculs (échéances, plafonds, clients) ---- */
let MOIS=t('m');
const fmt=d=>d.getDate()+' '+MOIS[d.getMonth()]+' '+d.getFullYear();
// Nombres : en arabe, séparateur de milliers à espace fine (122 300) et montant isolé de gauche à droite, pour que « 122 300 DH » ne s'affiche pas « DH 122.300 » dans une phrase de droite à gauche.
const isAr=()=>LANG==='ar';
const NFLOC=()=>isAr()?'fr-FR':t('locale'),ltr=x=>isAr()?'\u2066'+x+'\u2069':x,SP=()=>'\u00a0';
let nf=new Intl.NumberFormat(NFLOC());
const dh=c=>ltr(nf.format(Math.round(c/100))+SP()+'DH');   // centimes -> DH
const dhp=d=>ltr(nf.format(Math.round(d))+SP()+'DH');       // DH (règles)
const yr=()=>new Date().getFullYear();
const pd=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s);return m?new Date(+m[1],+m[2]-1,+m[3]):new Date(s)};   // date locale (évite les décalages de fuseau)
const yearOf=e=>pd(e.date).getFullYear(),qOf=d=>Math.floor(pd(d).getMonth()/3)+1;
const localIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let nf2=new Intl.NumberFormat(NFLOC(),{minimumFractionDigits:2,maximumFractionDigits:2}),nfE=new Intl.NumberFormat(NFLOC(),{minimumFractionDigits:2,maximumFractionDigits:8});
const nfFr2=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}),dhxFr=c=>nfFr2.format(c/100)+' DH',nfFrE=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:8}),fmtFr=d=>d.getDate()+' '+LANGS.fr.m[d.getMonth()]+' '+d.getFullYear();   // documents : toujours en français
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=isAr()?'rtl':'ltr';MOIS=t('m');nf=new Intl.NumberFormat(NFLOC());nf2=new Intl.NumberFormat(NFLOC(),{minimumFractionDigits:2,maximumFractionDigits:2});nfE=new Intl.NumberFormat(NFLOC(),{minimumFractionDigits:2,maximumFractionDigits:8})}
function setLang(l){if(!LANGS[l])return;LANG=l;try{localStorage.setItem('amk.lang',l)}catch{}applyLang()}
const langBar=()=>`<div class="seg langbar" dir="ltr">${[['fr','Français'],['en','English'],['ar','العربية']].map(([k,n])=>`<button data-lang="${k}" aria-pressed="${LANG===k}" lang="${k}">${n}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lang]');if(!b)return;setLang(b.dataset.lang);if(typeof db!=='undefined'&&db)viewApp();else location.reload()});
applyLang();
const dhx=c=>ltr(nf2.format(c/100)+SP()+'DH');   // centimes -> DH avec décimales
// V2.1.22 : impôt EXACT, sans aucun arrondi. Unité exacte « ue » = 1e-8 DH : centimes × taux (en %, 4 décimales max) = nombre entier.
// Affichage : au moins 2 décimales, plus seulement si nécessaire (jusqu'à 8). Les montants des opérations restent en centimes.
const UE=1e8,rateK=r=>Math.round(r*1e4),dhe=m=>ltr(nfE.format(m/UE)+SP()+'DH'),dheFr=m=>nfFrE.format(m/UE)+' DH',
 muStr=m=>{const f=String(m%UE).padStart(8,'0').replace(/0+$/,'').padEnd(2,'0');return Math.floor(m/UE)+','+f},
 payMu=r=>r.mu!=null?r.mu:r.montant*1e6;   // montant payé exact ; anciennes déclarations : centimes -> ue
const normNum=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/٬/g,'');
function parseMu(s){s=normNum(s).replace(/[\s\u00a0\u202f]/g,'').replace(',','.');if(!/^\d{1,7}(\.\d{1,8})?$/.test(s))return null;const[a,b='']=s.split('.');const m=parseInt(a,10)*UE+parseInt((b+'00000000').slice(0,8),10);return m>0?m:null}
function parseCts(s){s=normNum(s).replace(/[\s\u00a0\u202f]/g,'').replace(',','.');if(!/^\d{1,8}(\.\d{1,2})?$/.test(s))return null;const[a,b='']=s.split('.');const c=parseInt(a,10)*100+parseInt((b+'00').slice(0,2),10);return c>0?c:null}
const encPeriode=(y,q)=>db.encaissements.filter(e=>!e.annule&&yearOf(e)===y&&(!q||qOf(e.date)===q));
// imp et total de taxe() sont en ue (exacts, voir UE)
/* V2.1.46 : taux par année. Une année passée garde les taux qui s'appliquaient alors (db.paramsAn[année]) ; sans entrée, les taux courants s'appliquent */
const rateY=(y,k)=>{const a=(db.paramsAn||{})[y];return a&&a[k]!=null?a[k]:db.params[k]};
function taxe(list){const ca={services:0,commerce:0},imp={services:0,commerce:0},ys=new Set();list.forEach(e=>{const c=catOf(e),y=yearOf(e);ys.add(y);ca[c]+=e.montant;imp[c]+=e.montant*rateK(rateY(y,c==='commerce'?'tauxCommerce':'taux'))});const y1=ys.size===1?[...ys][0]:yr();return{ca,imp,caTotal:ca.services+ca.commerce,total:imp.services+imp.commerce,rt:{taux:rateY(y1,'taux'),tauxCommerce:rateY(y1,'tauxCommerce')}}}
/* V2.1.42 : pénalités de retard calculées sur les dates, entiers en unités 1e-8 DH (CGI art. 184 et 208-I) */
const lcDay=s=>{const [y,m,d]=String(s).slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d)/864e5},lcDiff=(a,b)=>Math.round(lcDay(a)-lcDay(b));
function lcMonths(due,paid){const [y,m,d]=due.slice(0,10).split('-').map(Number);let k=0;for(;;){k++;const t=new Date(Date.UTC(y,m-1+k,1)),dm=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate(),lim=Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),Math.min(d,dm))/864e5;if(lcDay(paid)<=lim||k>600)return k}}
function lateCalc(o){const imp=Math.max(0,Math.round(o.imp||0)),r={jd:0,jp:0,maj:0,pct:0,min:false,amende:0,pay:0,ppct:0,mois:0};
 if(o.due&&o.filed){r.jd=lcDiff(o.filed,o.due);if(r.jd>0){r.pct=o.office?20:r.jd<=30?5:15;r.maj=Math.round(imp*r.pct/100);if(r.maj<100*UE){r.maj=100*UE;r.min=true}}}
 if(o.due&&o.paid){r.jp=lcDiff(o.paid,o.due);if(r.jp>0&&imp>0){r.mois=lcMonths(o.due,o.paid);const k=(r.jp<=30?50:100)+50+(r.mois-1)*5;r.ppct=k/10;r.pay=Math.round(imp*k/1000)}}
 if(o.incomplete)r.amende=100*UE;
 return r}
function lastDeadline(now=new Date()){const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),L=[];for(let y=t0.getFullYear()-1;y<=t0.getFullYear();y++)for(const p of periods()){const d=dueDate(y,p);if(d<=t0)L.push(d)}L.sort((a,b)=>b-a);return L[0]?isoOf(L[0]):''}
const cn=id=>(db.clients.find(c=>c.id===id)||{}).nom,an=id=>(db.activites.find(a=>a.id===id)||{}).nom;
function alertDate(d,jours){const a=new Date(d);a.setDate(a.getDate()-jours);while(a.getDay()===0||a.getDay()===6)a.setDate(a.getDate()-1);return a}
const decl=(y,q)=>db.declarations.find(d=>d.annee===y&&d.t===q);
// V1.7.1 : périodes de déclaration : trimestrielle (T1..T4) ou mensuelle (M01..M12), selon l'option (CGI art. 82 bis)
const MOIS_FR=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const periods=()=>db.params.periodicite==='M'?Array.from({length:12},(_,i)=>'M'+String(i+1).padStart(2,'0')):['T1','T2','T3','T4'];
const perMonths=T=>String(T)[0]==='M'?[+String(T).slice(1)-1,+String(T).slice(1)-1]:[(+String(T).slice(1)-1)*3,(+String(T).slice(1)-1)*3+2];
const encPer=(y,T)=>db.encaissements.filter(e=>{if(e.annule||yearOf(e)!==y)return false;if(!T)return true;const[a,b]=perMonths(T),mo=pd(e.date).getMonth();return mo>=a&&mo<=b});
const perEnd=(y,T)=>new Date(y,perMonths(T)[1]+1,0);
const monthName=(i,fr)=>{try{const s=new Intl.DateTimeFormat(fr?'fr-FR':t('locale'),{month:'long'}).format(new Date(2026,i,1));return s.charAt(0).toUpperCase()+s.slice(1)}catch{return MOIS_FR[i]}};
const perTag=(T,fr)=>String(T)[0]==='M'?monthName(+String(T).slice(1)-1,fr):T;
const perFull=(T,fr)=>String(T)[0]==='M'?'':(fr?tf:t)('ql.'+T);
const perTitle=(T,Y,fr)=>perTag(T,fr)+' '+Y+(perFull(T,fr)?' · '+perFull(T,fr):'');
// une période est « couverte » si l'autre option (mensuelle/trimestrielle) l'a déjà déclarée : évite les faux retards après un changement d'option
const declCov=(y,T)=>{const r=decl(y,T);if(r)return r;if(String(T)[0]==='M')return decl(y,'T'+Math.ceil(+String(T).slice(1)/3));const q=+String(T).slice(1);return[1,2,3].map(i=>decl(y,'M'+String((q-1)*3+i).padStart(2,'0'))).find(Boolean)};
const dueBase=(y,T)=>{if(String(T)[0]==='M')return new Date(y,+String(T).slice(1)+1,0);const e=db.params.echeances.find(x=>x.t===T),[m,d]=e.md.split('-').map(Number);return new Date(T==='T4'?y+1:y,m-1,d)};
/* V2.1.51 : report au premier jour ouvrable qui suit (CGI art. 163-I) : samedi, dimanche et fêtes nationales à date fixe */
const ouvrable=x=>{const g=x.getDay();return g!==0&&g!==6&&!FERIES_FIXES.includes(String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'))};
const dueDate=(y,T)=>{let x=dueBase(y,T);while(!ouvrable(x))x=new Date(x.getFullYear(),x.getMonth(),x.getDate()+1);return x};
function nextDeadline(now=new Date()){const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),L=[];
 for(let y=t0.getFullYear()-2;y<=t0.getFullYear()+1;y++)for(const p of periods())L.push({date:dueDate(y,p),t:p,annee:y});
 L.sort((x,y)=>x.date-y.date);const best=L.find(x=>x.date>=t0&&!declCov(x.annee,x.t))||L.find(x=>x.date>=t0);
 best.jours=Math.round((best.date-t0)/DAY);best.alerte=alertDate(best.date,db.params.alerteJours);best.actif=t0>=best.alerte;return best}
function todoDecl(now=new Date()){const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),o=[];
 for(let y=t0.getFullYear()-1;y<=t0.getFullYear();y++)for(const p of periods()){const due=dueDate(y,p),r=decl(y,p);
  if(!r){if(!declCov(y,p)&&due<t0&&t0-due<400*DAY&&(taxe(encPer(y,p)).caTotal>0||perCounts(y,p)))o.push({k:'late',annee:y,t:p})}else if(r.statut==='declare')o.push({k:'pay',annee:y,t:p,due:isoOf(due)})}
 return o}
/* V2.1.50 : contrôle de cohérence avant de déclarer une période (informatif, ne bloque rien) */
function declChecks(Y,T,today=localIso()){const L=encPer(Y,T),o=[],noact=L.filter(e=>!db.activites.some(a=>a.id===e.activiteId)).length,fut=L.filter(e=>String(e.date).slice(0,10)>today).length,g={};
 L.forEach(e=>{const k=[String(e.date).slice(0,10),e.montant,e.clientId||''].join('|');g[k]=(g[k]||0)+1});const dup=Object.values(g).filter(n=>n>1).reduce((a,n)=>a+n,0);
 if(noact)o.push({k:'ck.noact',a:[noact,rateY(Y,'taux')]});if(dup)o.push({k:'ck.dup',a:[dup]});if(fut)o.push({k:'ck.fut',a:[fut]});return o}
/* V2.1.47 : bandeau quand l'année en cours dépasse l'année de la loi de finances intégrée */
const regleFichier=y=>(window.REGLES_FICHIERS||{})[y],RK4=['taux','tauxCommerce','plafond','plafondCommerce'];
const regleAnNote=()=>yr()>REGLES_AN&&!regleFichier(yr())?`<div class="note warn">${t('rg.old',REGLES_AN,yr())}</div>`:'';
/* V2.1.52 : règles de l'année dans un fichier signé regles-AAAA.js, chargé quand il existe (hors ligne : version en cache) */
const reglesTente={};
/* seuls les fichiers listés dans la signature sont chargés (aucune requête vers un fichier absent) */
async function chargerRegles(){let txt='';try{txt=await(await fetch('SIGNATURE-KVES.txt')).text()}catch{}
 const ys=[...txt.matchAll(/ {2}regles-(\d{4})\.js\b/g)].map(m=>+m[1]).filter(y=>y<=yr()+1&&!regleFichier(y)&&!reglesTente[y]);
 for(const y of ys){reglesTente[y]=1;const s=document.createElement('script');s.src='regles-'+y+'.js';s.onload=()=>{appliqueRegles();if(db&&!route.sub&&route.tab==='home')nav('home')};s.onerror=()=>{s.remove()};document.head.appendChild(s)}appliqueRegles()}
/* même valeurs que les réglages : on note l'année comme appliquée sans rien changer ; sinon c'est une proposition à valider */
function reglesPropo(){const f=regleFichier(yr());if(!f||!db||!db.params||db.params.reglesAn===yr())return null;return Object.keys(f.params).some(k=>f.params[k]!==db.params[k])?f:null}
function appliqueRegles(){const f=regleFichier(yr());if(f&&db&&db.params&&db.params.reglesAn!==yr()&&!reglesPropo()){db.params.reglesAn=yr();persist().catch(()=>{})}}
/* les années passées qui ont des données gardent les valeurs en vigueur avant un changement (V2.1.46) */
function figerAnnees(){db.paramsAn=db.paramsAn||{};const ys=new Set([...db.encaissements.map(yearOf),...db.depenses.map(yearOf),...db.declarations.map(d=>d.annee)]);for(const y of ys)if(y<yr()&&!db.paramsAn[y]){db.paramsAn[y]={};RK4.forEach(k=>db.paramsAn[y][k]=db.params[k])}}
/* V2.1.43 : rappel de paiement précis après déclaration (date limite, puis retard et pénalité CGI art. 208-I d'après lateCalc) */
function todoNote(x,td=localIso()){const tag=perTag(x.t);if(x.k==='late')return{cls:'bad',txt:t('dc.late',tag,x.annee)};
 const left=lcDiff(x.due,td);if(left>=0)return{cls:'',txt:left===0?t('dc.topay.0',tag,x.annee,fmt(pd(x.due))):t('dc.topay.d',tag,x.annee,fmt(pd(x.due)),left)};
 const imp=taxe(encPer(x.annee,x.t)).total,c=lateCalc({imp,due:x.due,paid:td});
 return{cls:'bad',txt:c.pay>0?t('dc.paylate',tag,x.annee,-left,String(c.ppct).replace('.',','),dhe(c.pay)):t('dc.paylate.0',tag,x.annee,-left)}}
// V2.1.21 : une période échue et non déclarée est « en retard » même à zéro (déclaration obligatoire même nulle), à partir de l'inscription.
// Année d'inscription : seulement à partir de la période du premier encaissement ou de la première facture. Sans année d'inscription : comportement inchangé.
function perCounts(y,T){const a=+db.params.anneeInscription;if(!a)return false;if(y>a)return true;if(y<a)return false;
 const ds=[...db.encaissements.map(e=>e.date),...db.documents.filter(d=>d.type==='facture').map(d=>d.date)].filter(Boolean).map(d=>String(d).slice(0,10)).sort();
 return ds.length>0&&pd(ds[0])<=perEnd(y,T)}
const catOf=e=>(db.activites.find(a=>a.id===e.activiteId)||{}).cat||'services';
const caCat=cat=>db.encaissements.filter(e=>!e.annule&&yearOf(e)===yr()&&catOf(e)===cat).reduce((a,e)=>a+e.montant,0);
const encClient=id=>db.encaissements.filter(e=>!e.annule&&e.clientId===id&&yearOf(e)===yr()&&catOf(e)==='services').reduce((a,e)=>a+e.montant,0);
const factClient=id=>db.documents.filter(x=>x.type==='facture'&&!x.annule&&x.clientId===id&&x.annee===yr()&&((db.activites.find(a=>a.id===x.activiteId)||{}).cat||'services')==='services').reduce((a,x)=>a+x.total,0);
function clState(c){const s=encClient(c.id),S=db.params.seuilClient*100,pct=S?s/S*100:0;return{s,pct,over:s>S,alert:pct>=db.params.alerte}}
const paye=f=>db.encaissements.filter(e=>!e.annule&&e.factureId===f.id).reduce((s,e)=>s+e.montant,0);
const avTot=f=>(db.avoirs||[]).filter(a=>a.factureId===f.id&&a.statut!=='annulee').reduce((s,a)=>s+a.total,0);
const reste=f=>f.statut==='annulee'?0:Math.max(0,f.total-avTot(f)-paye(f));
const unpaid=(key,id)=>db.documents.filter(d=>d[key]===id&&d.type==='facture'&&d.statut!=='annulee'&&reste(d)>0);
const parseQm=s=>{s=normNum(s).replace(/[\s  ]/g,'').replace(',','.');if(!/^\d{1,6}(\.\d{1,3})?$/.test(s))return null;const q=Math.round(parseFloat(s)*1000);return q>0?q:null};
const lineCts=(qm,p)=>Math.round(qm*p/1000);
const qShow=qm=>String(qm/1000).replace('.',',');
const addDays=(iso,n)=>{const d=pd(iso);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const NU=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'];
function w99(n,fin){if(n<17)return NU[n];if(n<20)return 'dix-'+NU[n-10];
 if(n<70){const d=Math.floor(n/10),u=n%10,T=['','','vingt','trente','quarante','cinquante','soixante'][d];return u===0?T:u===1?T+' et un':T+'-'+NU[u]}
 if(n<80){const u=n-60;return u===11?'soixante et onze':'soixante-'+w99(u)}
 if(n===80)return fin?'quatre-vingts':'quatre-vingt';return 'quatre-vingt-'+w99(n-80)}
function w999(n,fin){const c=Math.floor(n/100),r=n%100;let s='';if(c)s=(c>1?NU[c]+' ':'')+'cent'+(c>1&&r===0&&fin?'s':'');if(r)s+=(s?' ':'')+w99(r,fin);return s}
function words(n){const m=Math.floor(n/1e6),k=Math.floor(n%1e6/1e3),r=n%1e3,o=[];if(m)o.push(m===1?'un million':w999(m,false)+' millions');if(k)o.push(k===1?'mille':w999(k,false)+' mille');if(r||!o.length)o.push(r?w999(r,true):'zéro');return o.join(' ')}
function lettres(cts){const d=Math.floor(cts/100),c=cts%100,big=d>=1e6&&d%1e6===0;let s='';if(d||!c)s=words(d)+(big?' de':'')+' dirham'+(d>=2?'s':'');if(c)s+=(s?' et ':'')+words(c)+' centime'+(c>=2?'s':'');return s}
const facSorted=()=>db.documents.filter(d=>d.type==='facture').sort((x,y)=>y.annee-x.annee||y.seq-x.seq);
const task=txt=>db.taches.push({id:uid(),texte:txt,date:nowIso(),fait:false});

/* ---- Interface ---- */
const logo=n=>`<img class="mk" src="logo-auto-manag.svg" width="${n}" height="${n}" alt="">`;
const brand=n=>`<div class="brand">${logo(n)}<div><b>Auto Manag</b><small>KVES</small></div></div>`;
const bigBrand=()=>`<img class="bigmk" src="logo-auto-manag.svg" alt="Auto Manag KVES" width="96" height="96"><div class="bign"><h1>Auto Manag <b>KVES</b></h1><small class="mute tagline">${t('tagline')}</small><small class="bigby">KVES Services &amp; Tech</small></div>${langBar()}`;
/* V2.1.97 : jauge horizontale du plafond (remplace l'anneau) ; repère = seuil d'alerte ; orange dès l'alerte, rouge au-delà du plafond */
function jauge(p,al){const P=Math.max(0,Math.min(p,100));return`<svg class="jauge${p>=100?' jo':p>=al?' jw':''}" width="100%" height="20" role="img" aria-label="${t('hero.aria',Math.round(p))}"><rect class="j0" y="4" width="100%" height="12" rx="6"/>${P>0?`<rect class="j1" y="4" width="${P.toFixed(2)}%" height="12" rx="6"/>`:''}<rect class="j2" x="${Math.min(al,99.5)}%" width="2" height="20"/></svg>`}
const route={tab:'home',sub:null,arg:null,f:'all',q:''};
const ic={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',clients:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.7 3.1-6 7-6s7 2.3 7 6"/>',inv:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',ech:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',more:'<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>'};
/* V2.1.109 : vibration courte à l'enregistrement d'un paiement (réglage local amk.vib, actif par défaut ; absente sur iPhone) */
const vibPeut=()=>typeof navigator.vibrate==='function',vibOn=()=>{try{return localStorage.getItem('amk.vib')!=='0'}catch{return true}},vibre=p=>{if(vibPeut()&&vibOn())try{navigator.vibrate(p)}catch{}};
const theme=()=>localStorage.getItem('amk.theme')||'auto';
function applyTheme(){const x=theme();if(x==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=x}
const show=h=>{app.innerHTML=h};
const EYE='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const pwScore=p=>{let pool=0;if(/[a-z]/.test(p))pool+=26;if(/[A-Z]/.test(p))pool+=26;if(/\d/.test(p))pool+=10;if(/[^A-Za-z0-9]/.test(p))pool+=32;return Math.min(100,Math.round(p.length*Math.log2(Math.max(pool,2))/80*100))};
const PW_COMMON=/azerty|qwerty|password|motdepasse|123456|654321|abcdef|admin|0000|1111|iloveyou|bonjour|kves/i;
const pwCheck=p=>p.length<12?'err.pw8':new Set(p).size<5||PW_COMMON.test(p)?'err.pwweak':null;
const pwLevel=p=>{const s=pwScore(p);return p.length<12||s<40||PW_COMMON.test(p)?['weak',Math.min(s,30)]:s<70?['mid',s]:['good',s]};
function meter(id){const i=$('#'+id),w=i.closest('label'),d=document.createElement('div');d.className='pwm';d.innerHTML='<b class="pwt"><i></i></b><span class="mute"></span>';w.insertAdjacentElement('afterend',d);
 const up=()=>{const[l,s]=pwLevel(i.value);d.dataset.l=l;d.querySelector('i').style.width=(i.value?Math.max(8,s):0)+'%';d.querySelector('span').textContent=i.value?t('pw.'+l):t('pw.hint')};i.addEventListener('input',up);up()}
function eyes(){document.querySelectorAll('input[type=password]:not([data-eye])').forEach(i=>{i.dataset.eye=1;const w=document.createElement('span');w.className='pwwrap';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.className='eye';b.setAttribute('aria-label',t('eye.show'));b.setAttribute('aria-pressed','false');b.innerHTML=EYE;b.onclick=()=>{const x=i.type==='password';i.type=x?'text':'password';b.setAttribute('aria-pressed',x);b.setAttribute('aria-label',t(x?'eye.hide':'eye.show'))};w.appendChild(b)})}
new MutationObserver(eyes).observe(app,{childList:true,subtree:true});
const err=m=>{const e=$('#err');e.textContent=m;e.hidden=false};
const busy=(b,on)=>{b.disabled=on;b.dataset.t=b.dataset.t||b.textContent;b.textContent=on?t('busy'):b.dataset.t};
function nav(tab,sub=null,arg=null){if(typeof aideClose==='function')aideClose(false);else document.getElementById('aidov')?.remove();route.tab=tab;route.sub=sub;route.arg=arg;viewApp();scrollTo(0,0);if(!ovStack.length){const h=$('#m h1')||$('#m');if(h){if(h.tagName==='H1'&&!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');if(h.tagName==='MAIN'&&!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');try{h.focus({preventScroll:true})}catch{}}}}
// V2.1.7 : à l'impression, le nom du document est celui de la société (pas le nom de l'application)
const docOwner=()=>(db&&db.entreprise&&db.entreprise.nom)||'Auto Manag KVES';
function printDoc(label){const old=document.title;document.title=docOwner()+(label?' · '+label:'')+'-'+lettreApp();const back=()=>{document.title=old;window.removeEventListener('afterprint',back)};window.addEventListener('afterprint',back);setTimeout(back,60000);window.print()}
function confirmBox(m,msg,okLabel,onOk){const old=$('#cfb');if(old)old.remove();const d=document.createElement('div');d.id='cfb';d.className='card';d.innerHTML=`<div class="note">${esc(msg)}</div><button class="danger" id="cfok">${esc(okLabel)}</button><button class="sec" id="cfno">${t('cancel')}</button>`;m.appendChild(d);d.scrollIntoView({block:'center'});$('#cfno').onclick=()=>d.remove();$('#cfok').onclick=async()=>{d.remove();await onOk()}}
const backBtn=(label,fn)=>`<button class="link j-start" id="bk">${esc(label)}</button>`;
const wireBack=fn=>{$('#bk').onclick=fn};

async function boot(){applyTheme();if(movOn())return viewMoved();navigator.storage&&navigator.storage.persist&&navigator.storage.persist();let v=null;try{v=await getVault()}catch{return viewStorageError()}if(v&&!okBackup(v))return viewCorrupt();if(v){const o=JSON.parse(v);if(!o.pw){if(o.dk){let raw=null;try{raw=await devOpen(o.dk)}catch{}if(raw){try{await load(o,raw)}catch{vault=null;dek=null;db=null;return viewCorrupt()}return viewApp()}}return viewLocked(true)}return viewLocked()}const bak=await bestCopy();bak?viewRestoreBak(bak):viewSetup()}
/* V2.1.88 : la copie la plus récente parmi la copie de secours du coffre (vault.bak) et les copies automatiques (amk-safe-v1) ; except : le coffre abîmé lui-même, à écarter */
async function bestCopy(except){const c=[];try{const b=await kvGet('vault.bak');if(b)c.push(b)}catch{}try{const b=await safeGet('last');if(b)c.push(b)}catch{}for(const x of await snapList()){try{c.push(await snapGet(x.k))}catch{}}let best=null,bu='';for(const s of c){if(!s||s===except||!okBackup(s))continue;const u=JSON.parse(s).updated||'';if(!best||u>bu){best=s;bu=u}}return best}
/* V2.1.88 : revenir à une copie automatique depuis l'appli ouverte : seules les données reviennent (mot de passe et clé de récupération actuels gardés) ; l'état actuel est d'abord copié */
async function snapRestore(x){const o=JSON.parse(await snapGet(x.k));const d=norm(JSON.parse(dec.decode(await aesOpen(dek,o.data))));await snapPut('avrest');db=d;log(t('log.snap',new Date(x.at).toLocaleString(t('locale'))));await persist()}
const copyDate=s=>{try{return new Date(JSON.parse(s).updated).toLocaleString(t('locale'))}catch{return'—'}};
function viewCorrupt(){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('cr.title')}</b><p>${t('cr.text')}</p><div id="crx"></div><div id="err" class="note bad" role="alert" hidden></div></div></main>`);
 (async()=>{let cur='';try{cur=await kvGet('vault')||''}catch{}const b=await bestCopy(cur);const x=$('#crx');if(!x)return;
  x.innerHTML=b?`<p>${t('rb.date',copyDate(b))}</p><button id="crok">${t('rb.yes')}</button>`:`<div class="note warn">${t('cr.none')}</div>`;
  x.insertAdjacentHTML('beforeend',`<details class="pwopt"><summary>${t('cr.file')}</summary><input type="file" id="crf" accept=".kves,application/json,text/plain"><button class="sec" id="crfgo">${t('sav.restore')}</button></details>`);
  if(b)$('#crok').onclick=async()=>{await snapPut('illisible');try{await kvSet('vault',b)}catch{return err(t('sf.rest'))}boot()};
  $('#crfgo').onclick=async()=>{const f=$('#crf').files[0];if(!f)return err(t('sav.none'));const s=(await f.text()).trim();if(!okBackup(s))return err(t('sav.invalid'));await snapPut('illisible');try{await kvSet('vault',s)}catch{return err(t('sf.rest'))}boot()}})()}
function viewConflict(){clearTimeout(lockTimer);dek=null;db=null;vault=null;show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('cf2.title')}</b><p>${t('cf2.text')}</p><button id="cfreload">${t('cf2.btn')}</button></div></main>`);$('#cfreload').onclick=boot}
function viewStorageError(){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('se.title')}</b><p>${t('se.text')}</p><button id="retry">${t('upd.retry')}</button></div></main>`);$('#retry').onclick=boot}
function viewRestoreBak(bak){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('rb.title')}</b><p>${t('rb.text')}</p><p class="mute">${t('rb.date',copyDate(bak))}</p><button id="rbok">${t('rb.yes')}</button><button class="sec" id="rbno">${t('rb.no')}</button><div id="err" class="note bad" role="alert" hidden></div></div></main>`);$('#rbok').onclick=async()=>{try{await kvSet('vault',bak)}catch{return err(t('sf.rest'))}boot()};$('#rbno').onclick=viewSetup}
// V2.1.86 : premier lancement sans mot de passe par défaut ; le mot de passe reste possible tout de suite (repli) et une fenêtre invite ensuite à l'activer (pwNudge)
function viewSetup(){if(raccNeuf())return;show(`<main class="stack16">${bigBrand()}
<div class="card"><b>${t('setup.title')}</b><p class="mute">${t('intro')}</p><p>${t('setup.nopwn')}</p><button id="nopw">${t('setup.nopw')}</button>
<details class="pwopt" id="pwopt"><summary>${t('setup.pwnow')}</summary><div class="row2 mt8p"><label>${t('setup.pw')}<input id="pw" type="password" autocomplete="new-password"></label><label>${t('setup.pw2')}<input id="pw2" type="password" autocomplete="new-password"></label><div class="note">${t('setup.warn')}</div><button class="sec" id="go">${t('setup.go')}</button></div></details>
<div id="err" class="note bad" role="alert" hidden></div></div><button class="link" id="have">${t('setup.have')}</button></main>`);$('#have').onclick=viewImportStart;$('#nopw').onclick=async e=>{busy(e.target,true);try{const rk=await setup(null);viewRecovery(rk)}catch(x){setupErr(e.target,x)}};
 meter('pw');$('#go').onclick=async e=>{const pw=$('#pw').value;{const k=pwCheck(pw);if(k)return err(t(k))}if(pw!==$('#pw2').value)return err(t('err.pwdiff'));busy(e.target,true);try{const rk=await setup(pw);viewRecovery(rk)}catch(x){setupErr(e.target,x)}}}
const setupErr=(b,x)=>{busy(b,false);err(t(x&&x.message==='exists'?'setup.exists':'sf.new'))};
// V2.1.86 : fenêtre « Sécurise ton application » tant qu'aucun mot de passe n'est actif. Plus tard : rappel dans 3 jours, puis 7, puis 30. Réglage local non sensible (amk.pwn).
const PWN_KEY='amk.pwn',pwnGet=()=>{try{const o=JSON.parse(localStorage.getItem(PWN_KEY));return o&&o.n>=0?o:{n:0,u:0}}catch{return{n:0,u:0}}},pwnSet=o=>{try{localStorage.setItem(PWN_KEY,JSON.stringify(o))}catch{}};
const pwnDue=()=>{const o=pwnGet();return noPw()&&!o.off&&Date.now()>=(o.u||0)};
function pwNudge(){setTimeout(()=>{if(!db||!pwnDue()||route.tab!=='home'||route.sub||document.getElementById('pwnov')||document.getElementById('upd')||document.getElementById('aidov'))return;
 const o=pwnGet(),ov=document.createElement('div');ov.id='pwnov';ov.className='pwnov';ov.innerHTML=`<div class="pwnbox" role="dialog" aria-modal="true" aria-labelledby="pwnt" aria-describedby="pwnx"><span class="pwnico" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span><b class="pwnt" id="pwnt">${t('pwn.t')}</b><p id="pwnx">${t('pwn.x')}</p><p class="mute">${t('pwn.n')}</p><button id="pwngo">${t('pwn.go')}</button><button class="sec" id="pwnlater">${t('pwn.later')}</button>${o.n>=1?`<button class="link" id="pwnoff">${t('pwn.off')}</button>`:''}</div>`;
 document.body.appendChild(ov);let trap=null;const close=(restore=true)=>{ov.remove();if(trap)trap.release(restore)},later=()=>{const n=o.n+1;pwnSet({n,u:Date.now()+[3,7,30][Math.min(n,3)-1]*DAY});close(true)};
 trap=trapOverlay(ov,later,{focus:'#pwngo'});$('#pwnlater').onclick=later;if($('#pwnoff'))$('#pwnoff').onclick=()=>{pwnSet({n:o.n+1,u:0,off:1});close(true)};
 $('#pwngo').onclick=()=>{pwnSet({n:o.n,u:Date.now()+DAY});close(false);nav('more','sec');const f=$('#n');if(f)f.focus()}},400)}
const BK_MAX=32*1024*1024,noProtoObj=(o,d=0)=>{if(d>24||!o||typeof o!=='object')return d<=24;if(Array.isArray(o))return o.every(x=>noProtoObj(x,d+1));for(const k of Object.getOwnPropertyNames(o)){if(k==='__proto__'||k==='constructor'||k==='prototype')return false;if(!noProtoObj(o[k],d+1))return false}return true};
const okBackup=x=>{if(typeof x!=='string'||x.length>BK_MAX)return false;try{const v=JSON.parse(x);return !!v&&typeof v==='object'&&!Array.isArray(v)&&noProtoObj(v)&&v.app==='KVES'&&v.v===1&&!!v.rk&&!!v.data}catch{return false}};
function viewImportStart(){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('rs.title')}</b><p class="mute">${t('rs.t')}</p><input type="file" id="impfile" accept=".kves,application/json,text/plain"><textarea id="imptxt" placeholder="${t('sav.ph')}" aria-label="${t('sav.ph')}"></textarea><div id="err" class="note bad" role="alert" hidden></div><button id="imp">${t('sav.restore')}</button><button class="link" id="back">${t('back')}</button></div></main>`);
 $('#back').onclick=viewSetup;$('#imp').onclick=async()=>{const f=$('#impfile').files[0];let x=$('#imptxt').value.trim();if(!x&&f){if(f.size>BK_MAX)return err(t('sav.invalid'));x=(await f.text()).trim()}if(!x)return err(t('sav.none'));if(!okBackup(x))return err(t('sav.invalid'));
  try{if(await getVault())return err(t('setup.exists'));await kvSet('vault',x);boot()}catch{err(t('sf.rest'))}}}
function viewRecovery(rk){show(`<main><h1>${t('rk.title')}</h1><p>${t('rk.text')}</p>
<div class="key" id="rk">${rk}</div><button class="sec noprint" id="print">${t('rk.copy')}</button>
<label class="noprint row-center"><input class="ico22" type="checkbox" id="ok"> ${t('rk.ok')}</label><button id="next" class="noprint" disabled>${t('continue')}</button></main>`);
 $('#ok').onchange=e=>$('#next').disabled=!e.target.checked;$('#print').onclick=async e=>{try{await navigator.clipboard.writeText(rk);e.target.textContent=t('rk.copied')}catch{const r=document.createRange();r.selectNodeContents($('#rk'));getSelection().removeAllRanges();getSelection().addRange(r);e.target.textContent=t('rk.sel')}};$('#next').onclick=()=>{arm();viewApp()}}
function viewLocked(np){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('lock.title')}</b><label>${t('lock.pw')}<input id="upw" type="password" autocomplete="current-password"></label>
<div id="err" class="note bad" role="alert" hidden></div><button id="ugo">${t('lock.title')}</button><button class="link" id="lost">${t('lock.lost')}</button>${lockBk()}${rstLink()?`<button class="link" id="wipe">${t('rs.lost')}</button>`:''}</div></main>`);
 if(rstLink())$('#wipe').onclick=()=>viewWipe(viewLocked,false);
 const go=async()=>{const b=$('#ugo');busy(b,true);try{await unlock($('#upw').value);arm();viewApp()}catch(e){if(e&&e.corrupt)return viewCorrupt();busy(b,false);const f=$('#upw');f.value='';f.focus();err(e&&e.wait?t('lock.wait',e.wait):t('lock.bad'))}};$('#ugo').onclick=go;$('#upw').onkeydown=e=>{if(e.key==='Enter')go()};
 $('#lost').onclick=()=>{show(`<main><h1>${t('rec.title')}</h1><div class="card">${np?`<div class="note">${t('rec.nopwintro')}</div>`:''}<label>${t('rec.key')}<input id="rkin" type="text" autocapitalize="characters" autocomplete="off"></label><label>${t('rec.new')}<input id="npw" type="password" autocomplete="new-password"></label> <label>${t('rec.confirm')}<input id="npw2" type="password" autocomplete="new-password"></label>${np?`<div class="note">${t('rec.nopw')}</div>`:''}
<div id="err" class="note bad" role="alert" hidden></div><button id="rgo">${t('rec.go')}</button><button class="link" id="back">${t('back')}</button></div></main>`);
  meter('npw');if(np)$('#back').hidden=true;else $('#back').onclick=()=>viewLocked();$('#rgo').onclick=async e=>{const n=$('#npw').value;if(!(np&&!n)){{const k=pwCheck(n);if(k)return err(t(k))}if(n!==$('#npw2').value)return err(t('err.pwdiff'))}busy(e.target,true);try{await recover($('#rkin').value,n||null);arm();viewApp()}catch(x){busy(e.target,false);err(x&&x.wait?t('lock.wait',x.wait):t('rec.bad'))}}}
 if(np)$('#lost').onclick()}

// V1.5.4 : ancienneté de la dernière sauvegarde (ou du début d'utilisation si aucune)
function bkInfo(){if(!db)return null;const ref=db.lastBackup||(db.journal&&db.journal[0]&&db.journal[0].d);if(!ref)return null;const days=Math.floor((Date.now()-new Date(ref))/DAY);return{days:Math.max(days,0),never:!db.lastBackup}}
function bkNote(i,btn){if(!i||i.days<(noPw()?2:3))return'';const crit=i.days>=7,txt=i.never?t('bk.nev',i.days):t(crit?'bk.crit':'bk.warn',i.days);return`<div class="note ${crit?'bad':'warn'}" role="${crit?'alert':'status'}">${txt}${btn?`<button class="sec mt8" id="bkgo">${t('bk.now')}</button>`:''}</div>`}
function bkMirror(){try{const i=bkInfo();if(i)localStorage.setItem('amk.bkd',String(i.days>=0?Date.now()-i.days*DAY:Date.now()))}catch{}}

// V1.6.0 : ouvrir une sauvegarde sans rien modifier (mot de passe ou clé de récupération)
async function peekBackup(x,secret){const v=JSON.parse(x);let raw;try{raw=await unwrap(secret,v.pw)}catch{raw=await unwrap(normRk(secret),v.rk)}const k=await importDek(raw);return{upd:v.updated,d:norm(JSON.parse(dec.decode(await aesOpen(k,v.data))))}}
const bkSumRow=(l,a)=>`<div class="row"><span>${l}</span><b>${a}</b></div>`;
const bkSum=(d,upd)=>`<div class="note ok">${t('vf.ok',upd?new Date(upd).toLocaleString(t('locale')):'—')}</div>`+bkSumRow(t('vf.cl'),d.clients.length)+bkSumRow(t('vf.fa'),d.documents.length)+bkSumRow(t('vf.en'),d.encaissements.length)+bkSumRow(t('vf.de'),d.depenses.length);
const bkName=()=>{const n=new Date(),p=x=>String(x).padStart(2,'0');return 'AutoManagKVES_'+n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate())+'_'+p(n.getHours())+'h'+p(n.getMinutes())+'.kves'};

// V1.6.2 : logo et couleur de facture
const PALETTE={bleu:'#1F4E9C',vert:'#1E7B4F',rouge:'#B3322B',orange:'#C76A12',violet:'#6A3FA0',gris:'#3A424D'};
const invFoot=e=>[e.nom,e.ice&&'ICE '+e.ice,e.idae&&'IDAE '+e.idae,e.fisc&&'IF '+e.fisc,e.tpro&&'TP '+e.tpro,e.adresse,e.tel,e.mail].filter(Boolean).join(' · ');
async function logoFromFile(file){if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>5e6)throw new Error('logo');const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('logo'));i.src=url});const nw=img.naturalWidth,nh=img.naturalHeight;if(!nw||!nh)throw new Error('logo');
  const sc=Math.min(1,480/nw,240/nh),w=Math.max(1,Math.round(nw*sc)),h=Math.max(1,Math.round(nh*sc)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
  const u=c.toDataURL('image/jpeg',0.88);if(!u.startsWith('data:image/jpeg'))throw new Error('logo');return{u,w,h}}finally{URL.revokeObjectURL(url)}}
function gcLogos(){const used=new Set([db.entreprise.logoId,...db.documents.map(d=>d.ent&&d.ent.logoId)].filter(Boolean));for(const k of Object.keys(db.logos))if(!used.has(k))delete db.logos[k]}

// V1.7.0 : alertes de radiation (loi 114-13, art. 8)
const plafG=()=>{const p=db.params;if(p.plafondGlobal>0)return p.plafondGlobal;return p.activitePrincipale==='services'?p.plafond:p.activitePrincipale==='commerce'?p.plafondCommerce:0};
const plafOf=(cat,y=yr())=>rateY(y,cat==='commerce'?'plafondCommerce':'plafond')*100;
const caCatY=(cat,y)=>db.encaissements.filter(e=>!e.annule&&yearOf(e)===y&&catOf(e)===cat).reduce((a,e)=>a+e.montant,0);
function legalAlerts(now=new Date()){const Y=now.getFullYear(),o=[],p=db.params;
 const dates=(db.journal||[]).map(j=>new Date(j.d).getFullYear()).filter(y=>y>2000),start=p.anneeInscription||(dates.length?Math.min(...dates):Y);
 const total=db.encaissements.filter(e=>!e.annule&&yearOf(e)===Y).reduce((a,e)=>a+e.montant,0);
 if(Y>start&&now.getMonth()>=9&&total<=0)o.push({k:'lg.nil',cls:now.getMonth()>=11?'bad':'warn',a:[Y]});
 for(const cat of ['services','commerce']){const pl=plafOf(cat),ca=caCatY(cat,Y),pv=caCatY(cat,Y-1),pl0=plafOf(cat,Y-1),nm=t('cat.'+cat);if(!pl)continue;
  if(ca>pl)o.push(pv>pl0?{k:'lg.cap2',cls:'bad',a:[Y-1,Y,nm]}:{k:'lg.cap1',cls:'bad',a:[Y,nm,dh(ca),dh(pl)]});
  else if(pv>pl0&&ca>0&&ca>=pl*p.alerte/100)o.push({k:'lg.capw',cls:'warn',a:[Y-1,nm,dh(ca),dh(pl)]})}
 {const pg=(plafG()||0)*100;if(!pg&&!p.plafondGlobal&&caCatY('services',Y)>0&&caCatY('commerce',Y)>0)o.push({k:'lg.cumul',cls:'warn',a:[Y]});if(pg>0){if(total>pg)o.push({k:'lg.capg',cls:'bad',a:[Y,dh(total),dh(pg)]});else if(total>=pg*p.alerte/100)o.push({k:'lg.capgw',cls:'warn',a:[Y,dh(total),dh(pg)]})}}
 return o}
const legalNotes=()=>legalAlerts().map(x=>`<div class="note ${x.cls}" role="${x.cls==='bad'?'alert':'status'}">${t(x.k,...x.a)}</div>`).join('');

// V1.8.0 : relecture des traductions (comparaison fr / en / ar, alertes automatiques, export CSV pour un relecteur)
const trRows=()=>{const F=LANGS.fr,E=LANGS.en||{},A=LANGS.ar||{},vars=s=>(String(s).match(/\{\d+\}/g)||[]).sort().join(),hasAr=s=>/[\u0600-\u06FF]/.test(s),hasLt=s=>/[A-Za-zÀ-ÿ]{3,}/.test(s),rows=[];
 for(const k of Object.keys(F)){const fr=F[k];if(typeof fr!=='string')continue;const en=E[k],ar=A[k],fl=[];
  if(typeof en!=='string')fl.push('en absent');if(typeof ar!=='string')fl.push('ar absent');
  if(typeof en==='string'){if(vars(en)!==vars(fr))fl.push('variables en');if(en===fr&&hasLt(fr)&&fr.length>12)fl.push('en identique au fr');if(fr.length>25&&(en.length>fr.length*2.2||en.length<fr.length*.3))fl.push('longueur en')}
  if(typeof ar==='string'){if(vars(ar)!==vars(fr))fl.push('variables ar');if(hasLt(fr)&&!hasAr(ar)&&fr.length>12)fl.push('ar sans arabe');if(fr.length>25&&(ar.length>fr.length*2.2||ar.length<fr.length*.3))fl.push('longueur ar')}
  rows.push({k,fr,en:en||'',ar:ar||'',fl})}
 return rows};
const trCsv=rows=>{const q=s=>'"'+String(s).replace(/"/g,'""')+'"';return '\ufeff'+['cle','fr','en','ar','alertes','statut_relecture','commentaire'].join(';')+'\r\n'+rows.map(r=>[q(r.k),q(r.fr),q(r.en),q(r.ar),q(r.fl.join(', ')),q(''),q('')].join(';')).join('\r\n')};

// V1.7.5 : simulateur impôt + droit complémentaire (CGI 73-II-B-6° ; décret 2-21-928). Estimation : tranche d'après l'impôt du trimestre x 4
const DC_GRID=[[499.99,300],[1000,390],[2500,570],[5000,720],[10000,1050],[25000,1500],[50000,2250],[Infinity,3600]];
const dcOf=annual=>{for(const[u,v]of DC_GRID)if(annual<=u)return v;return 3600};
const simRate=cat=>(cat==='commerce'?db.params.tauxCommerce:db.params.taux)/100;
const simCalc=(ca,cat)=>{const imp=ca*simRate(cat),dc=dcOf(imp*4);return{imp,dc,tot:imp+dc,net:ca-imp-dc}};
const simMin=(net,cat)=>{if(!(net>0))return 0;const lim=Math.ceil(net*3+20000);for(let ca=Math.ceil(net);ca<=lim;ca++)if(simCalc(ca,cat).net>=net)return ca;return 0};
const simMinM=(net,cat)=>{if(!(net>0))return 0;const lim=Math.ceil(net*3+20000);for(let ca=Math.ceil(net);ca<=lim;ca++)if(ca-ca*simRate(cat)>=net)return ca;return 0};
const simSteps=cat=>{const r=simRate(cat),out=[];let lo=0;DC_GRID.forEach(([u,v],i)=>{const from=i===0?0:Math.ceil(lo/4/r);out.push({from,dc:v});lo=u<1e9?(i===0?500:u):lo});return out};

// V1.7.2 : santé du coffre (taille, copie de secours, contrôle d'intégrité des données)
let vaultBytes=0,intKey='',intRes=[];
const SIZE_WARN=8*1048576,fmtBytes=n=>n<1048576?Math.max(1,Math.round(n/1024))+' '+t('u.ko'):(n/1048576).toFixed(1)+' '+t('u.mo');
function integrity(){const o=[],D=db,isD=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d/.test(x)&&!isNaN(pd(x));
 for(const k of ['clients','documents','encaissements','depenses','declarations','activites','taches']){if(!Array.isArray(D[k])){o.push({k:'ig.arr',a:[k]});continue}const ids=new Set();let dup=0;for(const x of D[k]){if(!x||typeof x!=='object'){dup++;continue}if(ids.has(x.id))dup++;ids.add(x.id)}if(dup)o.push({k:'ig.dupid',a:[k,dup]})}
 if(!Array.isArray(D.documents)||!Array.isArray(D.encaissements)||!Array.isArray(D.depenses)||!Array.isArray(D.declarations))return o;
 let badL=0,badA=0,badD=0;const nums=new Map(),docIds=new Set(D.documents.map(x=>x.id));
 for(const f of D.documents){if(f.type==='facture'){nums.set(f.numero,(nums.get(f.numero)||0)+1);const s=(f.lignes||[]).reduce((a,x)=>a+lineCts(x.qm,x.p),0);if(s!==f.total)o.push({k:'ig.tot',a:[f.numero]});if(!isD(f.date))badD++;if(f.ent&&f.ent.logoId&&!(D.logos||{})[f.ent.logoId])o.push({k:'ig.logo',a:[f.numero]})}}
 for(const[n,c]of nums)if(c>1)o.push({k:'ig.num',a:[n]});
 for(const e of D.encaissements){if(e.factureId&&!docIds.has(e.factureId))badL++;if(!Number.isSafeInteger(e.montant)||e.montant<=0)badA++;if(!isD(e.date))badD++}
 for(const e of D.depenses){if(!Number.isSafeInteger(e.montant)||e.montant<=0)badA++;if(!isD(e.date))badD++}
 if(badL)o.push({k:'ig.link',a:[badL]});if(badA)o.push({k:'ig.amt',a:[badA]});if(badD)o.push({k:'ig.date',a:[badD]});
 const dk=new Set();for(const r of D.declarations){const k=r.annee+'|'+r.t;if(dk.has(k))o.push({k:'ig.decl',a:[r.t+' '+r.annee]});dk.add(k)}
 if(D.entreprise&&D.entreprise.logoId&&!(D.logos||{})[D.entreprise.logoId])o.push({k:'ig.logo',a:['—']});
 return o}
const integ=()=>{if(intKey!==vault.updated){intRes=integrity();intKey=vault.updated}return intRes};
async function bakCheck(){try{const b=await kvGet('vault.bak');if(!b)return'hl.bak.none';const v=JSON.parse(b);await aesOpen(dek,v.data);return'hl.bak.ok'}catch{return'hl.bak.bad'}}
const iosWeb=()=>{try{return(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches}catch{return false}};
const healthNotes=()=>{const o=[],r=integ();if(sigRes&&['badsig','tampered','missing'].includes(sigRes.state))o.push(`<div class="note bad" role="alert">${t('sg.home')}</div>`);if(iosWeb())o.push(`<div class="note warn" role="status">${t('ios.hint')}</div>`);if(r.length)o.push(`<button type="button" class="note warn notego" id="hlgo">${t('hl.home',r.length)}</button>`);if(vaultBytes>SIZE_WARN)o.push(`<div class="note warn" role="status">${t('hl.big',fmtBytes(vaultBytes))}</div>`);if(dirState==='prompt')o.push(`<div class="note warn" role="status">${t('dir.paused',esc(dirName))}<button class="sec mt8" id="dirgo">${t('dir.resume')}</button></div>`);return o.join('')};
async function dirResume(){const h=await dirGet();if(h&&await dirPerm(h,true)){dirState='on';await dirWrite(h).catch(()=>{})}return dirState==='on'}

async function wipeAll(keep){const run=async()=>{await kvClear();await rappStop();try{localStorage.removeItem('amk.pwn')}catch{}if(!keep)try{['amk.theme','amk.lang','amk.rstlink','amk.fail','amk.fete','amk.fete.offset','amk.vib'].forEach(k=>localStorage.removeItem(k))}catch{}};
 if(navigator.locks)await navigator.locks.request('amk-vault',run);else await run();
 dek=null;db=null;vault=null;clearTimeout(lockTimer);location.reload()}
const lockBk=()=>{try{const v=+localStorage.getItem('amk.bkd');if(!v)return'';const d=Math.floor((Date.now()-v)/DAY);return bkNote({days:d,never:false},false)}catch{return''}};
const rstLink=()=>{try{return localStorage.getItem('amk.rstlink')!=='0'}catch{return true}};
function viewWipe(back,authed){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('rs.title')}</b><p>${t('rs.warn')}</p>${authed?`<button class="sec" id="rsb">${t('rs.bak')}</button>${vault&&vault.pw?`<label>${t('rs.pw')}<input id="rspw" type="password" autocomplete="current-password"></label>`:''}`:''}<label>${t('rs.type',t('rs.word'))}<input id="rsw" type="text" autocomplete="off" autocapitalize="characters"></label><label class="row-center"><input class="ico22" type="checkbox" id="rsk" checked> ${t('rs.keep')}</label><div id="err" class="note bad" role="alert" hidden></div><button class="danger" id="rsgo">${t('rs.go')}</button><button class="link" id="rsno">${t('cancel')}</button></div></main>`);
 $('#rsno').onclick=back;if(authed)$('#rsb').onclick=()=>saveFile('auto-manag-kves-donnees-'+localIso()+'.json','application/json',JSON.stringify(db,null,1));
 $('#rsgo').onclick=async e=>{if($('#rsw').value.trim().toUpperCase()!==t('rs.word').toUpperCase())return err(t('rs.badw'));
  if(authed&&vault&&vault.pw){try{await unwrap($('#rspw').value,vault.pw)}catch{return err(t('sec.bad'))}}
  busy(e.target,true);try{await wipeAll($('#rsk').checked)}catch{busy(e.target,false);err(t('se.title'))}}}

/* V2.1.88 : une copie automatique au premier affichage de chaque jour et à l'ouverture d'une nouvelle version (avant toute écriture par celle-ci) ; état du dossier de sauvegarde */
let snapDone=false,dirState=null,dirName='';
async function snapAuto(){if(snapDone)return;snapDone=true;try{let lv=null;try{lv=localStorage.getItem('amk.lastv')}catch{}const l=await snapList(),old=!l[0]||Date.now()-new Date(l[0].at)>=DAY;if(lv!==APP_VERSION||old)await snapPut(lv&&lv!==APP_VERSION?'maj':'jour');try{localStorage.setItem('amk.lastv',APP_VERSION)}catch{}}catch{}
 const h=await dirGet();if(!h){dirState=null;return}dirName=h.name||'';dirState=await dirPerm(h,false)?'on':'prompt';if(dirState==='on')dirWrite(h).catch(()=>{});else if(db&&!route.sub&&route.tab==='home')nav('home')}
/* V2.1.104 : en-tête commun à tous les écrans (même modèle que Coach-Mass) : logo, nom, cadenas sur l'accueil, aide ; le décor de fête s'y place */
const IC_LOCK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const entete=()=>{const h=route.tab==='home'&&!route.sub,f=route.sub?null:feteKey(),vk=f&&h&&typeof feteVoeuKey==='function'?feteVoeuKey():(f==='feux'?'fete.an':'fete.fin');return `<header class="entete${f?' deco':''}"><img class="drapeau-rca" src="drapeau-rca.svg" alt="République centrafricaine" width="24" height="16">${brand(40)}<span class="hright">${h?`<button class="iconbtn" id="hl" aria-label="${t(noPw()?'lock.set':'lock.now')}">${IC_LOCK}</button>`:''}<button class="iconbtn aidebtn" type="button" aria-label="${t('aide.btn')}"></button></span>${f&&h&&vk?`<p class="fetev">${t(vk)}</p>`:''}</header>`};
function enteteWire(){feteRoot();$('.entete .aidebtn').onclick=()=>aideOpen(aideKey());const l=$('.entete #hl');if(l)l.onclick=()=>{if(noPw())nav('more','sec');else lock()}}
function viewApp(){if(raccSuite())return;bkMirror();rappSoon();chargerRegles();snapAuto();sigCheck(sigLocal).then(r=>{const pr=sigRes&&sigRes.state;sigRes=r;if(['badsig','tampered','missing'].includes(r.state)&&pr!==r.state&&db&&!route.sub&&route.tab==='home')nav('home')}).catch(()=>{});kvGet('vault').then(x=>{vaultBytes=x?x.length:0}).catch(()=>{});feteRoot();const tabs=['home','clients','inv','ech','more'];
 show(`${entete()}<main id="m" data-v="${route.sub?'':route.tab}"></main><nav aria-label="Navigation principale">${tabs.map(k=>`<button data-tab="${k}" ${route.tab===k?'aria-current="page"':''}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg><span>${t('tab.'+k)}</span></button>`).join('')}</nav>`);
 document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>nav(b.dataset.tab));
 const m=$('#m');({home,clients:clientsView,ech,more,inv:invView})[route.tab](m);enteteWire()}
const subs={};
