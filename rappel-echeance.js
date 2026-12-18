/* Auto Manag KVES · signé KVES · V2.1.101 : rappel des échéances par notification (désactivé par défaut, réglage de l'appareil, aucun serveur).
   Le coffre reste fermé : seules les DATES des échéances à venir et trois phrases générales sont copiées dans le cache « amk-rappel », lu par sw.js (rappelVoir). Ni montant, ni client, ni période. */
const RAPP_C='amk-rappel',RAPP_T='amk-echeances';
const rappOk=()=>'Notification' in window&&'serviceWorker' in navigator&&'caches' in window;
const rappVeut=()=>{try{return localStorage.getItem('amk.rapp')==='1'}catch{return false}};
const rappOn=()=>rappOk()&&rappVeut()&&Notification.permission==='granted';
// échéances à venir sur un an : pas encore déclarées, ou déclarées mais pas encore payées
function rappListe(now=new Date()){const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),o=[];for(let y=t0.getFullYear()-1;y<=t0.getFullYear()+1;y++)for(const p of periods()){const d=dueDate(y,p),r=declCov(y,p);if(d>=t0&&d-t0<366*DAY&&(!r||r.statut==='declare'))o.push({annee:y,t:p,date:d})}return o.sort((a,b)=>a.date-b.date)}
async function rappMaj(){if(!db||!rappOn())return false;const d=[...new Set(rappListe().map(x=>isoOf(x.date)))],n=[t('rem.n0'),t('rem.n1'),t('rem.n7')],c=await caches.open(RAPP_C),r=await c.match('etat');let s={};if(r)try{s=(await r.json()).s||{}}catch{}
 const g={};for(const x of d)if(x in s)g[x]=s[x];await c.put('etat',new Response(JSON.stringify({d,n,s:g})));return true}
const rappDire=async()=>{try{const r=await navigator.serviceWorker.ready;if(r.active)r.active.postMessage('rappel')}catch{}};
let rappT=0,rappVu=false;
// après chaque enregistrement et à l'ouverture : les dates suivent les déclarations ; une vérification par ouverture
function rappSoon(){if(!rappOn())return;clearTimeout(rappT);rappT=setTimeout(async()=>{try{if(await rappMaj()&&!rappVu){rappVu=true;rappDire()}}catch{}},800)}
async function rappAuto(){try{const r=await navigator.serviceWorker.ready;if(!r.periodicSync)return false;await r.periodicSync.register(RAPP_T,{minInterval:12*36e5});return true}catch{return false}}
async function rappStop(){try{localStorage.removeItem('amk.rapp')}catch{}clearTimeout(rappT);rappVu=false;try{await caches.delete(RAPP_C)}catch{}try{const r=await navigator.serviceWorker.getRegistration();if(r&&r.periodicSync)await r.periodicSync.unregister(RAPP_T)}catch{}}
async function rappStart(){const p=await Notification.requestPermission();if(p!=='granted')return false;try{localStorage.setItem('amk.rapp','1')}catch{return false}await rappAuto();await rappMaj();rappVu=true;rappDire();return true}
function rappCarte(m){const on=rappOn(),ref=rappOk()&&Notification.permission==='denied',d=document.createElement('div');d.className='card';d.id='rapp';
 d.innerHTML=`<b>${t('rem.t')}</b><p>${t('rem.x')}</p>${on?`<div class="note ok" role="status" id="rappst">${t('rem.on')}</div>`:ref?`<div class="note warn" id="rappst">${t('rem.ref')}</div>`:!rappOk()?`<div class="note warn" id="rappst">${t('rem.na')}</div>`:''}${rappOk()&&!ref?`<button class="${on?'sec':''}" id="rappb">${t(on?'rem.off':'rem.go')}</button>`:''}<p class="mute">${t('rem.lim')}</p><button class="sec" id="rappics">${t('rem.ics')}</button>`;
 m.appendChild(d);const b=$('#rappb');if(b)b.onclick=async()=>{busy(b,true);holdLock();try{on?await rappStop():await rappStart()}catch{}if(db&&route.tab==='ech')nav('ech')};
 $('#rappics').onclick=()=>icsFile(rappListe(),'echeances-a-venir.ics');
 if(on)navigator.serviceWorker.ready.then(async r=>{let a=false;try{a=!!r.periodicSync&&(await r.periodicSync.getTags()).includes(RAPP_T)}catch{}const s=$('#rappst');if(!a&&s&&s.isConnected)s.textContent=t('rem.on2')}).catch(()=>{})}
