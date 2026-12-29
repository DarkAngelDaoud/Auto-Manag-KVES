'use strict';
/* Auto Manag KVES · signé KVES · synchronisation entre appareils : suivi des modifications et fusion sans perte.
   Chaque enregistrement modifié reçoit une date de modification (_m) au moment où le coffre est enregistré ; une suppression laisse une trace (db._del).
   Les réglages (entreprise, paramètres) sont datés en bloc (db._mo). La fusion garde, pour chaque enregistrement, la version la plus récente ; rien n'est perdu sans trace. */
const SYNC_COLS=['activites','clients','prestations','taches','documents','encaissements','depenses','recurrentes','devis','avoirs','catDep','declarations'];
const SYNC_OBJS=['params','entreprise','factDev'],SYNC_MAPS=['paramsAn','logos','verifie'];
const SY_BAD_KEYS=new Set(['__proto__','constructor','prototype']);
const syPlainObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const sySafeKey=k=>typeof k==='string'&&k.length>0&&k.length<=160&&!SY_BAD_KEYS.has(k);
function syNoProto(x,depth){
 if(depth>16)return false;
 if(Array.isArray(x)){for(let i=0;i<x.length;i++)if(!syNoProto(x[i],depth+1))return false;return true}
 if(x&&typeof x==='object'){
  const ks=Object.getOwnPropertyNames(x);
  for(let i=0;i<ks.length;i++){if(SY_BAD_KEYS.has(ks[i]))return false;if(!syNoProto(x[ks[i]],depth+1))return false}
 }
 return true}
const SY_FUTURE_MS=864e5;
function syValidIso(s){
 if(typeof s!=='string'||s.length<10||s.length>40)return false;
 const t=Date.parse(s);
 return Number.isFinite(t)&&t<=Date.now()+SY_FUTURE_MS}
function syValidate(d){
 if(!syPlainObj(d)||!syNoProto(d,0))return false;
 if(d.v!==undefined&&d.v!==2)return false;
 for(const c of SYNC_COLS){
  const col=d[c];if(col===undefined)continue;
  if(!Array.isArray(col)||col.length>100000)return false;
  const seen=new Set();
  for(let i=0;i<col.length;i++){
   const r=col[i];
   if(!syPlainObj(r))return false;
   if(r.id==null||(typeof r.id!=='string'&&typeof r.id!=='number'))return false;
   const sid=String(r.id);if(!sid||sid.length>128||seen.has(sid))return false;
   seen.add(sid);
   if(r._m!==undefined&&!syValidIso(r._m))return false;
   if(r.cree!==undefined&&!syValidIso(r.cree))return false;
  }
 }
 for(const k of SYNC_OBJS){if(d[k]!==undefined&&!syPlainObj(d[k]))return false}
 for(const m of SYNC_MAPS){
  const mp=d[m];if(mp===undefined)continue;
  if(!syPlainObj(mp))return false;
  for(const k of Object.keys(mp)){if(!sySafeKey(k))return false;if(m==='logos'){const lg=mp[k];if(!syPlainObj(lg)||(lg.u!==undefined&&(typeof lg.u!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(lg.u))))return false}}
 }
 for(const m of['_del','_mo']){
  const mp=d[m];if(mp===undefined)continue;
  if(!syPlainObj(mp))return false;
  for(const [k,v] of Object.entries(mp))if(!sySafeKey(k)||!syValidIso(v))return false;
 }
 if(d.journal!==undefined){
  if(!Array.isArray(d.journal)||d.journal.length>200000)return false;
  for(let i=0;i<d.journal.length;i++){
   const j=d.journal[i];
   if(!syPlainObj(j)||typeof j.e!=='string'||!syValidIso(j.d))return false;
  }
 }
 if(d.lastBackup!=null&&!syValidIso(d.lastBackup))return false;
 return true}
let syncPrev=null;
const syncSig=r=>{const{_m,...x}=r;return JSON.stringify(x)};
function syncSnap(d){const m=new Map();for(const c of SYNC_COLS)for(const r of d[c]||[])if(r&&r.id!=null)m.set(c+'|'+r.id,syncSig(r));
 for(const k of SYNC_OBJS)m.set('o|'+k,JSON.stringify(d[k]||{}));for(const k of SYNC_MAPS)for(const [i,v] of Object.entries(d[k]||{}))if(sySafeKey(i))m.set('k|'+k+'|'+i,JSON.stringify(v));return m}
const syncInit=d=>{syncPrev=syncSnap(d)};
/* appelé juste avant chaque enregistrement : date ce qui a changé depuis le dernier enregistrement */
function syncStamp(d,now){now=now||new Date().toISOString();if(!syncPrev){syncPrev=syncSnap(d);return}d._del=d._del||{};d._mo=d._mo||{};const cur=new Map();
 for(const c of SYNC_COLS)for(const r of d[c]||[]){if(!r||r.id==null)continue;const k=c+'|'+r.id,s=syncSig(r);cur.set(k,s);if(syncPrev.get(k)!==s){r._m=now;delete d._del[k]}}
 for(const k of SYNC_OBJS){const s=JSON.stringify(d[k]||{});cur.set('o|'+k,s);if(syncPrev.get('o|'+k)!==s)d._mo[k]=now}
 for(const k of SYNC_MAPS)for(const [i,v] of Object.entries(d[k]||{})){if(!sySafeKey(i))continue;const s=JSON.stringify(v),kk='k|'+k+'|'+i;cur.set(kk,s);if(syncPrev.get(kk)!==s){d._mo[k+'|'+i]=now;delete d._del[k+'|'+i]}}
 for(const k of syncPrev.keys())if(!cur.has(k)&&!k.startsWith('o|'))d._del[k.startsWith('k|')?k.slice(2):k]=now;
 syncPrev=cur}
const syncT=r=>(r&&(r._m||r.cree))||'';
/* fusion : a = données de cet appareil, b = données reçues. Renvoie {d, st:{ajouts, maj, suppr}, conflits:[…]} ; a n'est pas modifié */
function syncMerge(a,b){
 if(!syPlainObj(a)||!syPlainObj(b)||!syNoProto(a,0)||!syNoProto(b,0))throw new Error('invalid');
 const d=JSON.parse(JSON.stringify(a)),B=JSON.parse(JSON.stringify(b)),st={add:0,upd:0,del:0},cf=[];
 const del={};for(const [k,v] of Object.entries(B._del||{}))if(sySafeKey(k))del[k]=v;
 for(const [k,v] of Object.entries(d._del||{}))if(sySafeKey(k)&&(!del[k]||v>del[k]))del[k]=v;
 for(const c of SYNC_COLS){const ma=new Map((d[c]||[]).map(r=>[r.id,r])),out=[];const ids=[...ma.keys()];for(const r of B[c]||[])if(!ma.has(r.id))ids.push(r.id);const mb=new Map((B[c]||[]).map(r=>[r.id,r]));
  for(const id of ids){const x=ma.get(id),y=mb.get(id),k=c+'|'+id,dt=del[k];let r=x;
   if(x&&y){if(syncSig(x)!==syncSig(y)&&syncT(y)>syncT(x)){r=y;st.upd++}}else if(y){r=y;st.add++}
   if(dt&&dt>=syncT(r)){if(x)st.del++;continue}out.push(r)}
  d[c]=out}
 const mo={};for(const [k,v] of Object.entries(d._mo||{}))if(sySafeKey(k))mo[k]=v;
 for(const [k,v] of Object.entries(B._mo||{})){if(!sySafeKey(k))continue;if(!mo[k]||v>mo[k]){mo[k]=v;
  if(SYNC_OBJS.includes(k)){d[k]=B[k];st.upd++}else{const [m,i]=k.split('|');if(SYNC_MAPS.includes(m)&&sySafeKey(i)&&B[m]&&Object.prototype.hasOwnProperty.call(B[m],i)){d[m]=d[m]||{};d[m][i]=B[m][i];st.upd++}}}}
 for(const m of SYNC_MAPS){for(const [i,v] of Object.entries(B[m]||{}))if(sySafeKey(i)&&!Object.prototype.hasOwnProperty.call(d[m]||{},i)&&!mo[m+'|'+i]){d[m]=d[m]||{};d[m][i]=v;st.add++}for(const i of Object.keys(d[m]||{})){if(!sySafeKey(i))continue;const dt=del[m+'|'+i];if(dt&&dt>=(mo[m+'|'+i]||'')){delete d[m][i];st.del++}}}
 d._mo=mo;d._del=del;
 d.journal=Array.isArray(d.journal)?d.journal:[];
 const seen=new Set(d.journal.map(j=>j.d+'|'+j.e));for(const j of(Array.isArray(B.journal)?B.journal:[]))if(syPlainObj(j)&&!seen.has(j.d+'|'+j.e)){d.journal.push(j);seen.add(j.d+'|'+j.e)}d.journal.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);
 if(B.lastBackup&&(!d.lastBackup||B.lastBackup>d.lastBackup))d.lastBackup=B.lastBackup;
 /* conflits : deux pièces différentes avec le même numéro (factures, devis, avoirs), deux déclarations pour la même période */
 for(const c of['documents','devis','avoirs']){const by=new Map();for(const r of d[c]||[]){if(!r.numero)continue;const k=(r.type||c)+'|'+r.numero;if(by.has(k))cf.push({k:'sy.cf.num',a:[r.numero]});else by.set(k,r.id)}}
 {const by=new Set();for(const r of d.declarations||[]){if(r.annule)continue;const k=r.annee+'|'+r.t;if(by.has(k))cf.push({k:'sy.cf.decl',a:[r.t+' '+r.annee]});by.add(k)}}
 return{d,st,cf}}

/* ---- Échange direct entre deux appareils sur le même Wi-Fi (WebRTC), appairage par QR code. Aucun serveur : les codes QR portent les clés de connexion,
   la liaison est chiffrée (DTLS), authentifiée par un code commun calculé sur les deux empreintes DTLS, avec consentement explicite avant tout envoi. ---- */
const b64u=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const sdpFpBytes=sdp=>{const m=String(sdp||'').match(/a=fingerprint:sha-256 ([0-9A-F:]+)/i);return m?Uint8Array.from(m[1].split(':').map(h=>parseInt(h,16))):new Uint8Array(0)};
/* SDP -> code court (format K1) et retour */
function sdpPack(sdp,type){const g=r=>(sdp.match(r)||[])[1]||'';const fp=sdpFpBytes(sdp);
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

const SY_TTL_MS=120000,SY_MAX_BYTES=16*1024*1024,SY_MAX_CHUNKS=1200,SY_CHUNK_BYTES=16000;
const syUsedNonces=new Set();
const syNewNonce=()=>b64u(crypto.getRandomValues(new Uint8Array(16)));
async function sySas(fpA,fpB){
 if(!fpA||!fpB||!fpA.length||!fpB.length)return'';
 let cmp=0;for(let i=0;i<Math.min(fpA.length,fpB.length);i++)if(fpA[i]!==fpB[i]){cmp=fpA[i]-fpB[i];break}
 if(cmp===0)cmp=fpA.length-fpB.length;
 const a=cmp<=0?fpA:fpB,b=cmp<=0?fpB:fpA;
 const tag=new TextEncoder().encode('AMK-SYNC-SAS-V1');
 const buf=new Uint8Array(tag.length+a.length+b.length);
 buf.set(tag,0);buf.set(a,tag.length);buf.set(b,tag.length+a.length);
 const h=new Uint8Array(await crypto.subtle.digest('SHA-256',buf));
 const v=((h[0]<<24)|(h[1]<<16)|(h[2]<<8)|h[3])>>>0;
 const s=String(v%1000000).padStart(6,'0');
 return s.slice(0,3)+' '+s.slice(3)}

const sy={pc:null,ch:null,chunks:[],rxBytes:0,got:null,sent:false,consent:false,peerHello:null,fpLocal:null,fpRemote:null,sas:'',nonceLocal:'',nonceRemote:'',expiresAt:0,ttlTimer:0,onState:null,onHello:null,onData:null};
function syClose(reason){
 clearTimeout(sy.ttlTimer);sy.ttlTimer=0;
 if(reason==='cancel'&&sy.ch&&sy.ch.readyState==='open')try{sy.ch.send('X')}catch{}
 try{sy.ch&&sy.ch.close()}catch{}
 try{sy.pc&&sy.pc.close()}catch{}
 Object.assign(sy,{pc:null,ch:null,chunks:[],rxBytes:0,got:null,pendingData:null,sent:false,consent:false,peerHello:null,fpLocal:null,fpRemote:null,sas:'',nonceLocal:'',nonceRemote:'',expiresAt:0})}
function syWire(ch){
 sy.ch=ch;ch.binaryType='arraybuffer';
 ch.onopen=async()=>{
  if(!sy.fpLocal&&sy.pc&&sy.pc.localDescription)sy.fpLocal=sdpFpBytes(sy.pc.localDescription.sdp);
  sy.sas=await sySas(sy.fpLocal,sy.fpRemote);
  try{ch.send('H'+JSON.stringify({app:'KVES',ver:APP_VERSION,n:sy.nonceLocal}))}catch{}
  sy.onState&&sy.onState('open')};
 ch.onclose=()=>{
  if(sy.chunks.length>0&&!sy.got){sy.chunks=[];sy.rxBytes=0;sy.onState&&sy.onState('incomplete')}
  else sy.onState&&sy.onState('closed')};
 ch.onmessage=async e=>{
  if(Date.now()>sy.expiresAt){syClose('expired');sy.onState&&sy.onState('expired');return}
  let data=e.data;
  if(typeof Blob!=='undefined'&&data instanceof Blob)data=await data.arrayBuffer();
  if(typeof data==='string'){
   if(data.startsWith('H')){
    let h=null;try{h=JSON.parse(data.slice(1))}catch{}
    if(!h||h.app!=='KVES'||typeof h.ver!=='string'||typeof h.n!=='string'||h.n.length<16||h.n.length>64||h.n===sy.nonceLocal||syUsedNonces.has('H|'+h.n)){syClose('bad');sy.onData&&sy.onData(null);return}
    syUsedNonces.add('H|'+h.n);sy.peerHello=h;sy.nonceRemote=h.n;
    sy.onHello&&sy.onHello(h);return}
   if(data==='X'){syClose('peer_cancel');sy.onState&&sy.onState('cancelled');return}
   if(data==='E'){
    if(sy.got||sy.chunks.length===0||sy.rxBytes===0){syClose('bad');sy.onData&&sy.onData(null);return}
    const all=new Uint8Array(sy.rxBytes);let off=0;
    for(const c of sy.chunks){all.set(c,off);off+=c.length}
    sy.chunks=[];sy.rxBytes=0;
    let o=null;
    try{o=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all))}catch{syClose('bad');sy.onData&&sy.onData(null);return}
    const rk=o&&typeof o.n==='string'&&typeof o.to==='string'?o.n+'|'+o.to:'';
    if(!o||o.t!=='D'||o.app!=='KVES'||!sy.peerHello||o.n!==sy.nonceRemote||o.to!==sy.nonceLocal||syUsedNonces.has('D|'+rk)){syClose('bad');sy.onData&&sy.onData(null);return}
    syUsedNonces.add('D|'+rk);sy.got=o;sy.onData&&sy.onData(o);return}
   syClose('bad');sy.onData&&sy.onData(null);return}
  if(data instanceof ArrayBuffer||ArrayBuffer.isView(data)){
   const u=data instanceof ArrayBuffer?new Uint8Array(data):new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
   if(u.length<2||u[0]!==0x44){syClose('bad');sy.onData&&sy.onData(null);return}
   const part=u.subarray(1);
   if(sy.chunks.length+1>SY_MAX_CHUNKS||sy.rxBytes+part.length>SY_MAX_BYTES){syClose('size');sy.onState&&sy.onState('oversize');return}
   sy.chunks.push(part);sy.rxBytes+=part.length;return}
  syClose('bad');sy.onData&&sy.onData(null)}}
async function sySend(){
 if(sy.sent||!sy.consent||!sy.peerHello||sy.peerHello.ver!==APP_VERSION||!sy.ch||sy.ch.readyState!=='open'||!db||Date.now()>sy.expiresAt)return false;
 const bytes=new TextEncoder().encode(JSON.stringify({t:'D',app:'KVES',ver:APP_VERSION,n:sy.nonceLocal,to:sy.nonceRemote,d:db}));
 if(bytes.length>SY_MAX_BYTES){syClose('size');sy.onState&&sy.onState('oversize');return false}
 sy.sent=true;
 for(let i=0;i<bytes.length;i+=SY_CHUNK_BYTES){
  if(!sy.ch||sy.ch.readyState!=='open'||Date.now()>sy.expiresAt)return false;
  while(sy.ch.bufferedAmount>1<<20)await new Promise(r=>setTimeout(r,30));
  const slice=bytes.subarray(i,i+SY_CHUNK_BYTES),pkt=new Uint8Array(1+slice.length);
  pkt[0]=0x44;pkt.set(slice,1);sy.ch.send(pkt)}
 if(!sy.ch||sy.ch.readyState!=='open')return false;
 sy.ch.send('E');return true}
function syPc(){
 syClose();
 const pc=new RTCPeerConnection({iceServers:[]});
 sy.pc=pc;sy.nonceLocal=syNewNonce();sy.expiresAt=Date.now()+SY_TTL_MS;
 sy.ttlTimer=setTimeout(()=>{if(!sy.got&&sy.pc){syClose('expired');sy.onState&&sy.onState('expired')}},SY_TTL_MS);
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'){syClose('failed');sy.onState&&sy.onState('failed')}else sy.onState&&sy.onState(pc.connectionState)};
 return pc}
async function syOffer(){const pc=syPc();syWire(pc.createDataChannel('amk-sync',{ordered:true}));await pc.setLocalDescription(await pc.createOffer());await iceDone(pc);sy.fpLocal=sdpFpBytes(pc.localDescription.sdp);return sdpPack(pc.localDescription.sdp,'offer')}
async function syAnswer(code){const o=sdpUnpack(code);if(o.type!=='offer')throw new Error('code');const pc=syPc();sy.fpRemote=sdpFpBytes(o.sdp);pc.ondatachannel=e=>syWire(e.channel);await pc.setRemoteDescription(o);await pc.setLocalDescription(await pc.createAnswer());await iceDone(pc);sy.fpLocal=sdpFpBytes(pc.localDescription.sdp);return sdpPack(pc.localDescription.sdp,'answer')}
async function syAccept(code){const o=sdpUnpack(code);if(o.type!=='answer'||!sy.pc)throw new Error('code');sy.fpRemote=sdpFpBytes(o.sdp);await sy.pc.setRemoteDescription(o)}

async function syEnsureBackup(){
 try{
  const cur=await kvGet('vault');if(!cur)return false;
  let upd;try{upd=JSON.parse(cur).updated||''}catch{return false}
  await snapPut('avsync',cur);
  const l=await snapList();
  const entry=l.find(x=>x&&x.upd===upd&&x.k);
  if(!entry)return false;
  return await snapGet(entry.k)===cur}
 catch{return false}}

/* ---- Écran Plus > Synchroniser ---- */
function qrPlain(text){const m=QR.make(text,'L'),n=m.length,q=4,T=n+2*q;let d='';m.forEach((r,y)=>r.forEach((c,x)=>{if(c)d+=`M${x+q},${y+q}h1v1h-1z`}));
 return`<svg xmlns="http://www.w3.org/2000/svg" class="syqr" viewBox="0 0 ${T} ${T}" shape-rendering="crispEdges" role="img" aria-label="${t('sy.qr')}"><rect width="${T}" height="${T}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
const jsqrLoad=()=>window.jsQR?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='jsqr.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});
/* scanner : caméra arrière, décodage par le navigateur (BarcodeDetector) ou par jsQR ; renvoie le texte du premier code K1 lu, ou null si annulé */
function syScan(){return new Promise(async res=>{holdLock();const ov=document.createElement('div');ov.className='syscan';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',t('sy.camt'));ov.innerHTML=`<p>${t('sy.camt')}</p><video playsinline muted></video><button class="sec" id="syscx">${t('cancel')}</button>`;document.body.appendChild(ov);
 let st=null,stop=false,trap=null;const end=v=>{if(stop)return;stop=true;try{st&&st.getTracks().forEach(k=>k.stop())}catch{}ov.remove();if(trap)trap.release(true);res(v)};trap=trapOverlay(ov,()=>end(null),{focus:'#syscx'});ov.querySelector('#syscx').onclick=()=>end(null);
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
 wireBack(()=>{syClose();toPlus()});const z=$('#syz'),show_=h=>{z.hidden=false;z.innerHTML=h;z.scrollIntoView({block:'start'})},bad=(msg)=>show_(`<div class="note bad" role="alert">${msg||t('sy.bad')}</div>`);
 const txtBox=(code,onCode)=>`<details class="pwopt"><summary>${t('sy.text')}</summary>${code?`<textarea readonly id="sycode">${esc(code)}</textarea><button class="sec" id="sycp">${t('sy.copy')}</button>`:''}${onCode?`<textarea id="sypaste" placeholder="${t('sy.paste')}" aria-label="${t('sy.paste')}"></textarea><button class="sec" id="sypok">${t('sy.ok')}</button>`:''}</details>`;
 const wireTxt=onCode=>{const c=$('#sycp');if(c)c.onclick=async e=>{try{await navigator.clipboard.writeText($('#sycode').value);e.target.textContent=t('sav.copied')}catch{$('#sycode').select()}};const k=$('#sypok');if(k&&onCode)k.onclick=()=>{const v=$('#sypaste').value.trim();if(v)onCode(v)}};
 let timer=0;
 const endBtn=()=>`<button class="sec" id="syend">${t('done')}</button>`;
 const wireEnd=()=>{const b=$('#syend');if(b)b.onclick=()=>{syClose();nav('more')}};
 sy.onState=s=>{
  const e=$('#syst');
  if(s==='open'){clearTimeout(timer);if(e)e.textContent=t('sy.open')}
  else if(s==='failed'){clearTimeout(timer);if(e){e.className='note bad';e.textContent=t('sy.fail')}}
  else if(s==='expired'){clearTimeout(timer);show_(`<div class="note bad" role="alert">${t('sy.expired')}</div>${endBtn()}`);wireEnd()}
  else if(s==='cancelled'){clearTimeout(timer);show_(`<div class="note warn" role="status">${t('sy.cancelled')}</div>${endBtn()}`);wireEnd()}
  else if(s==='oversize'){clearTimeout(timer);show_(`<div class="note bad" role="alert">${t('sy.oversize')}</div>${endBtn()}`);wireEnd()}
  else if(s==='incomplete'){clearTimeout(timer);show_(`<div class="note bad" role="alert">${t('sy.incomplete')}</div>${endBtn()}`);wireEnd()}};
 const arm_=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!sy.got&&!sy.peerHello&&$('#syst')){syClose('timeout');$('#syst').className='note bad';$('#syst').textContent=t('sy.fail')}},30000)};
 sy.onHello=h=>{
  clearTimeout(timer);
  if(h.ver!==APP_VERSION){syClose('ver');return show_(`<div class="note bad" role="alert">${t('sy.ver',esc(h.ver),APP_VERSION)}</div>${endBtn()}`),wireEnd()}
  show_(`<div class="note" id="syst" role="status">${t('sy.verify')}</div><div class="sysas" id="sysas">${esc(sy.sas)}</div><div class="note">${t('sy.cats')}</div><button id="syauth">${t('sy.send')}</button><button class="sec" id="sycancel">${t('cancel')}</button>`);
  $('#syauth').onclick=async e=>{
   sy.consent=true;busy(e.target,true);
   const stEl=$('#syst');if(stEl)stEl.textContent=t('sy.sent');
   const okSend=await sySend();
   if(!okSend&&!sy.got){busy(e.target,false);return}
   e.target.disabled=true;
   if(sy.pendingData){const p=sy.pendingData;sy.pendingData=null;renderData(p)}};
  $('#sycancel').onclick=()=>{sy.pendingData=null;syClose('cancel');show_(`<div class="note warn" role="status">${t('sy.cancelled')}</div>${endBtn()}`);wireEnd()}};
 const renderData=o=>{
  const same=o.ver===APP_VERSION;
  const r=same?syncMerge(db,norm(o.d)):null,n=r?r.st.add+r.st.upd+r.st.del:0;
  show_(`<div class="note ok" role="status">${same?(n?t('sy.recu',esc(o.ver),r.st.add,r.st.upd,r.st.del):t('sy.pareil')):''}</div>${same?'':`<div class="note bad" role="alert">${t('sy.ver',esc(o.ver),APP_VERSION)}</div>`}${r&&r.cf.length?`<div class="note warn" role="alert"><ul class="list-indent">${r.cf.map(c=>`<li>${esc(t(c.k,...c.a))}</li>`).join('')}</ul></div>`:''}${same&&n?`<button id="syap">${t('sy.apply')}</button>`:''}${endBtn()}`);
  wireEnd();
  if($('#syap'))$('#syap').onclick=async e=>{
   busy(e.target,true);
   if(!await syEnsureBackup()){busy(e.target,false);return show_(`<div class="note bad" role="alert">${t('sy.bkfail')}</div>${endBtn()}`),wireEnd()}
   db=r.d;syncInit(db);log(t('log.sync',r.st.add,r.st.upd,r.st.del));await persist();
   busy(e.target,false);e.target.remove();z.querySelector('.note').textContent=t('sy.done')}};
 sy.onData=o=>{
  clearTimeout(timer);
  if(!o||o.app!=='KVES'||!o.d){syClose('bad');return bad()}
  const same=o.ver===APP_VERSION;
  if(same&&!syValidate(o.d)){syClose('bad');return bad()}
  if(same&&!sy.consent&&sy.ch&&sy.ch.readyState==='open'){sy.pendingData=o;return}
  renderData(o)};
 const accept=async code=>{try{await syAccept(code)}catch{return bad()}show_(`<div class="note" id="syst" role="status">${t('sy.wait')}</div>`);arm_()};
 $('#syA').onclick=async e=>{busy(e.target,true);let code;try{code=await syOffer()}catch{busy(e.target,false);return show_(`<div class="note bad">${t('sy.fail')}</div>`)}busy(e.target,false);
  show_(`<p>${t('sy.a1')}</p><div class="syqrbox">${qrPlain(code)}</div><p>${t('sy.a2')}</p><button id="syscan2">${t('sy.scanans')}</button>${txtBox(code,true)}`);wireTxt(accept);
  $('#syscan2').onclick=async()=>{const c=await syScan();if(c)accept(c)}};
 const answer=async code=>{let a;try{a=await syAnswer(code)}catch{return bad()}show_(`<p>${t('sy.b1')}</p><div class="syqrbox">${qrPlain(a)}</div><div class="note" id="syst" role="status">${t('sy.wait')}</div>${txtBox(a,false)}`);wireTxt();arm_()};
 $('#syB').onclick=async()=>{const c=await syScan();if(c)answer(c);else show_(txtBox('',true)),wireTxt(answer),z.querySelector('details').open=true}};
