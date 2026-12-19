/* Auto Manag KVES · signé KVES · V2.1.102 : déménagement vers une adresse propre à l'application.
   L'ancienne adresse est partagée avec les autres applis KVES : effacer les données de l'une effaçait toutes les autres. Rien ne part tout seul : la personne sauvegarde, restaure là-bas, compare, puis confirme.
   Après « J'ai déménagé », l'ancienne appli ne s'ouvre plus en saisie (aucune écriture du coffre) ; ses données restent intactes et téléchargeables, et on peut revenir en arrière. */
const movUrl=u=>location.origin===new URL(u).origin;
const movOld=()=>movUrl(OLD_URL)&&!movUrl(NEW_URL),movNew=()=>movUrl(NEW_URL)&&!movUrl(OLD_URL);
const movOn=()=>{try{return movOld()&&!!localStorage.getItem('amk.moved')}catch{return false}};
const movLien=c=>`<a class="btn ${c||''}" href="${NEW_URL}" target="_blank" rel="noopener">${t('mv.open')}</a>`;
// chiffres à comparer des deux côtés ; sans date, car une restauration avec la clé de récupération en inscrit une nouvelle
const movSum=d=>{const tot=l=>l.filter(x=>!x.annule).reduce((s,x)=>s+(x.montant||0),0);return`<div id="mvsum">`+bkSumRow(t('vf.cl'),d.clients.length)+bkSumRow(t('vf.fa'),d.documents.length)+bkSumRow(t('vf.en'),d.encaissements.length)+bkSumRow(t('mv.te'),dhx(tot(d.encaissements)))+bkSumRow(t('vf.de'),d.depenses.length)+bkSumRow(t('mv.td'),dhx(tot(d.depenses)))+`</div>`};
// écran Sauvegarde : entrée du déménagement (ancienne adresse) ou chiffres de contrôle (nouvelle adresse)
function movCarte(m){if(!movOld()&&!movNew())return;const d=document.createElement('div');d.className='card';d.id='mvc';
 d.innerHTML=movOld()?`<b>${t('mv.t')}</b><p>${t('mv.why')}</p><button class="sec" id="mvgo">${t('mv.go')}</button>`:`<b>${t('mv.chk')}</b><p class="mute">${t('mv.chkx')}</p>${movSum(db)}`;
 m.insertBefore(d,$('#dirc'));if($('#mvgo'))$('#mvgo').onclick=()=>nav('more','dem')}
subs.dem=m=>{if(!movOld())return nav('more','sav');
 m.innerHTML=`${backBtn(t('back'))}<h1>${t('mv.t')}</h1><div class="note">${t('mv.safe')}</div>
<div class="card"><b>1. ${t('mv.s1')}</b><p>${t('mv.s1x')}</p>${noPw()?`<div class="note warn">${t('mv.rk')}</div><button class="sec" id="mvsec">${t('more.sec')}</button>`:''}<button id="mvbk">${t('mv.bk')}</button><div class="note ok" id="mvbko" role="status" hidden>${t('mv.bko')}</div></div>
<div class="card"><b>2. ${t('mv.s2')}</b><p>${t('mv.s2x')}</p>${movLien('sec')}</div>
<div class="card"><b>3. ${t('mv.s3')}</b><p>${t('mv.s3x')}</p>${movSum(db)}</div>
<div class="card"><b>4. ${t('mv.s4')}</b><p>${t('mv.s4x')}</p><label class="check-row"><input class="ico22" type="checkbox" id="mvok"> ${t('mv.same')}</label><button id="mvdone" disabled>${t('mv.done')}</button></div>`;
 wireBack(()=>nav('more','sav'));if($('#mvsec'))$('#mvsec').onclick=()=>nav('more','sec');
 $('#mvbk').onclick=async e=>{busy(e.target,true);holdLock();try{saveFile(bkName(),'application/json',JSON.stringify(expV()));$('#mvbko').hidden=false}catch{}busy(e.target,false)};
 $('#mvok').onchange=e=>{$('#mvdone').disabled=!e.target.checked};
 $('#mvdone').onclick=async e=>{busy(e.target,true);try{localStorage.setItem('amk.moved',nowIso())}catch{return busy(e.target,false)}await rappStop();lock(true)}};
// ancienne adresse, après le déménagement
function viewMoved(){show(`<main class="stack16">${bigBrand()}<div class="card"><b>${t('mv.mt')}</b><p>${t('mv.mx')}</p>${movLien()}<p class="mute">${t('mv.mi')}</p></div><div class="card"><p class="mute">${t('mv.mk')}</p><button class="sec" id="mvbk2">${t('mv.bk')}</button><button class="link" id="mvno">${t('mv.no')}</button><div id="err" class="note bad" role="alert" hidden></div></div></main>`);
 $('#mvbk2').onclick=async()=>{try{const v=JSON.parse(await kvGet('vault'));delete v.dk;saveFile(bkName(),'application/json',JSON.stringify(v))}catch{err(t('se.title'))}};
 let sure=false;$('#mvno').onclick=e=>{if(!sure){sure=true;e.target.textContent=t('mv.no2');return}try{localStorage.removeItem('amk.moved')}catch{return}boot()}}
// deux fenêtres ouvertes : l'autre se ferme ou se rouvre aussi
addEventListener('storage',e=>{if(e.key==='amk.moved'&&movOld())lock(true)});
