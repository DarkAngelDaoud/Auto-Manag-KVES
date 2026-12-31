// Tests de régression AM-1 (mode.undefined) et AM-2 (avertissements EN/AR et balisage FR/LTR des règles légales)
const {chromium}=require('playwright');const BASE=process.env.BASE_LOCAL;let ok=0,ko=0;const T=(n,c,d='')=>{console.log((c?'OK  ':'FAIL'),n,d?'— '+d:'');c?ok++:ko++};
(async()=>{
 const b=await chromium.launch();
 for(const [lg,expMode,expWarn,expSrc] of [
  ['fr','Espèces',null,'Source'],
  ['en','Cash','Legal texts are shown in French.','Source'],
  ['ar','نقداً','النصوص القانونية معروضة بالفرنسية.','المصدر']
 ]){
  const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(BASE+'index.html');
  if(lg!=='fr'){
   await p.evaluate(l=>localStorage.setItem('amk.lang',l),lg);
   await p.reload();
  }
  await p.locator('#pwopt').evaluate(d=>d.open=true);
  await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');
  await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');

  // AM-1 : données d'exemple avec mode:'esp'
  await p.evaluate(()=>nav('more','demo'));
  await p.waitForSelector('#dl');await p.click('#dl');
  await p.waitForFunction(()=>db.encaissements.length>0&&!route.sub,{timeout:10000});
  const demoModes=await p.evaluate(()=>({n:db.encaissements.length,allEsp:db.encaissements.length>0&&db.encaissements.every(e=>e.mode==='esp')}));
  T(`AM-1 (${lg}) demo() crée des encaissements avec mode="esp"`,demoModes.allEsp,JSON.stringify(demoModes));

  await p.evaluate(()=>nav('more','enc'));
  await p.waitForFunction(()=>route.sub==='enc'&&!!document.querySelector('.list .card'),{timeout:10000});
  const encDemo=await p.evaluate(()=>({txt:document.querySelector('.list').textContent,bad:document.querySelector('.list').textContent.includes('mode.')}));
  T(`AM-1 (${lg}) exemples affichent "${expMode}" sans mode.undefined`,!encDemo.bad&&encDemo.txt.includes(expMode));

  // AM-1 : encaissements avec mode absent (undefined), vide ('') et inconnu ('inconnu')
  await p.evaluate(()=>{
   const a=db.activites[0].id,d=localIso();
   db.encaissements=[
    {id:'m_undef',clientId:null,activiteId:a,date:d,montant:10000,note:'sans mode'},
    {id:'m_empty',clientId:null,activiteId:a,date:d,montant:20000,mode:'',note:'mode vide'},
    {id:'m_unk',clientId:null,activiteId:a,date:d,montant:30000,mode:'inconnu',note:'mode inconnu'},
    {id:'m_ok',clientId:null,activiteId:a,date:d,montant:40000,mode:'esp',note:'mode esp'}
   ];
   nav('more','enc');
  });
  await p.waitForSelector('.list .card');
  const encEdge=await p.evaluate(()=>{
   const txt=document.querySelector('.list').textContent;
   const cards=[...document.querySelectorAll('.list .card')].map(c=>({note:(c.querySelector('.mute')||{}).textContent,l2Spans:c.querySelectorAll('.l2 span').length}));
   return{txt,cards};
  });
  const okCard=encEdge.cards.find(c=>c.note==='mode esp');
  const emptySpans=encEdge.cards.filter(c=>c.note!=='mode esp').every(c=>c.l2Spans===1);
  T(`AM-1 (${lg}) mode absent/vide/inconnu masqué sans fuite mode.*`,!/mode\./.test(encEdge.txt)&&emptySpans&&okCard&&okCard.l2Spans===2,JSON.stringify(encEdge.cards));

  // AM-2 : écran Règles légales
  await p.evaluate(()=>nav('more','regles'));
  await p.waitForSelector('#rgrest');
  const rg=await p.evaluate(()=>{
   const warn=document.getElementById('rgfr');
   const rules=REGLES.map(r=>({id:r.id,t:r.t,s:r.s}));
   const bFr=[...document.querySelectorAll('#rgrest .card > b[lang="fr"][dir="ltr"]')].length;
   const sFr=[...document.querySelectorAll('#rgrest .card .mute > span[lang="fr"][dir="ltr"]')].length;
   const totalCards=rules.length+REVUE_IDS.filter(i=>rules.some(r=>r.id===i)).length;
   const hasSrcLabel=document.querySelector('#rgrest .card .mute')?.textContent||'';
   const ov=document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
   const pf1=rules.find(r=>r.id==='pf1');
   return{
    warnText:warn?warn.textContent:null,
    warnRole:warn?warn.getAttribute('role'):null,
    bFr,sFr,totalCards,hasSrcLabel,ov,
    pf1Intact:!!(pf1&&pf1.t==="Plafond du chiffre d'affaires annuel encaissé : prestations de services"),
    htmlDir:document.documentElement.dir
   };
  });
  if(expWarn===null){
   T(`AM-2 (${lg}) pas d'avertissement de langue française en FR`,rg.warnText===null);
  }else{
   T(`AM-2 (${lg}) avertissement exact affiché`,rg.warnText===expWarn&&rg.warnRole==='note',JSON.stringify(rg.warnText));
  }
  T(`AM-2 (${lg}) tous les blocs et sources juridiques balisés lang="fr" dir="ltr"`,rg.bFr===rg.totalCards&&rg.sFr===rg.totalCards&&rg.pf1Intact,JSON.stringify({bFr:rg.bFr,sFr:rg.sFr,totalCards:rg.totalCards}));
  T(`AM-2 (${lg}) libellé source conservé dans la langue active et 0 débordement`,rg.hasSrcLabel.includes(expSrc)&&rg.ov,JSON.stringify({dir:rg.htmlDir,ov:rg.ov,src:rg.hasSrcLabel.slice(0,40)}));
  T(`AM-2 (${lg}) zéro erreur JS/CSP`,errs.length===0,JSON.stringify(errs));

  if(lg==='ar'){
   const a=await p.evaluate(()=>{const d=JSON.stringify(LANGS.ar),h=JSON.stringify(window.AIDE_T.ar),days=[0,1,2,3,11,33,100].map(n=>t('inN',n));return{
    lock:h.includes('القفل (أعلى اليسار)')&&!h.includes('القفل (أعلى اليمين)'),
    clients:!/(عميل|عملاء|العملاء)/.test(d+h)&&t('sy.clients')==='أفضل الزبناء',
    credit:t('av.title')==='إشعار دائن'&&!/(فاتورة دائنة|الفواتير الدائنة)/.test(d+h),
    declarations:t('decl',2026,'T1')==='تصريح 2026 T1'&&t('more.decl')==='التصريحات'&&!/(إقرار|الإقرارات)/.test(d+h),
    days,
    duty:t('sm.dc').includes('الواجب التكميلي')&&t('sm.warn').includes('إدارة الضرائب')&&t('sm.warn.m').includes('الواجب التكميلي')&&!/(شباكك|الاشتراك التكميلي)/.test(d),
    backup:t('sav.restore')==='استرجاع'&&h.includes('استرجاع نسخة')&&!h.includes('استعادة نسخة'),
    months:LANGS.ar.m[10]==='نونبر'&&LANGS.ar.m[11]==='دجنبر'
   }});
   T('AM-3 arabe : position du cadenas annoncée en haut à gauche',a.lock,JSON.stringify(a.lock));
   T('AM-4 arabe : زبون / زبناء cohérents dans interface et aide',a.clients,JSON.stringify(a.clients));
   T('AM-5 arabe : avoir harmonisé en إشعار دائن',a.credit,JSON.stringify(a.credit));
   T('AM-6 arabe : déclaration harmonisée en تصريح',a.declarations,JSON.stringify(a.declarations));
   T('AM-7 arabe : pluriels des jours zéro/un/deux/3/11/33/100',JSON.stringify(a.days)===JSON.stringify(['بعد 0 يوم','بعد يوم واحد','بعد يومين','بعد 3 أيام','بعد 11 يومًا','بعد 33 يومًا','بعد 100 يوم']),JSON.stringify(a.days));
   T('AM-8 arabe : الواجب التكميلي et إدارة الضرائب',a.duty,JSON.stringify(a.duty));
   T('AM-10 arabe : استرجاع pour restaurer une sauvegarde',a.backup,JSON.stringify(a.backup));
   T('AM-10 arabe : نونبر، دجنبر',a.months,JSON.stringify(a.months));
  }
  if(lg==='en'){
   const e=await p.evaluate(()=>{const h=JSON.stringify(window.AIDE_T.en),d=JSON.stringify(LANGS.en);return{
    currency:!/(MAD)/.test(d+h)&&t('loi.plafG').includes('DH')&&t('sm.ca').includes('DH'),
    labels:h.includes('My business')&&!h.includes('My company')&&h.includes('Receipts')&&!h.includes('Collections')&&h.includes('Walk-in customer (no record)')&&!h.includes('Walk-in client (no file)')&&h.includes('Declaration period')&&h.includes('Payment period'),
    duty:t('sm.dc').includes('Supplementary duty')&&t('sm.warn.m').includes('supplementary duty')&&t('sm.warn.m').includes('tax office')&&!t('sm.warn.m').includes('complementary contribution'),
    password:t('err.pwweak').includes('more varied characters')
   }});
   T('AM-8 EN : supplementary duty et tax office cohérents',e.duty,JSON.stringify(e.duty));
   T('AM-9 EN : My business, Receipts, Walk-in customer, Declaration/Payment period',e.labels,JSON.stringify(e.labels));
   T('AM-10 EN : DH uniforme et formulation varied characters',e.currency&&e.password,JSON.stringify({currency:e.currency,password:e.password}));
  }

  await ctx.close();
 }
 await b.close();
 console.log(ok+' OK, '+ko+' échecs');
 process.exit(ko?1:0);
})();
