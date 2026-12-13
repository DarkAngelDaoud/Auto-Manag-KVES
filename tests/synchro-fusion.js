// Tests 2.1.89+ : moteur de fusion et validation de la synchronisation (sans navigateur). Lancés par run.js
const fs=require('fs');let ok=0,ko=0;const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};
global.subs={};eval(fs.readFileSync(__dirname+'/../synchro.js','utf8').replace(/^'use strict';/,'').replace(/\bconst (SYNC_COLS|SYNC_OBJS|SYNC_MAPS|SY_BAD_KEYS|syPlainObj|sySafeKey|SY_FUTURE_MS|syncSig|syncSnap|syncInit|syncT)\b/g,'global.$1').replace(/let syncPrev=null;/,'global.syncPrev=null;').replace(/function (syNoProto|syValidIso|syValidate|syncStamp|syncMerge)\(/g,'global.$1=function('));
const base=()=>({v:2,params:{plafond:200000},entreprise:{nom:'KVES'},paramsAn:{},logos:{},verifie:{},activites:[],clients:[{id:'c1',nom:'Ali',cree:'2026-01-01T00:00:00Z'}],prestations:[],taches:[],documents:[],encaissements:[],depenses:[],recurrentes:[],devis:[],avoirs:[],catDep:[{id:'mat',nom:'Matériel'}],declarations:[],journal:[{d:'2026-01-01T00:00:00Z',e:'Création'}],lastBackup:null});
const clone=o=>JSON.parse(JSON.stringify(o));
// deux appareils partent du même état
let A=base();syncInit(A);let B=clone(A);
// A : ajoute un client et modifie Ali ; B : ajoute une dépense, puis modifie Ali plus tard
A.clients.push({id:'c2',nom:'Karim',cree:'2026-02-01T00:00:00Z'});A.clients[0].tel='0600';syncStamp(A,'2026-03-01T10:00:00Z');
const pB=syncSnap(B);global.syncPrev=pB;B.depenses.push({id:'d1',montant:5000,date:'2026-03-01',cree:'2026-03-01T00:00:00Z'});B.clients[0].nom='Ali B.';syncStamp(B,'2026-03-02T10:00:00Z');
let r=syncMerge(A,B);
T('ajouts des deux côtés gardés (client de A, dépense de B)',r.d.clients.some(c=>c.id==='c2')&&r.d.depenses.some(d=>d.id==='d1'));
T('même enregistrement modifié des deux côtés : la version la plus récente gagne',r.d.clients.find(c=>c.id==='c1').nom==='Ali B.');
T('la fusion est la même dans les deux sens',JSON.stringify(syncMerge(B,A).d.clients.find(c=>c.id==='c1'))===JSON.stringify(r.d.clients.find(c=>c.id==='c1'))&&syncMerge(B,A).d.clients.length===r.d.clients.length);
T('les données d\'origine ne sont pas modifiées',A.depenses.length===0&&B.clients.length===1);
// suppression
global.syncPrev=syncSnap(A);A.catDep=[];syncStamp(A,'2026-03-03T10:00:00Z');
T('suppression tracée (db._del)',!!A._del['catDep|mat']);
r=syncMerge(B,A);T('suppression transmise à l\'autre appareil',!r.d.catDep.some(c=>c.id==='mat'));
// modification après suppression : gardée
const B2=clone(B);B2.catDep[0].nom='Matériel pro';B2.catDep[0]._m='2026-03-04T10:00:00Z';r=syncMerge(A,B2);T('modifié après la suppression : gardé',r.d.catDep.some(c=>c.id==='mat'));
// réglages
global.syncPrev=syncSnap(A);A.entreprise={nom:'KVES Services'};syncStamp(A,'2026-03-05T10:00:00Z');r=syncMerge(B,A);T('réglages : le plus récent gagne',r.d.entreprise.nom==='KVES Services');
r=syncMerge(A,base());T('appareil neuf : ses réglages par défaut n\'écrasent rien',r.d.entreprise.nom==='KVES Services');
// journal
T('journal : réuni sans doublon',syncMerge(A,B).d.journal.length===1);
// conflit de numéro de facture
const X=base(),Y=base();X.documents.push({id:'f1',type:'facture',numero:'2026-005',cree:'2026-03-01T00:00:00Z'});Y.documents.push({id:'f2',type:'facture',numero:'2026-005',cree:'2026-03-01T00:00:00Z'});
r=syncMerge(X,Y);T('même numéro de facture sur deux appareils : les deux gardées et conflit signalé',r.d.documents.length===2&&r.cf.some(c=>c.k==='sy.cf.num'&&c.a[0]==='2026-005'));
// statistiques
r=syncMerge(B,A);T('compte des ajouts, mises à jour et suppressions',r.st.add>=1&&r.st.del>=1);
// validation stricte (schéma, doublons, dates futures, pollution de prototype)
T('validation : coffre sain accepté',syValidate(base()));
const dup=base();dup.clients.push({id:'c1',nom:'Doublon',cree:'2026-01-02T00:00:00Z'});
T('validation : identifiant en double refusé',!syValidate(dup));
const fut=base();fut.clients[0]._m='2099-01-01T00:00:00Z';
T('validation : date future refusée',!syValidate(fut));
const pp=JSON.parse('{"v":2,"logos":{"__proto__":{"polluted":true}}}');
T('validation : clé __proto__ refusée',!syValidate(pp));
const badJ=base();badJ.journal='pas un tableau';
T('validation : journal non tableau refusé',!syValidate(badJ));
let threw=false;try{syncMerge(base(),pp)}catch{threw=true}
T('syncMerge : clé __proto__ bloquée',threw&&({}).polluted===undefined);
console.log(ok+' OK, '+ko+' échecs');process.exit(ko?1:0);
