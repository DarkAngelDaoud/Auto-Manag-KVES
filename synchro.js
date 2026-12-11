'use strict';
/* Auto Manag KVES · signé KVES · synchronisation entre appareils : suivi des modifications et fusion sans perte.
   Chaque enregistrement modifié reçoit une date de modification (_m) au moment où le coffre est enregistré ; une suppression laisse une trace (db._del).
   Les réglages (entreprise, paramètres) sont datés en bloc (db._mo). La fusion garde, pour chaque enregistrement, la version la plus récente ; rien n'est perdu sans trace. */
const SYNC_COLS=['activites','clients','prestations','taches','documents','encaissements','depenses','recurrentes','devis','avoirs','catDep','declarations'];
const SYNC_OBJS=['params','entreprise','factDev'],SYNC_MAPS=['paramsAn','logos','verifie'];
let syncPrev=null;
const syncSig=r=>{const{_m,...x}=r;return JSON.stringify(x)};
function syncSnap(d){const m=new Map();for(const c of SYNC_COLS)for(const r of d[c]||[])if(r&&r.id!=null)m.set(c+'|'+r.id,syncSig(r));
 for(const k of SYNC_OBJS)m.set('o|'+k,JSON.stringify(d[k]||{}));for(const k of SYNC_MAPS)for(const [i,v] of Object.entries(d[k]||{}))m.set('k|'+k+'|'+i,JSON.stringify(v));return m}
const syncInit=d=>{syncPrev=syncSnap(d)};
/* appelé juste avant chaque enregistrement : date ce qui a changé depuis le dernier enregistrement */
function syncStamp(d,now){now=now||new Date().toISOString();if(!syncPrev){syncPrev=syncSnap(d);return}d._del=d._del||{};d._mo=d._mo||{};const cur=new Map();
 for(const c of SYNC_COLS)for(const r of d[c]||[]){if(!r||r.id==null)continue;const k=c+'|'+r.id,s=syncSig(r);cur.set(k,s);if(syncPrev.get(k)!==s){r._m=now;delete d._del[k]}}
 for(const k of SYNC_OBJS){const s=JSON.stringify(d[k]||{});cur.set('o|'+k,s);if(syncPrev.get('o|'+k)!==s)d._mo[k]=now}
 for(const k of SYNC_MAPS)for(const [i,v] of Object.entries(d[k]||{})){const s=JSON.stringify(v),kk='k|'+k+'|'+i;cur.set(kk,s);if(syncPrev.get(kk)!==s){d._mo[k+'|'+i]=now;delete d._del[k+'|'+i]}}
 for(const k of syncPrev.keys())if(!cur.has(k)&&!k.startsWith('o|'))d._del[k.startsWith('k|')?k.slice(2):k]=now;
 syncPrev=cur}
const syncT=r=>(r&&(r._m||r.cree))||'';
/* fusion : a = données de cet appareil, b = données reçues. Renvoie {d, st:{ajouts, maj, suppr}, conflits:[…]} ; a n'est pas modifié */
function syncMerge(a,b){const d=JSON.parse(JSON.stringify(a)),B=JSON.parse(JSON.stringify(b)),st={add:0,upd:0,del:0},cf=[];
 const del={...(B._del||{})};for(const [k,v] of Object.entries(d._del||{}))if(!del[k]||v>del[k])del[k]=v;
 for(const c of SYNC_COLS){const ma=new Map((d[c]||[]).map(r=>[r.id,r])),out=[];const ids=[...ma.keys()];for(const r of B[c]||[])if(!ma.has(r.id))ids.push(r.id);const mb=new Map((B[c]||[]).map(r=>[r.id,r]));
  for(const id of ids){const x=ma.get(id),y=mb.get(id),k=c+'|'+id,dt=del[k];let r=x;
   if(x&&y){if(syncSig(x)!==syncSig(y)&&syncT(y)>syncT(x)){r=y;st.upd++}}else if(y){r=y;st.add++}
   if(dt&&dt>=syncT(r)){if(x)st.del++;continue}out.push(r)}
  d[c]=out}
 const mo={...(d._mo||{})};for(const [k,v] of Object.entries(B._mo||{})){if(!mo[k]||v>mo[k]){mo[k]=v;
  if(SYNC_OBJS.includes(k)){d[k]=B[k];st.upd++}else{const [m,i]=k.split('|');if(SYNC_MAPS.includes(m)&&B[m]&&i in B[m]){d[m]=d[m]||{};d[m][i]=B[m][i];st.upd++}}}}
 for(const m of SYNC_MAPS){for(const [i,v] of Object.entries(B[m]||{}))if(!(d[m]||{})[i]&&!mo[m+'|'+i]){d[m]=d[m]||{};d[m][i]=v;st.add++}for(const i of Object.keys(d[m]||{})){const dt=del[m+'|'+i];if(dt&&dt>=(mo[m+'|'+i]||'')){delete d[m][i];st.del++}}}
 d._mo=mo;d._del=del;
 const seen=new Set(d.journal.map(j=>j.d+'|'+j.e));for(const j of B.journal||[])if(!seen.has(j.d+'|'+j.e)){d.journal.push(j);seen.add(j.d+'|'+j.e)}d.journal.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);
 if(B.lastBackup&&(!d.lastBackup||B.lastBackup>d.lastBackup))d.lastBackup=B.lastBackup;
 /* conflits : deux pièces différentes avec le même numéro (factures, devis, avoirs), deux déclarations pour la même période */
 for(const c of['documents','devis','avoirs']){const by=new Map();for(const r of d[c]||[]){if(!r.numero)continue;const k=(r.type||c)+'|'+r.numero;if(by.has(k))cf.push({k:'sy.cf.num',a:[r.numero]});else by.set(k,r.id)}}
 {const by=new Set();for(const r of d.declarations||[]){if(r.annule)continue;const k=r.annee+'|'+r.t;if(by.has(k))cf.push({k:'sy.cf.decl',a:[r.t+' '+r.annee]});by.add(k)}}
 return{d,st,cf}}

/* ---- Échange direct entre deux appareils sur le même Wi-Fi (WebRTC), appairage par QR code. Aucun serveur : les codes QR portent les clés de connexion,
   la liaison est chiffrée (DTLS) et authentifiée par l'empreinte contenue dans le QR scanné. Seuls des candidats locaux (réseau de la box) sont utilisés. ---- */
const b64u=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
/* SDP -> code court (format K1) et retour */
function sdpPack(sdp,type){const g=r=>(sdp.match(r)||[])[1]||'';const fp=g(/a=fingerprint:sha-256 ([0-9A-F:]+)/i).split(':').map(h=>parseInt(h,16));
 const setup={actpass:'a',active:'c',passive:'p'}[g(/a=setup:(\w+)/)]||'a';const c=[];
 for(const m of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)){const h=m[1],p=m[2];let x;const u=h.match(/^([0-9a-f-]{36})\.local$/i);
  if(u)x='m'+b64u(Uint8Array.from(u[1].replace(/-/g,'').match(/../g).map(v=>parseInt(v,16))));else if(/^\d+\.\d+\.\d+\.\d+$/.test(h))x='4'+h;else if(h.includes(':'))x='6'+h;else continue;
  const k=x+'.'+p;if(!c.includes(k))c.push(k)}
 return['K1',type==='offer'?'o':'a',g(/a=ice-ufrag:(\S+)/),g(/a=ice-pwd:(\S+)/),b64u(fp),setup,c.slice(0,4).join(',')].join('~')}
function sdpUnpack(code){const f=String(code).trim().split('~');if(f[0]!=='K1'||f.length!==7)throw new Error('code');const [,ty,uf,pw,fpb,su,cs]=f;
 const fp=[...unb64u(fpb)].map(v=>v.toString(16).padStart(2,'0').toUpperCase()).join(':');const setup={a:'actpass',c:'active',p:'passive'}[su]||'actpass';
 const cand=(cs?cs.split(','):[]).map((x,i)=>{const j=x.lastIndexOf('.'),p=x.slice(j+1);let h=x.slice(1,j);if(x[0]==='m'){const b=[...unb64u(h)].map(v=>v.toString(16).padStart(2,'0')).join('');h=`${b.slice(0,8)}-${b.slice(8,12)}-${b.slice(12,16)}-${b.slice(16,20)}-${b.slice(20)}.local`}
  return`a=candidate:${i+1} 1 udp ${2122260223-i*256} ${h} ${p} typ host generation 0`});
 const sdp=['v=0','o=- 4611731400430051336 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','a=msid-semantic: WMS','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',
  'a=ice-ufrag:'+uf,'a=ice-pwd:'+pw,'a=ice-options:trickle','a=fingerprint:sha-256 '+fp,'a=setup:'+setup,'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',...cand,'a=end-of-candidates',''].join('\r\n');
 return{type:ty==='o'?'offer':'answer',sdp}}
const iceDone=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,4000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
const sy={pc:null,ch:null,buf:'',got:null,sent:false,onState:null,onData:null};
function syClose(){try{sy.ch&&sy.ch.close()}catch{}try{sy.pc&&sy.pc.close()}catch{}Object.assign(sy,{pc:null,ch:null,buf:'',got:null,sent:false})}
function syWire(ch){sy.ch=ch;ch.onopen=()=>{sy.onState&&sy.onState('open');sySend()};ch.onclose=()=>sy.onState&&sy.onState('closed');
 ch.onmessage=e=>{const s=String(e.data);if(s.startsWith('D'))sy.buf+=s.slice(1);else if(s==='E'){let o=null;try{o=JSON.parse(sy.buf)}catch{}sy.buf='';sy.got=o;sy.onData&&sy.onData(o)}}}
async function sySend(){if(sy.sent||!sy.ch||sy.ch.readyState!=='open'||!db)return;sy.sent=true;const s=JSON.stringify({app:'KVES',ver:APP_VERSION,d:db}),N=16000;
 for(let i=0;i<s.length;i+=N){while(sy.ch.bufferedAmount>1<<20)await new Promise(r=>setTimeout(r,30));sy.ch.send('D'+s.slice(i,i+N))}sy.ch.send('E')}
function syPc(){syClose();const pc=new RTCPeerConnection({iceServers:[]});sy.pc=pc;pc.onconnectionstatechange=()=>{sy.onState&&sy.onState(pc.connectionState)};return pc}
async function syOffer(){const pc=syPc();syWire(pc.createDataChannel('amk-sync',{ordered:true}));await pc.setLocalDescription(await pc.createOffer());await iceDone(pc);return sdpPack(pc.localDescription.sdp,'offer')}
async function syAnswer(code){const o=sdpUnpack(code);if(o.type!=='offer')throw new Error('code');const pc=syPc();pc.ondatachannel=e=>syWire(e.channel);await pc.setRemoteDescription(o);await pc.setLocalDescription(await pc.createAnswer());await iceDone(pc);return sdpPack(pc.localDescription.sdp,'answer')}
async function syAccept(code){const o=sdpUnpack(code);if(o.type!=='answer'||!sy.pc)throw new Error('code');await sy.pc.setRemoteDescription(o)}

/* ---- Écran Plus > Synchroniser ---- */
function qrPlain(text){const m=QR.make(text,'L'),n=m.length,q=4,T=n+2*q;let d='';m.forEach((r,y)=>r.forEach((c,x)=>{if(c)d+=`M${x+q},${y+q}h1v1h-1z`}));
 return`<svg xmlns="http://www.w3.org/2000/svg" class="syqr" viewBox="0 0 ${T} ${T}" shape-rendering="crispEdges" role="img" aria-label="${t('sy.qr')}"><rect width="${T}" height="${T}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
const jsqrLoad=()=>window.jsQR?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='jsqr.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});
/* scanner : caméra arrière, décodage par le navigateur (BarcodeDetector) ou par jsQR ; renvoie le texte du premier code K1 lu, ou null si annulé */
function syScan(){return new Promise(async res=>{holdLock();const ov=document.createElement('div');ov.className='syscan';ov.innerHTML=`<p>${t('sy.camt')}</p><video playsinline muted></video><button class="sec" id="syscx">${t('cancel')}</button>`;document.body.appendChild(ov);
 let st=null,stop=false;const end=v=>{stop=true;try{st&&st.getTracks().forEach(k=>k.stop())}catch{}ov.remove();res(v)};ov.querySelector('#syscx').onclick=()=>end(null);
 try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})}catch{ov.querySelector('p').textContent=t('sy.cam');return}
 const v=ov.querySelector('video');v.srcObject=st;await v.play().catch(()=>{});let det=null;try{if('BarcodeDetector' in window&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code'))det=new BarcodeDetector({formats:['qr_code']})}catch{}
 if(!det)await jsqrLoad().catch(()=>{});const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 const tick=async()=>{if(stop)return;try{if(v.videoWidth){let txt=null;if(det){const r=await det.detect(v);txt=r[0]&&r[0].rawValue}else if(window.jsQR){const w=Math.min(v.videoWidth,960),h=Math.round(v.videoHeight*w/v.videoWidth);cv.width=w;cv.height=h;cx.drawImage(v,0,0,w,h);const r=jsQR(cx.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'});txt=r&&r.data}
  if(txt&&txt.startsWith('K1~'))return end(txt)}}catch{}setTimeout(tick,200)};tick()})}
/* V2.1.91 : appareil de facturation. Chaque appareil numérote seul ; un seul appareil désigné crée factures, devis et avoirs, les autres préviennent avant (évite deux pièces au même numéro). Le choix (db.factDev) passe aux autres appareils par la synchronisation ; l'identifiant de l'appareil reste local. */
const devId=()=>{try{let i=localStorage.getItem('amk.devid');if(!i){i=uid();localStorage.setItem('amk.devid',i)}return i}catch{return''}};
const devNomDef=()=>({ios:t('fdv.n.ios'),and:t('fdv.n.and'),pc:t('fdv.n.pc'),mac:t('fdv.n.mac')})[devKind()];
const factDevOther=()=>{const f=db&&db.factDev,me=devId();return f&&f.id&&me&&f.id!==me?f:null};
function factDevCard(){const f=db.factDev||{},on=!!f.id,me=on&&f.id===devId();
 return`<div class="card" id="fdv"><b>${t('fdv.title')}</b><p class="mute">${t('fdv.hint')}</p>${!on?`<div class="note">${t('fdv.none')}</div>`:me?`<div class="note ok" role="status">${t('fdv.me',esc(f.nom))}</div>`:`<div class="note warn" role="status">${t('fdv.other',esc(f.nom))}</div>`}${me?'':`<label>${t('fdv.name')}<input id="fdvn" type="text" maxlength="40" autocomplete="off" value="${esc(devNomDef())}"></label><button id="fdvset">${t(on?'fdv.take':'fdv.set')}</button>`}${on?`<button class="sec" id="fdvoff">${t('fdv.off')}</button>`:''}</div>`}
function wireFactDev(m){const s=$('#fdvset'),o=$('#fdvoff');
 if(s)s.onclick=async()=>{const nom=($('#fdvn').value.trim()||devNomDef()).slice(0,40),id=devId();if(!id)return;db.factDev={id,nom,le:nowIso()};log(t('log.fdv',nom));await persist();subs.sync(m)};
 if(o)o.onclick=async()=>{db.factDev={};log(t('log.fdv.off'));await persist();subs.sync(m)}}
subs.sync=function(m){syClose();
 m.innerHTML=`${backBtn(t('back'))}<h1>${t('sy.title')}</h1><div class="card"><p>${t('sy.t')}</p><div class="note">${t('sy.inv')}</div><button id="syA">${t('sy.a')}</button><button class="sec" id="syB">${t('sy.b')}</button></div><div class="card" id="syz" hidden></div>${factDevCard()}`;wireFactDev(m);
 wireBack(toPlus);const z=$('#syz'),show_=h=>{z.hidden=false;z.innerHTML=h;z.scrollIntoView({block:'start'})},bad=()=>show_(`<div class="note bad" role="alert">${t('sy.bad')}</div>`);
 const txtBox=(code,onCode)=>`<details class="pwopt"><summary>${t('sy.text')}</summary>${code?`<textarea readonly id="sycode">${esc(code)}</textarea><button class="sec" id="sycp">${t('sy.copy')}</button>`:''}${onCode?`<textarea id="sypaste" placeholder="${t('sy.paste')}" aria-label="${t('sy.paste')}"></textarea><button class="sec" id="sypok">${t('sy.ok')}</button>`:''}</details>`;
 const wireTxt=onCode=>{const c=$('#sycp');if(c)c.onclick=async e=>{try{await navigator.clipboard.writeText($('#sycode').value);e.target.textContent=t('sav.copied')}catch{$('#sycode').select()}};const k=$('#sypok');if(k&&onCode)k.onclick=()=>{const v=$('#sypaste').value.trim();if(v)onCode(v)}};
 let timer=0;sy.onState=s=>{const e=$('#syst');if(s==='connected'||s==='open'){clearTimeout(timer);if(e)e.textContent=t('sy.open')}else if(s==='failed'){clearTimeout(timer);if(e){e.className='note bad';e.textContent=t('sy.fail')}}};
 const arm_=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!sy.got&&$('#syst')){$('#syst').className='note bad';$('#syst').textContent=t('sy.fail')}},30000)};
 sy.onData=o=>{clearTimeout(timer);if(!o||o.app!=='KVES'||!o.d)return bad();const same=o.ver===APP_VERSION,r=same?syncMerge(db,norm(o.d)):null,n=r?r.st.add+r.st.upd+r.st.del:0;
  show_(`<div class="note ok" role="status">${same?(n?t('sy.recu',esc(o.ver),r.st.add,r.st.upd,r.st.del):t('sy.pareil')):''}</div>${same?'':`<div class="note bad" role="alert">${t('sy.ver',esc(o.ver),APP_VERSION)}</div>`}${r&&r.cf.length?`<div class="note warn" role="alert"><ul class="list-indent">${r.cf.map(c=>`<li>${esc(t(c.k,...c.a))}</li>`).join('')}</ul></div>`:''}${same&&n?`<button id="syap">${t('sy.apply')}</button>`:''}<button class="sec" id="syend">${t('done')}</button>`);
  $('#syend').onclick=()=>{syClose();nav('more')};if($('#syap'))$('#syap').onclick=async e=>{busy(e.target,true);await snapPut('avsync');db=r.d;syncInit(db);log(t('log.sync',r.st.add,r.st.upd,r.st.del));await persist();busy(e.target,false);e.target.remove();z.querySelector('.note').textContent=t('sy.done')}};
 const accept=async code=>{try{await syAccept(code)}catch{return bad()}show_(`<div class="note" id="syst" role="status">${t('sy.wait')}</div>`);arm_()};
 $('#syA').onclick=async e=>{busy(e.target,true);let code;try{code=await syOffer()}catch{busy(e.target,false);return show_(`<div class="note bad">${t('sy.fail')}</div>`)}busy(e.target,false);
  show_(`<p>${t('sy.a1')}</p><div class="syqrbox">${qrPlain(code)}</div><p>${t('sy.a2')}</p><button id="syscan2">${t('sy.scanans')}</button>${txtBox(code,true)}`);wireTxt(accept);
  $('#syscan2').onclick=async()=>{const c=await syScan();if(c)accept(c)}};
 const answer=async code=>{let a;try{a=await syAnswer(code)}catch{return bad()}show_(`<p>${t('sy.b1')}</p><div class="syqrbox">${qrPlain(a)}</div><div class="note" id="syst" role="status">${t('sy.wait')}</div>${txtBox(a,false)}`);wireTxt();arm_()};
 $('#syB').onclick=async()=>{const c=await syScan();if(c)answer(c);else show_(txtBox('',true)),wireTxt(answer),z.querySelector('details').open=true}};
