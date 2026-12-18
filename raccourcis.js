/* Auto Manag KVES · signé KVES · V2.1.98 : raccourcis de l'icône (appui long) et ouverture d'un fichier de sauvegarde .kves depuis l'ordinateur. Rien ne s'ouvre avant le déverrouillage ; rien n'est restauré sans confirmation. */
const raccEnc=()=>{route.ret={tab:'home'};route.pre=null;nav('more','encform')},raccFac=()=>{route.fd=null;nav('inv','form')},raccEch=()=>nav('ech');
// l'adresse ne choisit que parmi trois écrans écrits ici ; toute autre valeur est ignorée
const raccDe=u=>{let k=null;try{k=new URL(u,location.href).searchParams.get('raccourci')}catch{}return k==='encaissement'?raccEnc:k==='facture'?raccFac:k==='echeances'?raccEch:null};
const racc={k:raccDe(location.href),f:null};
if(/[?&]raccourci=/.test(location.search))history.replaceState(null,'',location.pathname);
// une saisie en cours n'est jamais remplacée par un raccourci
const raccSaisie=()=>/form$/.test(route.sub||'');
// appelé par viewApp, donc seulement coffre ouvert : renvoie vrai si un autre écran vient d'être ouvert
function raccSuite(){if(!db)return false;if(racc.f!==null){const x=racc.f;racc.f=null;racc.k=null;nav('more','sav');raccRemplir(x);return true}if(racc.k){const k=racc.k;racc.k=null;k();return true}return false}
function raccRemplir(x){const z=$('#imptxt');if(!z)return;z.value=x;const b=document.createElement('p');b.className='note ok';b.setAttribute('role','status');b.textContent=t('racc.kves');z.before(b);b.scrollIntoView({block:'center'})}
// nouvel appareil : le fichier ouvert va dans l'écran « Restaurer une sauvegarde »
function raccNeuf(){racc.k=null;if(racc.f===null)return false;const x=racc.f;racc.f=null;viewImportStart();raccRemplir(x);return true}
if('launchQueue' in window)launchQueue.setConsumer(async p=>{try{
 const h=p.files&&p.files[0];
 if(h){const f=await h.getFile();if(f.size>BK_MAX)return;const x=(await f.text()).trim();if(!okBackup(x)){if(db&&!raccSaisie()){nav('more','sav');err(t('sav.invalid'))}return}racc.f=x;if(db){if(!raccSaisie())raccSuite()}else if($('#nopw'))raccNeuf();return}
 const k=p.targetURL&&raccDe(p.targetURL);if(k&&db&&!raccSaisie()&&!(route.tab==='home'&&document.getElementById('aidov')))k()}catch{}});
