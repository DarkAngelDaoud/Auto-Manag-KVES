/* Auto Manag KVES · signé KVES · V2.1.96 : thème de fête temporaire de l'accueil et des onglets (2.1.99), choisi par la date de l'appareil. Après la dernière date, le thème habituel revient tout seul, même hors ligne. */
const FETES=[['neige','2026-12-17','2026-12-24'],['zellige','2026-12-25','2026-12-31'],['feux','2027-01-01','2027-01-10']];
// thème du jour selon la date (null hors période) ; le choix « Non » (Affichage) est propre à cet appareil
const feteJour=()=>{const d=new Date(),i=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),f=FETES.find(x=>i>=x[1]&&i<=x[2]);return f?f[0]:null};
const feteOk=()=>{try{return localStorage.getItem('amk.fete')!=='0'}catch{return true}};
const feteKey=()=>feteOk()?feteJour():null;
// accueil : logo, vœu et plafond réunis dans un même décor ; aucun chiffre ni bouton modifié
function feteHome(m){const k=feteKey(),r=document.documentElement;if(!k){delete r.dataset.fete;return}r.dataset.fete=k;
 const top=m.querySelector('.top'),hero=m.querySelector('.hero');if(!top||!hero)return;
 const d=document.createElement('div');d.className='fete';const v=document.createElement('p');v.className='fetev';v.textContent=t(k==='feux'?'fete.an':'fete.fin');m.insertBefore(d,top);d.append(top,v,hero)}
// autres onglets : le titre de l'écran prend le même décor ; les sous-écrans (saisie, factures) restent neutres
function feteTab(m){if(route.sub||route.tab==='home')return;feteRoot();const h=m.firstElementChild;if(!feteKey()||!h)return;const d=document.createElement('div');d.className='fetet';m.insertBefore(d,h);d.append(h)}
const feteCard=()=>feteJour()?`<div class="card"><b>${t('fete.t')}</b><div class="seg">${[1,0].map(x=>`<button data-fe="${x}" aria-pressed="${feteOk()===!!x}">${t(x?'fete.oui':'fete.non')}</button>`).join('')}</div><p class="mute">${t('fete.hint')}</p></div>`:'';
const feteWire=m=>m.querySelectorAll('[data-fe]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('amk.fete',b.dataset.fe)}catch{}feteRoot();viewApp()});
const feteRoot=()=>{const k=feteKey();if(k)document.documentElement.dataset.fete=k;else delete document.documentElement.dataset.fete};
// retour sur l'application après minuit : l'accueil suit la nouvelle date
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.querySelector('main[data-v]')&&(document.documentElement.dataset.fete||null)!==feteKey()){if(route.sub)feteRoot();else viewApp()}});
feteRoot();
