'use strict';
/* Auto Manag KVES · signé KVES · chiffrement (AES-256-GCM, PBKDF2) et stockage local (IndexedDB). Aucune donnée ne quitte l'appareil. */
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=a=>{const u=new Uint8Array(a);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* ---- Stockage local : IndexedDB (le coffre est déjà chiffré) ---- */
const DBN='amk-v1-db';   // nom propre à cette application (évite tout conflit avec une autre application du même site)
const openDb=name=>new Promise((res,rej)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))});
const idb=()=>openDb(DBN);
const kvGet=async(k,name)=>{const d=await(name?openDb(name):idb());try{return await new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}finally{d.close()}};
const kvSet=async(k,v)=>{if(k==='vault'&&typeof movOn==='function'&&movOn())throw new Error('moved');const d=await idb();try{return await new Promise((res,rej)=>{const x=d.transaction('kv','readwrite');x.objectStore('kv').put(v,k);x.oncomplete=()=>res();x.onerror=x.onabort=()=>rej(x.error||new Error('abort'))})}finally{d.close()}};
const kvClear=async()=>{await devDrop();await safeDrop();const d=await idb();try{return await new Promise((res,rej)=>{const x=d.transaction('kv','readwrite'),o=x.objectStore('kv');o.delete('vault');o.delete('vault.bak');x.oncomplete=()=>res();x.onerror=()=>rej(x.error);x.onabort=()=>rej(x.error)})}finally{d.close()}};
const DEVN='amk-dev-v1',SAFEN='amk-safe-v1';
const putIn=async(name,k,v)=>{const d=await openDb(name);try{await new Promise((res,rej)=>{const x=d.transaction('kv','readwrite');v===undefined?x.objectStore('kv').delete(k):x.objectStore('kv').put(v,k);x.oncomplete=()=>res();x.onerror=x.onabort=()=>rej(x.error||new Error('abort'))})}finally{d.close()}};
const devPut=(k,v)=>putIn(DEVN,k,v);
/* V2.1.88 : la clé d'appareil (mode sans mot de passe) a une copie dans la base de secours : si la sienne disparaît, elle est remise en place */
const devKey=async create=>{let k=await kvGet('dk',DEVN);if(!k){try{k=await safeGet('dk');if(k)await devPut('dk',k)}catch{}}if(!k&&create){k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await devPut('dk',k)}if(k)try{if(!await safeGet('dk'))await safePut('dk',k)}catch{}return k};
const devDrop=async()=>{try{await devPut('dk')}catch{}};
const devWrap=async raw=>seal(await devKey(true),raw);
const devOpen=async o=>{const k=await devKey(false);if(!k)throw new Error('nodevkey');return aesOpen(k,o)};
async function getVault(){let s=await kvGet('vault');if(!s&&await kvGet('vault.bak'))return null;return s}

/* ---- V2.1.88 : copies de secours automatiques, dans une base à part (amk-safe-v1), jamais touchée par une mise à jour ----
   Les 8 dernières copies du coffre (déjà chiffré : aucune donnée en clair), prises au premier lancement de chaque jour, à l'ouverture d'une nouvelle version,
   avant d'installer une mise à jour, avant une restauration. Index « snapi » (petit) + une entrée par copie ; « last » = dernier coffre enregistré. Effacées seulement par « Réinitialiser tout ». */
const SNAP_MAX=8;
const safeGet=k=>kvGet(k,SAFEN),safePut=(k,v)=>putIn(SAFEN,k,v);
const safeDrop=async()=>{try{const l=(await safeGet('snapi'))||[];for(const x of l)await safePut(x.k);for(const k of['snapi','last','dk','dir','dirAt'])await safePut(k)}catch{}};
const expS=s=>{const o=JSON.parse(s);delete o.dk;return JSON.stringify(o)};   // copie exportable : sans la clé d'appareil
async function snapList(){try{return(await safeGet('snapi'))||[]}catch{return[]}}
async function snapPut(why,s){try{s=s||await kvGet('vault');if(!s)return false;let upd;try{upd=JSON.parse(s).updated||''}catch{return false}
 const l=await snapList();if(l[0]&&l[0].upd===upd&&await safeGet(l[0].k)===s)return false;const k='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 await safePut(k,s);l.unshift({k,at:new Date().toISOString(),ver:typeof APP_VERSION==='string'?APP_VERSION:'',why,upd});for(const x of l.slice(SNAP_MAX))await safePut(x.k);await safePut('snapi',l.slice(0,SNAP_MAX));return true}catch{return false}}
const snapGet=k=>safeGet(k);
const lastPut=s=>safePut('last',s).catch(()=>{});   // miroir du dernier coffre enregistré, dans la base de secours

/* ---- V2.1.88 : sauvegarde automatique dans un dossier choisi (ordinateur : Chrome, Edge). Copie chiffrée écrite après chaque enregistrement ---- */
/* V2.1.103 : -O = ordinateur ; les copies datées d'avant restent reconnues ; l'ancienne « dernière copie », remplacée, est retirée après l'écriture réussie de la nouvelle */
const DIR_OLD='AutoManagKVES-derniere.kves',DIR_LAST='AutoManagKVES-derniere-O.kves',DIR_RE=/^AutoManagKVES_\d{4}-\d\d-\d\d(-O)?\.kves$/,DIR_KEEP=30;
const dirOk=()=>typeof showDirectoryPicker==='function';
async function dirGet(){try{return(await safeGet('dir'))||null}catch{return null}}
async function dirPerm(h,ask){const o={mode:'readwrite'};try{if(!h.queryPermission||await h.queryPermission(o)==='granted')return true;return ask?await h.requestPermission(o)==='granted':false}catch{return false}}
async function dirWrite(h){h=h||await dirGet();if(!h||!await dirPerm(h,false))return false;const s=await kvGet('vault');if(!s)return false;const x=expS(s),day=new Date().toISOString().slice(0,10);
 for(const n of[DIR_LAST,'AutoManagKVES_'+day+'-O.kves']){const f=await h.getFileHandle(n,{create:true}),w=await f.createWritable();await w.write(x);await w.close()}
 try{await h.removeEntry(DIR_OLD)}catch{}
 try{const old=[];for await(const n of h.keys())if(DIR_RE.test(n))old.push(n);old.sort().reverse();for(const n of old.slice(DIR_KEEP))await h.removeEntry(n)}catch{}
 await safePut('dirAt',new Date().toISOString());return true}
let dirT=0;const dirSoon=()=>{clearTimeout(dirT);dirT=setTimeout(()=>dirWrite().catch(()=>{}),2000)};

/* ---- Chiffrement : mot de passe -> clé qui protège la clé des données (AES-256-GCM) ---- */
async function kek(secret,salt,iter){const base=await crypto.subtle.importKey('raw',enc.encode(secret),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(key,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes))}}
async function aesOpen(key,o){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},key,unb64(o.ct)))}
async function wrap(secret,iter,raw){const salt=crypto.getRandomValues(new Uint8Array(16));return{salt:b64(salt),iter,...await seal(await kek(secret,salt,iter),raw)}}
async function unwrap(secret,w){return aesOpen(await kek(secret,unb64(w.salt),w.iter),w)}
const importDek=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',true,['encrypt','decrypt']);
const normRk=s=>s.toUpperCase().replace(/[^A-Z2-7]/g,'');
function newRk(){const a=crypto.getRandomValues(new Uint8Array(20)),al='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='',o='';for(const b of a)bits+=b.toString(2).padStart(8,'0');for(let i=0;i<160;i+=5)o+=al[parseInt(bits.substr(i,5),2)];return o.match(/.{4}/g).join('-')}

