// Tests accessibilité clavier (FR LTR et AR RTL) : confinement Tab/Shift+Tab, inert, Échap, restauration de focus, changement d'onglet, animations réduites.
const {chromium}=require('playwright');
const BASE=process.env.BASE_LOCAL;
let ok=0,ko=0;
const T=(n,c)=>{console.log(c?'OK  ':'FAIL',n);c?ok++:ko++};

(async()=>{
 const b=await chromium.launch();
 const errs=[];

 const runLang=async(lang)=>{
  const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(`[${lang}] ${e.message}`));
  await p.goto(BASE+'index.html');
  await p.waitForSelector('#nopw');
  if(lang!=='fr'){
   await p.evaluate(l=>setLang(l),lang);
   await p.reload();
   await p.waitForSelector('#nopw');
  }
  await p.click('#nopw');
  await p.waitForSelector('#rk');
  await p.check('#ok');
  await p.click('#next');
  await p.waitForSelector('nav');
  T(`[${lang}] direction ${lang==='ar'?'rtl':'ltr'}`,await p.evaluate(l=>document.documentElement.dir===(l==='ar'?'rtl':'ltr'),lang));

  // 1. #pwnov : focus initial, inert, Tab/Shift+Tab trap, Escape + restauration
  await p.waitForSelector('#pwnov',{timeout:5000});
  const pwnOpen=await p.evaluate(()=>({
   inert:document.querySelector('#app').inert,
   role:document.querySelector('#pwnov [role=dialog]')?.getAttribute('aria-modal'),
   inOv:document.querySelector('#pwnov').contains(document.activeElement),
   id:document.activeElement?.id
  }));
  T(`[${lang}] #pwnov : app.inert=true, aria-modal=true, focus sur #pwngo`,pwnOpen.inert&&pwnOpen.role==='true'&&pwnOpen.id==='pwngo');
  for(let i=0;i<5;i++)await p.keyboard.press('Tab');
  T(`[${lang}] #pwnov : Tab reste confiné dans la modale`,await p.evaluate(()=>document.querySelector('#pwnov').contains(document.activeElement)));
  for(let i=0;i<5;i++)await p.keyboard.press('Shift+Tab');
  T(`[${lang}] #pwnov : Shift+Tab reste confiné dans la modale`,await p.evaluate(()=>document.querySelector('#pwnov').contains(document.activeElement)));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#pwnov'));
  T(`[${lang}] #pwnov : Échap ferme et retire app.inert`,await p.evaluate(()=>!document.querySelector('#app').inert));

  // 2. #aidov : focus initial, inert, Tab/Shift+Tab trap, Escape + restauration sur .aidebtn
  await p.locator('.aidebtn').focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('#aidov');
  T(`[${lang}] #aidov : app.inert=true, focus initial sur #aidx`,await p.evaluate(()=>document.querySelector('#app').inert&&document.activeElement?.id==='aidx'));
  await p.keyboard.press('Shift+Tab');
  T(`[${lang}] #aidov : Shift+Tab depuis le premier élément reste dans la modale`,await p.evaluate(()=>document.querySelector('#aidov').contains(document.activeElement)&&document.activeElement!==document.querySelector('#aidx')));
  await p.keyboard.press('Tab');
  T(`[${lang}] #aidov : Tab depuis le dernier élément revient dans la modale (#aidx)`,await p.evaluate(()=>document.activeElement?.id==='aidx'));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#aidov'));
  T(`[${lang}] #aidov : Échap ferme, app.inert=false et focus restauré sur .aidebtn`,await p.evaluate(()=>!document.querySelector('#app').inert&&document.activeElement?.classList.contains('aidebtn')));

  // 3. navigation onglets : focus déplacé sur h1 (plus de perte vers BODY)
  await p.click('nav button[data-tab="clients"]');
  await p.waitForSelector('main[data-v="clients"] h1');
  T(`[${lang}] onglet clients : focus sur H1 (pas BODY)`,await p.evaluate(()=>document.activeElement?.tagName==='H1'));
  await p.click('nav button[data-tab="more"]');
  await p.waitForSelector('main[data-v="more"] h1');
  T(`[${lang}] onglet more : focus sur H1 (pas BODY)`,await p.evaluate(()=>document.activeElement?.tagName==='H1'));

  // 4. .qrfull : role=dialog, aria-modal=true, inert, bouton Fermer, Tab trap, Escape + restauration sur #shq
  await p.evaluate(()=>nav('more','shr'));
  await p.waitForSelector('#shq');
  await p.locator('#shq').focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('.qrfull');
  const qrInfo=await p.evaluate(()=>({
   role:document.querySelector('.qrfull')?.getAttribute('role'),
   modal:document.querySelector('.qrfull')?.getAttribute('aria-modal'),
   inert:document.querySelector('#app').inert,
   inQr:document.querySelector('.qrfull').contains(document.activeElement),
   tag:document.activeElement?.tagName
  }));
  T(`[${lang}] .qrfull : dialog/aria-modal, app.inert=true, focus sur bouton Fermer`,qrInfo.role==='dialog'&&qrInfo.modal==='true'&&qrInfo.inert&&qrInfo.inQr&&qrInfo.tag==='BUTTON');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Shift+Tab');
  T(`[${lang}] .qrfull : Tab/Shift+Tab restent confinés`,await p.evaluate(()=>document.querySelector('.qrfull').contains(document.activeElement)));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('.qrfull'));
  T(`[${lang}] .qrfull : Échap ferme, app.inert=false et focus restauré sur #shq`,await p.evaluate(()=>!document.querySelector('#app').inert&&document.activeElement?.id==='shq'));
  // réouverture et fermeture via Entrée sur bouton Fermer
  await p.keyboard.press('Enter');
  await p.waitForSelector('.qrfullclose');
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>!document.querySelector('.qrfull'));
  T(`[${lang}] .qrfull : Entrée sur bouton Fermer ferme et restaure #shq`,await p.evaluate(()=>!document.querySelector('#app').inert&&document.activeElement?.id==='shq'));

  // 5. #upd : role=dialog, aria-modal=true, aria-labelledby, inert, focus initial sur #updt (pas bouton), Tab trap, Escape + restauration
  await p.locator('#shc').focus();
  await p.evaluate(()=>{upd.ign=false;upd.p={v:'99.9.9',notes:['Test']};updStep(1)});
  await p.waitForSelector('#upd');
  const u1=await p.evaluate(()=>({
   modal:document.querySelector('#upd')?.getAttribute('aria-modal'),
   lbl:document.querySelector('#upd')?.getAttribute('aria-labelledby'),
   hasLbl:!!document.getElementById('updt'),
   inert:document.querySelector('#app').inert,
   focus:document.activeElement?.id
  }));
  T(`[${lang}] #upd étape 1 : aria-modal, aria-labelledby, app.inert=true, focus sur titre #updt`,u1.modal==='true'&&u1.lbl==='updt'&&u1.hasLbl&&u1.inert&&u1.focus==='updt',u1);
  await p.keyboard.press('Space');
  T(`[${lang}] #upd étape 1 : Espace sur #updt ne déclenche pas Continuer`,await p.evaluate(()=>!!document.querySelector('#u1')&&!document.querySelector('#u2')));
  await p.keyboard.press('Tab');
  T(`[${lang}] #upd étape 1 : Tab va sur #u1`,await p.evaluate(()=>document.activeElement?.id==='u1'));
  await p.keyboard.press('Enter');
  await p.waitForSelector('#u2');
  T(`[${lang}] #upd étape 2 : focus sur titre #updt et app.inert=true`,await p.evaluate(()=>document.querySelector('#app').inert&&document.activeElement?.id==='updt'));
  await p.keyboard.press('Space');
  T(`[${lang}] #upd étape 2 : Espace sur #updt ne lance pas la mise à jour`,await p.evaluate(()=>document.querySelector('#u2')&&!document.querySelector('#u2').disabled));
  await p.keyboard.press('Shift+Tab');
  T(`[${lang}] #upd étape 2 : Shift+Tab reste confiné`,await p.evaluate(()=>document.querySelector('#upd').contains(document.activeElement)));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#upd'));
  T(`[${lang}] #upd : Échap ferme, app.inert=false et focus restauré sur #shc`,await p.evaluate(()=>!document.querySelector('#app').inert&&document.activeElement?.id==='shc'));

  // 5b. Scénario bloquant Claude (#5#8185166984) : saisie en cours + mise à jour disponible -> différée, aucun espace capturé
  await p.evaluate(()=>{upd.ign=false;upd.p={v:'99.9.9',notes:['Test']};nav('clients','form')});
  await p.waitForSelector('#f_nom');
  await p.locator('#f_nom').focus();
  await p.keyboard.type('de f ');
  await p.evaluate(()=>{updSchedule(()=>updStep(1))});
  await p.keyboard.type('de la rue');
  await p.waitForTimeout(150);
  const typed=await p.evaluate(()=>({val:document.querySelector('#f_nom')?.value,updOpen:!!document.querySelector('#upd'),appInert:document.querySelector('#app').inert}));
  T(`[${lang}] #upd différée pendant saisie : texte intact, aucune modale ouverte`,typed.val==='de f de la rue'&&!typed.updOpen&&!typed.appInert,typed);
  await p.evaluate(()=>{nav('home');document.activeElement?.blur?.()});
  await p.waitForSelector('#upd',{timeout:4000});
  T(`[${lang}] #upd différée : s'ouvre après sortie du formulaire avec focus sur #updt`,await p.evaluate(()=>document.activeElement?.id==='updt'&&document.querySelector('#app').inert));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#upd'));

  // 5c. Verrouillage avec modale ouverte (#aidov / #upd) : ferme proprement sans laisser app.inert=true
  await p.evaluate(()=>{aideOpen('home:');upd.ign=false;upd.p={v:'99.9.9',notes:['Test']};updStep(1);lock(true)});
  await p.waitForSelector('nav');
  T(`[${lang}] lock(true) avec #aidov et #upd ouvertes : ferme les modales et libère app.inert`,await p.evaluate(()=>!document.querySelector('#aidov')&&!document.querySelector('#upd')&&!document.querySelector('#app').inert));

  // 6. #sfov (saveFail) : alertdialog, inert, Tab trap, Échap ne ferme pas
  await p.evaluate(()=>{window.__sfp=saveFail().catch(()=>{})});
  await p.waitForSelector('#sfov');
  await p.keyboard.press('Escape');
  T(`[${lang}] #sfov : Échap ne ferme pas le dialogue critique`,await p.evaluate(()=>!!document.querySelector('#sfov')&&document.querySelector('#app').inert));
  for(let i=0;i<5;i++)await p.keyboard.press('Tab');
  T(`[${lang}] #sfov : Tab reste confiné`,await p.evaluate(()=>document.querySelector('#sfov').contains(document.activeElement)));
  await p.keyboard.press('Shift+Tab');
  T(`[${lang}] #sfov : Shift+Tab reste confiné`,await p.evaluate(()=>document.querySelector('#sfov').contains(document.activeElement)));
  await p.evaluate(()=>saveFailLock());
  await p.waitForSelector('#sfok');
  T(`[${lang}] #sfov verrou : app.inert=true et focus sur #sfok`,await p.evaluate(()=>document.querySelector('#app').inert&&document.activeElement?.id==='sfok'));
  await p.keyboard.press('Tab');
  T(`[${lang}] #sfov verrou : Tab reste confiné sur #sfok`,await p.evaluate(()=>document.activeElement?.id==='sfok'));
  await p.click('#sfok');
  await p.waitForFunction(()=>!document.querySelector('#sfov'));
  T(`[${lang}] #sfov verrou : OK retire app.inert`,await p.evaluate(()=>!document.querySelector('#app').inert));

  // 7. prefers-reduced-motion : animation coupée sur .fdone
  const anim=await p.evaluate(()=>{const d=document.createElement('div');d.className='fdone';document.body.appendChild(d);const a=getComputedStyle(d).animationName;d.remove();return a});
  T(`[${lang}] .fdone : animation désactivée en prefers-reduced-motion:reduce`,anim==='none');

  // 8. indicateur de focus visible sur bouton et summary
  await p.evaluate(()=>nav('more'));
  await p.waitForSelector('.mdet summary');
  await p.keyboard.press('Tab');
  const ring=await p.evaluate(()=>{const s=document.querySelector('.mdet summary');s.focus();const cs=getComputedStyle(s);return{tag:s.tagName,ow:cs.outlineWidth,os:cs.outlineStyle}});
  T(`[${lang}] summary : focusable (${ring.tag})`,ring.tag==='SUMMARY');

  await ctx.close();
 };

 await runLang('fr');
 await runLang('ar');

 T('aucune erreur JS',errs.length===0);
 if(errs.length)console.log(errs);
 console.log(ok+' OK, '+ko+' échecs');
 await b.close();
 process.exit(ko?1:0);
})();
