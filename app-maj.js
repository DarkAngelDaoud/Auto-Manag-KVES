'use strict';
/* Auto Manag KVES · signé KVES · mises à jour et démarrage (chargé en dernier) */
/* ---- Mises à jour : nouveautés, puis choix ---- */
const upd={p:null,ign:false,reg:null};
const vnum=v=>String(v).split('.').map(Number);
const newer=(a,b)=>{const x=vnum(a),y=vnum(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0)}return false};
let updTrap=null,updWait=0;
function updTyping(){if(typeof raccSaisie==='function'&&raccSaisie())return true;const a=document.activeElement;if(!a)return false;const tag=a.tagName;if(tag==='TEXTAREA'||tag==='SELECT'||a.isContentEditable)return true;if(tag==='INPUT'){const ty=(a.type||'text').toLowerCase();return !['button','submit','reset','checkbox','radio','file'].includes(ty)}return false}
function updSchedule(fn){clearTimeout(updWait);const run=()=>{if(upd.ign||document.getElementById('upd'))return;if(updTyping()){updWait=setTimeout(run,800);return}fn()};run()}
function updClose(restore=true){clearTimeout(updWait);updWait=0;const b=document.getElementById('upd'),tr=updTrap;updTrap=null;if(b)b.remove();if(tr)tr.release(restore)}
function updBox(h,onClose,focusSel){let b=document.getElementById('upd');if(!b){b=document.createElement('div');b.id='upd';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.setAttribute('aria-labelledby','updt');document.body.appendChild(b)}b.innerHTML=h;
 if(!updTrap||updTrap.ov!==b)updTrap=trapOverlay(b,onClose,{focus:focusSel||'#updt'});else{updTrap.setOnClose(onClose);const f=b.querySelector(focusSel||'#updt');if(f)f.focus()}return b}
function updStep(n){const p=upd.p;if(!p)return;const dismiss=()=>{upd.ign=true;updClose(true)};
 if(n===1){const b=updBox(`<b id="updt" tabindex="-1">${t('upd.news',esc(p.v))}</b><ul>${(p.notes||[]).map(x=>`<li>${esc(x)}</li>`).join('')||`<li>${t('upd.misc')}</li>`}</ul><button id="u1">${t('continue')}</button>`,dismiss,'#updt');b.querySelector('#u1').onclick=()=>updStep(2)}
 else{const b=updBox(`<b id="updt" tabindex="-1">${t('upd.install',esc(p.v))}</b><span class="mute">${t('upd.keep')}</span><span class="note warn">${t('upd.nowipe')}</span><label class="row-center"><input class="ico22" type="checkbox" id="ubk" checked> ${t('upd.bk')}</label><div class="row2"><button id="u2">${t('upd.go')}</button><button class="sec" id="u3">${t('upd.ign',APP_VERSION)}</button></div>`,dismiss,'#updt');
  b.querySelector('#u3').onclick=dismiss;
  b.querySelector('#u2').onclick=async e=>{e.target.disabled=true;e.target.textContent=t('upd.wait');await updSafe(p.v,b.querySelector('#ubk').checked);try{await upd.reg.update()}catch{}if(!await updVerify(p.v))return updRefuse(p.v);
   const want='amk-v'+p.v;let k=0;const sw=navigator.serviceWorker;sw.onmessage=m=>{if(m.data===want)location.reload()};
   const ping=()=>{if(++k>25){e.target.disabled=false;e.target.textContent=t('upd.retry');return}(sw.controller||upd.reg.active).postMessage('accept');setTimeout(ping,1000)};ping()}}}
function updRefuse(v){const dismiss=()=>updClose(true);const b=updBox(`<b id="updt" tabindex="-1">${t('sg.refuse.t')}</b><span>${t('sg.refuse',esc(v))}</span><span class="note warn">${t('upd.nowipe')}</span><div class="row2"><button class="sec" id="urb">${t('upd.bkdl')}</button><button class="sec" id="ur">${t('done')}</button></div>`,dismiss,'#updt');b.querySelector('#ur').onclick=dismiss;b.querySelector('#urb').onclick=e=>{updDl('');e.target.disabled=true}}
/* V2.1.88 : avant d'installer une mise à jour : copie automatique sur l'appareil, copie dans le dossier de sauvegarde s'il est choisi, et (case cochée par défaut) fichier de sauvegarde chiffré téléchargé.
   Le fichier est le coffre chiffré tel quel (sans la clé d'appareil) : il se restaure avec le mot de passe ou la clé de récupération, même si le navigateur a tout effacé. */
async function updDl(v){try{const s=await kvGet('vault');if(!s)return false;saveFile('AutoManagKVES_avant-maj'+(v?'-'+v:'')+'_'+localIso()+'.kves','application/json',expS(s));return true}catch{return false}}
async function updSafe(v,dl){await snapPut('avmaj');try{await dirWrite()}catch{}if(dl)await updDl(v)}
async function checkUpd(){try{const r=await fetch('version.json?'+Date.now(),{cache:'no-store'});const j=await r.json();
 if(j&&j.v&&newer(j.v,APP_VERSION)){upd.p=j;try{await upd.reg.update()}catch{}if(!await updVerify(j.v)){upd.p=null;return updSchedule(()=>updRefuse(j.v))}if(!upd.ign&&!document.getElementById('upd'))updSchedule(()=>updStep(1))}}catch{}}
function swInit(){if(!('serviceWorker' in navigator))return;navigator.serviceWorker.register('sw.js').then(r=>{upd.reg=r;checkUpd()}).catch(()=>{})}
/* animation d'ouverture (même durée que Coach-Mass : ~3 s, un toucher la passe), une seule fois au lancement */
function introShow(){if(navigator.webdriver&&!/[?&]intro\b/.test(location.search))return;const el=document.createElement('div'),b=document.createElement('div'),ic=document.createElement('img'),nm=document.createElement('p'),k=document.createElement('b'),bd=document.createElement('p');
 el.className='introscr';el.setAttribute('aria-hidden','true');b.className='introbrand';ic.className='introico';ic.src='icon-512.png';ic.alt='';ic.width=96;ic.height=96;nm.className='introname';nm.append('Auto Manag ');k.textContent='KVES';nm.appendChild(k);bd.className='introbadge';bd.textContent='KVES Services & Tech';
 b.append(ic,nm,bd);el.appendChild(b);document.body.appendChild(el);const bye=()=>{if(!el.parentNode)return;el.classList.add('out');setTimeout(()=>el.remove(),800)};el.addEventListener('click',bye);setTimeout(bye,3000)}
introShow();boot();swInit();
