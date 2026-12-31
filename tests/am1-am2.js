const fs=require('fs');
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
  await ctx.close();
 }

 // AM-1 export CSV (mode absent/inconnu) + AM-7 pluriels arabes + AM-3..10 lexique
 {
  const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,serviceWorkers:"block"});
  const p=await ctx.newPage();const errs=[];
  p.on("pageerror",e=>errs.push(e.message));
  await p.goto(BASE+"index.html");
  await p.evaluate(()=>localStorage.setItem("amk.lang","ar"));
  await p.reload();
  await p.locator("#pwopt").evaluate(d=>d.open=true);
  await p.fill("#pw","Phrase-test-2026!");await p.fill("#pw2","Phrase-test-2026!");
  await p.click("#go");await p.waitForSelector("#rk");await p.check("#ok");await p.click("#next");await p.waitForSelector("nav");
  const r=await p.evaluate(()=>{
   const plur=[t("inN",1),t("inN",2),t("inN",5),t("inN",33),t("inN",100)];
   const dayCases={bkcrit:t("bk.crit",2),bkold:t("bk.old",2),bkwarn:t("bk.warn",2),bknev:t("bk.nev",2),reminder:t("ech.sub",2),due:t("dc.topay.d","2026","T1","01/01/2027",2),late:t("dc.paylate","2026","T1",2,"10","100"),late0:t("dc.paylate.0","2026","T1",2),validity:t("dv.val.n",2),maturity:t("fac.ech.n",2),overdue:t("rlh.late",2)};
   const a=db.activites[0]?.id||"a1";if(!db.activites.length)db.activites=[{id:a,nom:"Conseil",cat:"services"}];
   db.encaissements=[
    {id:"csv_u",clientId:null,activiteId:a,date:localIso(),montant:10000},
    {id:"csv_k",clientId:null,activiteId:a,date:localIso(),montant:20000,mode:"inconnu"},
    {id:"csv_e",clientId:null,activiteId:a,date:localIso(),montant:30000,mode:"esp"}
   ];
   nav("more","exp");
   return{plur,dayCases,arNoBad:/فاتورة دائنة|الفاتورة الدائنة|فواتير الأرصدة الدائنة|الإقرار|الاشتراك التكميلي|شباكك/.test(JSON.stringify(LANGS.ar)),enNoBad:/My company|Walk-in client|complementary contribution|confirm with your counter|MAD, 0 = none/.test(JSON.stringify(LANGS.en))};
  });
  T("AM-7 pluriels arabes (1, 2, 5, 33, 100)",r.plur.join("|")==="بعد يوم واحد|بعد يومين|بعد 5 أيام|بعد 33 يومًا|بعد 100 يوم",r.plur.join(" | "));
  T("AM-7 cas du duel : nominatif يومان, cas oblique يومين",r.dayCases.bkcrit.includes("يومان")&&r.dayCases.validity==="يومان"&&r.dayCases.bkold.includes("يومين")&&r.dayCases.bkwarn.includes("يومين")&&r.dayCases.bknev.includes("يومين")&&r.dayCases.reminder.includes("يومين")&&r.dayCases.due.includes("يومين")&&r.dayCases.late.includes("يومين")&&!r.dayCases.late.includes("بـ يومين")&&r.dayCases.late0.includes("يومين")&&r.dayCases.maturity.includes("يومين")&&r.dayCases.overdue.includes("يومين"),JSON.stringify(r.dayCases));
  const aarTxt=fs.readFileSync(require("path").join(__dirname,"..","aide-ar.js"),"utf8");const aenTxt=fs.readFileSync(require("path").join(__dirname,"..","aide-en.js"),"utf8");T("AM-3 aide-ar cadenas en haut à gauche",aarTxt.includes("أعلى اليسار")&&!aarTxt.includes("أعلى اليمين"));T("AM-9 aide-en libellés alignés",!/My company|Collections|Walk-in client|Declaration Q|Payment Q/.test(aenTxt));
  T("AM-4/5/6/8 aucun ancien terme arabe concurrent",!r.arNoBad);
  T("AM-8/9/10 termes EN uniformisés",!r.enNoBad);
  const av=await p.evaluate(()=>{const old=LANG,av0=db.avoirs,o={};db.avoirs=[{id:"av_t",type:"avoir",factureId:"x",factNum:"2026-001",numero:"AV-2026-001",seq:1,annee:2026,date:localIso(),total:10000,statut:"annulee",cl:{nom:"Test"}}];for(const l of ["fr","en","ar"]){LANG=l;nav("inv","alist");o[l]=document.querySelector("[data-a] .chip").textContent}LANG=old;db.avoirs=av0;nav("more","exp");return{o,fac:LANGS.ar["fac.s.annulee"]}});
  T("Avoir annulé : ملغى en arabe, facture annulée : ملغاة",av.o.fr==="Annulée"&&av.o.en==="Cancelled"&&av.o.ar==="ملغى"&&av.fac==="ملغاة",JSON.stringify(av));
  await p.waitForSelector("details.gd");await p.evaluate(()=>document.querySelector("details.gd").open=true);await p.waitForSelector("#x1");
  const dl=await Promise.all([p.waitForEvent("download"),p.click("#x1")]);
  const csvTxt=fs.readFileSync(await dl[0].path(),"utf8");
  T("AM-1 export CSV sans mode.undefined ni mode.inconnu",!csvTxt.includes("mode.")&&csvTxt.includes("Espèces"),csvTxt.slice(0,220));
  T("AM-1..10 zéro erreur JS",errs.length===0,JSON.stringify(errs));
  await ctx.close();
 }
 await b.close();
 console.log(ok+' OK, '+ko+' échecs');
 process.exit(ko?1:0);
})();
