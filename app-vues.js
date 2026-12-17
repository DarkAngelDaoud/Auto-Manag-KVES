'use strict';
/* Auto Manag KVES · signé KVES · accueil, clients, plus, aides d'export (dépend de app-noyau.js) */
function bar(pct,cls){return`<div class="bar" role="img" aria-label="${Math.round(pct)} %"><i data-w="${Math.min(Math.max(pct,0),100)}"></i></div>`}
function home(m){const n=nextDeadline(),p=db.params,ca=caCat('services'),pct=ca/(p.plafond*100)*100,days=db.lastBackup?Math.floor((Date.now()-new Date(db.lastBackup))/DAY):null;
 const actives=db.activites.filter(a=>!a.archive),hasC=actives.some(a=>a.cat==='commerce'),caC=caCat('commerce'),pctC=caC/(p.plafondCommerce*100)*100,open=db.taches.filter(x=>!x.fait),demo=db.clients.some(c=>c.demo);
 const tx=taxe(encPer(n.annee,n.t));
 const chip=n.jours===0?t('today'):n.jours===1?t('in1'):t('inN',n.jours);
 m.innerHTML=`<div class="top">${brand(44)}<button class="iconbtn" id="hl" aria-label="${t(noPw()?'lock.set':'lock.now')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button></div>
<div class="hero">${ring(pct,p.alerte)}<div class="col4"><span class="mute">${t('hero.cap')}</span><span class="big">${dh(ca)}</span><span class="mute">${t('hero.sur',dhp(p.plafond),dhp(Math.max(p.plafond-ca/100,0)))}</span><span class="mute">${t('hero.alert',p.alerte,dhp(p.plafond*p.alerte/100))}</span></div></div>
<button id="qe">${t('enc.quick')}</button>
${hasC?`<div class="card"><div class="l1"><span>${t('hero.cap2')}</span><b>${dh(caC)}</b></div>${bar(pctC)}<div class="l2"><span>${t('hero.sur',dhp(p.plafondCommerce),dhp(Math.max(p.plafondCommerce-caC/100,0)))}</span><span>${Math.round(pctC)} %</span></div></div>`:''}
<div class="card"><div class="top"><span class="mute">${t('next')}</span><span class="chip ${n.actif?'warn':''}">${chip}</span></div><b class="fs18">${t('decl',perTag(n.t),n.annee)}</b><span>${fmt(n.date)}${perFull(n.t)?' · '+perFull(n.t):''}</span><span class="mute">${n.actif?t('alert.on'):t('alert.at',fmt(n.alerte))} ${t('alert.zero',p.penalite)}</span></div>
<div class="card"><b>${t('tx.title',perTag(n.t),n.annee)}</b><div class="row"><span>${t('tx.ca')}</span><b>${dhx(tx.caTotal)}</b></div><div class="row"><span>${t('tx.tax')}</span><b>${dhe(tx.total)}</b></div>${tx.caTotal?'':`<span class="mute">${t('tx.none')}</span>`}</div>
${regleAnNote()}${reglesPropo()?`<div class="note warn">${t('rg.pr.n',yr())}</div>`:''}${(()=>{const L=todoDecl().map(x=>{const n=todoNote(x);return`<div class="note ${n.cls}">${n.txt}</div>`});return L.length>1?`<div class="noteg">${L.join('')}</div>`:L.join('')})()}
${(()=>{const dp=db.depenses.filter(d=>!d.annule&&yearOf(d)===yr());if(!dp.length)return'';const ca=taxe(encPeriode(yr(),0)).caTotal,ds=dp.reduce((s,d)=>s+d.montant,0);return `<div class="card"><b>${t('dep.res',yr())}</b><div class="row"><span>${t('dep.in')}</span><b>${dhx(ca)}</b></div><div class="row"><span>${t('dep.out')}</span><b>${dhx(ds)}</b></div><div class="row"><b>${t('dep.net')}</b><b>${dhx(ca-ds)}</b></div></div>`})()}
${chart12()}
${(()=>{const L=(db.devis||[]).filter(dvSuivi).sort((a,b)=>a.valid<b.valid?-1:a.valid>b.valid?1:0);return L.length?`<div class="card" id="dvh" role="button" tabindex="0"><b>${t('dvh.t')}</b><div class="row"><span>${t(L.length>1?'dvh.n':'dvh.1',L.length)}<br><span class="mute">${t('dvh.next',fmt(pd(L[0].valid)))}</span></span><button class="sec btn-sm" id="dvhb">${t('dvh.go')}</button></div></div>`:''})()}
${(()=>{const L=recDue();return L.length?`<div class="card"><b>${t('rec.home')}</b>${L.map(r=>{const n=recPending(r);return `<div class="row"><span>${esc(cn(r.clientId)||r.nom||t('fac.passage'))} · ${dhx(recTotal(r))}<br><span class="mute">${t('rec.due',fmt(pd(r.next)))}${n>1?t('rec.late',n):''}</span></span><button class="sec btn-sm" data-rc="${r.id}">${t('rec.prep')}</button></div>`}).join('')}</div>`:''})()}
${(()=>{const L=facSorted().filter(f=>reste(f)>0);return L.length?`<div class="card"><div class="row"><b>${t('fac.home',L.length)}</b><b>${dhx(L.reduce((s,f)=>s+reste(f),0))}</b></div></div>`:''})()}
${(()=>{const td=pd(localIso()),L=facSorted().filter(f=>reste(f)>0&&f.echeance&&pd(f.echeance)<td).sort((x,y)=>x.echeance<y.echeance?-1:x.echeance>y.echeance?1:0).slice(0,3);return L.length?`<div class="card" id="rlh"><b>${t('rlh.t')}</b>${L.map(f=>`<div class="row"><span>${esc((f.cl&&f.cl.nom)||t('fac.passage'))} · ${dhx(reste(f))}<br><span class="mute">${esc(f.numero)} · ${t('rlh.late',Math.floor((td-pd(f.echeance))/DAY))}</span></span><button class="sec btn-sm" data-rl="${f.id}">${t('rlh.go')}</button></div>`).join('')}</div>`:''})()}
${bkNote(bkInfo(),true)}${legalNotes()}${healthNotes()}
${demo?`<div class="note ok">${t('demo.on')}</div>`:''}
${open.length?`<div class="card"><b>${t('todo')}</b>${open.slice(0,3).map(x=>`<div class="row"><span>${esc(x.texte)}</span><button class="sec btn-sm" data-tk="${x.id}">${t('done')}</button></div>`).join('')}${open.length>3?`<span class="mute">${t('more_n',open.length-3)}</span>`:''}</div>`:''}
${(()=>{const S=[[1,t('st.vault')],[1,t('st.key')],[!!db.lastBackup,t('st.bk')],[actives.length>0,t('st.act')],[db.clients.some(c=>!c.archive),t('st.cl')],[db.documents.some(d=>d.type==='facture'&&d.statut!=='annulee'&&!d.annule),t('st.fac')],[db.encaissements.some(e=>!e.annule),t('st.enc')],[db.depenses.some(d=>!d.annule),t('st.dep')]];const nd=S.filter(x=>x[0]).length;return S.every(x=>x[0])?'':`<details class="card stepsc"${nd*2<S.length?' open':''}><summary><b>${t('steps')}</b><span class="chip">${nd}/${S.length}</span></summary><ul class="steps">${S.map(([d,l],i)=>`<li class="${d?'done':''}"><i>${d?'✓':i+1}</i><span>${l}</span></li>`).join('')}</ul><button class="sec" id="gdl">${t('gd.link')}</button></details>`})()}`;
 feteHome(m);m.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>{route.rl=1;nav('inv','fiche',b.dataset.rl)});$('#hl').onclick=()=>{if(noPw())nav('more','sec');else lock()};if($('#hlgo'))$('#hlgo').onclick=()=>nav('more','sav');if($('#dirgo'))$('#dirgo').onclick=async e=>{busy(e.target,true);await dirResume();nav('home')};if($('#bkgo'))$('#bkgo').onclick=async e=>{busy(e.target,true);try{if(await quickBackup()){nav('home');const mm=$('#m');if(mm)mm.insertAdjacentHTML('afterbegin','<div class="note ok" role="status">'+esc(t('bk.done'))+'</div>')}else busy(e.target,false)}catch{busy(e.target,false)}};$('#qe').onclick=()=>{route.ret={tab:'home'};route.pre=null;nav('more','encform')};m.querySelectorAll('[data-tk]').forEach(b=>b.onclick=async()=>{db.taches.find(y=>y.id===b.dataset.tk).fait=true;await persist();viewApp()});if($('#gdl'))$('#gdl').onclick=()=>aideOpen('more:guide');if($('#dvh')){const go=()=>nav('inv','dlist');$('#dvh').onclick=go;$('#dvh').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}};m.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const r=db.recurrentes.find(x=>x.id===b.dataset.rc);if(r){route.fd=recDraft(r);nav('inv','form')}});pwNudge()}
function ech(m){const rows=periods().map(p=>{const dd=dueDate(p==='T4'?yr()-1:yr(),p);return`<div class="row"><span>${perTag(p)}${perFull(p)?' · '+perFull(p):''}</span><b>${dd.getDate()} ${MOIS[dd.getMonth()]}</b></div>`}).join('');m.innerHTML=`<h1>${t('ech.title')}</h1><p class="mute">${t('ech.sub',db.params.alerteJours)}</p><div class="card">${rows}</div><button id="gd">${t('dc.open')}</button>`;$('#gd').onclick=()=>nav('more','decl')}

/* ---- Clients ---- */
function clientsView(m){if(route.sub==='form')return clientForm(m);if(route.sub==='fiche')return clientFiche(m);
 const act=db.clients.filter(c=>!c.archive),arch=db.clients.filter(c=>c.archive),sets={all:act,watch:act.filter(c=>clState(c).alert),idle:act.filter(c=>clState(c).s===0),arch};
 m.innerHTML=`<div class="top"><h1>${t('cl.title')}</h1><button class="btn-pill" id="ca">${t('cl.add')}</button></div>
<input type="search" id="q" aria-label="${t('cl.search')}" placeholder="${t('cl.search')}" value="${esc(route.q)}">
<div class="filters">${['all','watch','idle','arch'].map(k=>`<button data-f="${k}" aria-pressed="${route.f===k}">${t('cl.f.'+k,sets[k].length)}</button>`).join('')}</div>
<ul class="list" id="lst"></ul><span class="mute">${t('cl.note',dhp(db.params.seuilClient*db.params.alerte/100),dhp(db.params.seuilClient),db.params.retenue)}</span>`;
 const fill=()=>{const q=route.q.trim().toLowerCase(),l=sets[route.f].filter(c=>!q||c.nom.toLowerCase().includes(q));
  $('#lst').innerHTML=!l.length?`<li class="card"><b>${db.clients.length?t('cl.nores'):t('cl.empty')}</b>${db.clients.length?'':`<p class="mute">${t('cl.empty.t')}</p><button class="self-start" id="ca0">${t('cl.add')}</button>`}</li>`:l.map(c=>{const s=clState(c),cls=c.archive?'':s.over?'over':s.alert?'warnc':'';
   return`<li><button class="item ${cls}" data-id="${c.id}"><div class="l1"><span>${esc(c.nom)}</span>${c.archive?`<span class="chip gray">${t('cl.archived')}</span>`:s.over?`<span class="chip bad">${t('cl.overc')}</span>`:s.alert?`<span class="chip warn">${t('cl.alertc')}</span>`:s.s===0?`<span class="chip gray">${t('cl.idle')}</span>`:''}</div>${s.s?`${bar(s.pct)}<div class="l2"><span>${t('cl.sur',dh(s.s),dhp(db.params.seuilClient))}</span><b>${Math.round(s.pct)} %</b></div>`:`<span class="mute">${t('cl.noenc',yr())}</span>`}</button></li>`}).join('');
  $('#lst').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>nav('clients','fiche',b.dataset.id))};
 fill();$('#q').oninput=e=>{route.q=e.target.value;fill()};
 m.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{route.f=b.dataset.f;viewApp()});$('#ca').onclick=()=>nav('clients','form');m.addEventListener('click',e=>{if(e.target.id==='ca0')nav('clients','form')})}
function clientForm(m){const c=db.clients.find(x=>x.id===route.arg)||{};
 m.innerHTML=`${backBtn(t('back'))}<h1>${c.id?t('cl.edit'):t('cl.new')}</h1><div class="card">
<label>${t('f.nom')}<input id="f_nom" type="text" maxlength="80" value="${esc(c.nom||'')}"></label>
<label>${t('f.ice')}<input id="f_ice" type="text" inputmode="numeric" maxlength="15" value="${esc(c.ice||'')}"></label>
<label>${t('f.tel')}<input id="f_tel" type="tel" maxlength="30" value="${esc(c.tel||'')}"></label>
<label>${t('f.mail')}<input id="f_mail" type="email" maxlength="80" value="${esc(c.mail||'')}"></label>
<label>${t('f.adr')}<input id="f_adr" type="text" maxlength="120" value="${esc(c.adr||'')}"></label>
<label>${t('f.note')}<input id="f_note" type="text" maxlength="200" value="${esc(c.note||'')}"></label>
<div id="err" class="note bad" role="alert" hidden></div><button id="sv">${t('save')}</button></div>`;
 wireBack(()=>c.id?nav('clients','fiche',c.id):nav('clients'));
 $('#sv').onclick=async()=>{const v=k=>$('#f_'+k).value.trim(),nom=v('nom');if(!nom)return err(t('cl.req'));
  if(db.clients.some(x=>x.id!==c.id&&x.nom.toLowerCase()===nom.toLowerCase()))return err(t('cl.dup'));
  if(v('ice')&&!/^\d{15}$/.test(v('ice')))return err(t('cl.ice'));if(v('mail')&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('mail')))return err(t('cl.mail'));
  const o=c.id?c:{id:uid(),cree:nowIso(),archive:null};Object.assign(o,{nom,ice:v('ice'),tel:v('tel'),mail:v('mail'),adr:v('adr'),note:v('note')});if(!c.id)db.clients.push(o);
  log(t(c.id?'log.cl.edit':'log.cl.add',nom));await persist();nav('clients','fiche',o.id)}}
function clientFiche(m){const c=db.clients.find(x=>x.id===route.arg);if(!c)return nav('clients');const s=clState(c),f=factClient(c.id),cls=s.over?'over':s.alert?'warnc':'';
 const info=[['cl.icer',c.ice],['cl.tel',c.tel],['cl.mailr',c.mail],['cl.adrr',c.adr],['cl.noter',c.note]].filter(x=>x[1]).map(([k,v])=>`<div class="row"><span class="mute">${t(k)}</span><span>${esc(v)}</span></div>`).join('');
 m.innerHTML=`${backBtn(t('cl.back'))}<div class="top"><h1>${esc(c.nom)}</h1>${c.archive?`<span class="chip gray">${t('cl.archived')}</span>`:''}</div>
<div class="card item ${cls} cur-default"><div class="l1"><span>${t('cl.encyr',yr())}</span>${s.over?`<span class="chip bad">${t('cl.overc')}</span>`:s.alert?`<span class="chip warn">${t('cl.alertc')}</span>`:''}</div>${bar(s.pct)}<div class="l2"><span>${t('cl.sur',dh(s.s),dhp(db.params.seuilClient))}</span><b>${Math.round(s.pct)} %</b></div>${f?`<div class="l2"><span>${t('cl.fact',yr(),dh(f))}</span>${f>db.params.seuilClient*100&&!s.over?`<span class="chip warn">${t('cl.factw')}</span>`:''}</div>`:''}</div>
${info?`<div class="card">${info}</div>`:''}<button id="ne">${t('cl.enc')}</button><button id="ed" class="sec">${t('cl.edit.b')}</button><button id="ar" class="${c.archive?'':'sec'}">${c.archive?t('cl.rest.b'):t('cl.arch.b')}</button>`;
 wireBack(()=>nav('clients'));$('#ed').onclick=()=>nav('clients','form',c.id);$('#ne').onclick=()=>{route.ret={tab:'clients',sub:'fiche',arg:c.id};route.pre={clientId:c.id};nav('more','encform')};
 const doArch=async()=>{c.archive=c.archive?null:nowIso();log(t(c.archive?'log.cl.arch':'log.cl.rest',c.nom));await persist();nav('clients')};
 $('#ar').onclick=()=>{const u=c.archive?[]:unpaid('clientId',c.id);u.length?confirmBox(m,t('cl.arch.c',u.length),t('cl.arch.yes'),doArch):doArch()}}

/* ---- Plus ---- */
function sigLine(r){const k={ok:'ok',none:'warn',unsupported:'warn'}[r.state]||'bad';const x={ok:t('pl.sigok'),none:t('sg.none'),unsupported:t('sg.old'),missing:t('sg.missing'),badsig:t('pl.sigbad'),tampered:t('pl.sigbad')}[r.state];return{k,x,fp:r.fp?t('pl.fp',r.fp):''}}
function legalPage(m,k){const n=+t(k+'.n');m.innerHTML=`${backBtn(t('back'))}<h1>${t(k+'.t')}</h1><div class="card lgcard">${Array.from({length:n},(_,i)=>`<h2 class="lgh">${t(k+'.h'+(i+1))}</h2><p class="lgp">${t(k+'.p'+(i+1))}</p>`).join('')}</div>`;wireBack(toPlus)}
function more(m){if(route.sub)return subs[route.sub](m);
 const card=(ti,de,ks)=>`<div class="card pcard"><b class="ph">${ti}</b>${de?`<p class="pd">${de}</p>`:''}${ks.map(k=>`<button class="sec" data-s="${k}">${t('more.'+k)}</button>`).join('')}</div>`;
 m.innerHTML=`<h1 class="ptitle">${t('tab.more')}</h1>${upd.p?`<div class="card pcard"><b class="ph">${t('more.upd',upd.p.v)}</b><button id="upl">${t('more.upd',upd.p.v)}</button></div>`:''}
 ${card(t('pl.g1'),t('pl.g1d'),['enc','dep','decl','exp','stat'])}${card(t('pl.g2'),t('pl.g2d'),['ent','act','prest','rec','aide'])}${card(t('pl.g3'),t('pl.g3d'),['sim','loi'])}
 <div class="card pcard"><b class="ph">${t('pl.g4')}</b><p class="pd">${t('pl.g4d')}</p>${['aff','sec','sav','sync'].map(k=>`<button class="sec" data-s="${k}">${t('more.'+k)}</button>`).join('')}<button class="sec" id="lk">${t('lock.now2')}</button></div>
 <div class="card pcard"><b class="ph">${t('pl.about')}</b><div class="logobox"><img src="logo-kves.svg" alt="KVES Services & Tech" width="2400" height="844"></div><p class="pd">${t('pl.by')}</p><p class="psig mute" id="abs">…</p><p class="pd" id="abf"></p><p class="pd">${t('pl.ver',APP_VERSION)}</p><p class="pd" id="copyr">${t('pl.copy')}</p><button class="sec" data-s="sgn">${t('more.sgn')}</button><button class="link" data-s="trad">${t('more.trad')}</button><button class="link" id="vit">${t('more.vit')}</button></div>
 <div class="card pcard"><b class="ph">${t('pl.share')}</b><button class="prow" data-s="shr">${t('shr.row')}<span class="chev">›</span></button></div>
 <div class="card pcard"><b class="ph">${t('pl.legal')}</b>${['lgw','lgp','lgc'].map(k=>`<button class="prow" data-s="${k}">${t(k+'.t')}<span class="chev">›</span></button>`).join('')}</div>
 ${card(t('more.demo'),t('pl.demod'),['demo'])}`;
 if(upd.p)$('#upl').onclick=()=>updStep(2);m.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>b.dataset.s==='aide'?aideOpen('more:'):nav('more',b.dataset.s));$('#lk').onclick=lock;if($('#vit'))$('#vit').onclick=()=>{holdLock();window.open('https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/?ref=app','_blank','noopener')};
 (sigRes?Promise.resolve(sigRes):sigCheck(sigLocal).then(r=>(sigRes=r))).catch(()=>({state:'badsig',fp:''})).then(r=>{const e=$('#abs');if(!e||route.tab!=='more'||route.sub)return;const s=sigLine(r);e.className='psig '+s.k;e.textContent=s.x;$('#abf').textContent=s.fp})}
const toPlus=()=>nav('more');
const retGo=()=>{const r=route.ret||{tab:'more',sub:'enc'};route.ret=null;route.pre=null;nav(r.tab,r.sub,r.arg)};
const csvCell=v=>{let s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return/[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const csvDh=c=>(c/100).toFixed(2).replace('.',',');
/* V2.1.91 : chaque fichier créé (PDF, sauvegarde, export) est confirmé par un message qui dit où le trouver selon l'appareil */
const devKind=()=>{const u=navigator.userAgent||'',pf=navigator.platform||'';if(/iPad|iPhone|iPod/.test(u)||(pf==='MacIntel'&&navigator.maxTouchPoints>1))return'ios';if(/Android/i.test(u))return'and';return/Mac/i.test(pf||u)?'mac':'pc'};
const shareOk=f=>{try{return!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch{return false}};
let fdTimer=0;
function fileDone(name,how,blob){const old=document.getElementById('fdone');if(old)old.remove();clearTimeout(fdTimer);const sh=how==='share',dk=devKind(),mob=dk==='ios'||dk==='and',f=!sh&&mob&&blob?new File([blob],name,{type:blob.type||'application/octet-stream'}):null,canSh=!!(f&&shareOk(f));
 const d=document.createElement('div');d.id='fdone';d.className='fdone noprint';d.setAttribute('role','status');d.setAttribute('aria-live','polite');
 d.innerHTML=`<b class="fdt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>${esc(t(sh?'fd.t.sh':'fd.t'))}</b><span class="fdn" dir="ltr">${esc(name)}</span><span class="fdw">${esc(t(sh?'fd.shared':'fd.'+dk))}</span><div class="fdb">${canSh?`<button id="fdsh">${esc(t('fd.share'))}</button>`:''}<button class="sec" id="fdok">${esc(t('fd.ok'))}</button></div>`;
 document.body.appendChild(d);const close=()=>{clearTimeout(fdTimer);d.remove()},arm=()=>{clearTimeout(fdTimer);fdTimer=setTimeout(()=>{if(!d.contains(document.activeElement))close();else arm()},20000)};
 d.querySelector('#fdok').onclick=close;const b=d.querySelector('#fdsh');if(b)b.onclick=async()=>{holdLock();try{await navigator.share({files:[f],title:name});fileDone(name,'share')}catch{}};arm()}
const dlBlob=(blob,name)=>{holdLock();const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);fileDone(name,'dl',blob)};
const saveFile=(name,mime,text)=>dlBlob(new Blob([text],{type:mime}),name);
const csvFile=(name,head,rows)=>saveFile(name,'text/csv;charset=utf-8','﻿'+[head,...rows].map(r=>r.map(csvCell).join(';')).join('\r\n'));
const inPer=(date,Y,Q)=>yearOf({date})===Y&&(!Q||qOf(date)===Q);
