'use strict';
/* Auto Manag KVES · signé KVES · factures (dépend de app-noyau.js) */
function invView(m){({list:invList,form:invForm,apercu:invApercu,fiche:invFiche,dlist:dvList,dfiche:dvFiche,alist:avList,aform:avForm,afiche:avFiche})[route.sub||'list'](m)}
const normS=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\u00a0\u202f]/g,' ');
const sAttr=(num,nom,tot)=>' data-s="'+esc(normS(num+' '+nom+' '+dhx(tot)+' '+(tot/100).toFixed(2).replace('.',',')))+'"';
const searchBox=()=>`<input id="q" type="search" maxlength="60" placeholder="${t('sr.ph')}" aria-label="${t('sr.ph')}"><div id="qn" class="note" role="status" hidden>${t('sr.none')}</div>`;
const wireSearch=m=>{const q=m.querySelector('#q');if(!q)return;q.oninput=()=>{const v=normS(q.value).trim(),L=[...m.querySelectorAll('li[data-s]')];let n=0;L.forEach(li=>{const h=!!v&&!li.dataset.s.includes(v);li.hidden=h;if(!h)n++});const e=m.querySelector('#qn');if(e)e.hidden=!(L.length&&n===0)}};
function invList(m){const L=facSorted(),due=L.reduce((s,f)=>s+reste(f),0);
 m.innerHTML=`<div class="top"><h1>${t('tab.inv')}</h1><button class="btn-pill" id="fa">${t('fac.add')}</button></div><div class="duo"><button class="sec" id="dvb">${t('dv.btn',(db.devis||[]).length)}</button><button class="sec" id="avb">${t('av.btn',(db.avoirs||[]).length)}</button></div>
${L.length?`<div class="card"><div class="row"><span>${t('fac.due')}</span><b>${dhx(due)}</b></div></div>`:''}
${L.length?searchBox():''}<ul class="list">${L.length?L.map(f=>{const r=reste(f),ch=f.statut==='annulee'?`<span class="chip bad">${t('fac.s.annulee')}</span>`:r===0?`<span class="chip">${t(avTot(f)>0&&paye(f)<f.total?'av.s.solde':'fac.s.payee')}</span>`:`<span class="chip ${f.echeance&&f.echeance<localIso()?'bad':'warn'}">${t(f.echeance&&f.echeance<localIso()?'fac.s.late':'fac.s.reste',dhx(r))}</span>`;
 return `<li class="card item ${f.statut==='annulee'?'cancelled':''}"${sAttr(f.numero,f.cl.nom,f.total)} data-f="${f.id}" role="button" tabindex="0"><div class="l1"><b>${esc(f.numero)}</b><b class="amt">${dhx(f.total)}</b></div><div class="l2"><span>${esc(f.cl.nom)} · ${fmt(pd(f.date))}</span>${ch}</div></li>`}).join(''):`<li class="card"><b>${t('fac.empty')}</b><p class="mute">${t('fac.empty.t')}</p><button class="self-start" id="fa0">${t('fac.add')}</button></li>`}</ul>`;
 $('#fa').onclick=()=>{route.fd=null;route.newDevis=false;nav('inv','form')};if($('#fa0'))$('#fa0').onclick=()=>$('#fa').click();$('#dvb').onclick=()=>nav('inv','dlist');$('#avb').onclick=()=>nav('inv','alist');
 wireSearch(m);m.querySelectorAll('[data-f]').forEach(li=>{const go=()=>nav('inv','fiche',li.dataset.f);li.onclick=go;li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
function invForm(m){const act=db.activites.filter(x=>!x.archive),cls=db.clients.filter(c=>!c.archive),miss=[];
 if(!db.entreprise.nom)miss.push(['fac.m.ent',()=>nav('more','ent')]);if(!act.length)miss.push(['fac.m.act',()=>nav('more','actform')]);
 if(miss.length){const dv0=!!(route.fd&&route.fd.devis)||!!route.newDevis;m.innerHTML=`${backBtn(t('back'))}<h1>${t(dv0?'dv.new':'fac.new')}</h1><div class="card"><p>${t('fac.miss')}</p>${miss.map((x,i)=>`<button data-m="${i}">${t(x[0])}</button>`).join('')}</div>`;wireBack(()=>{route.fd=null;route.newDevis=false;nav('inv',dv0?'dlist':null)});m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>miss[b.dataset.m][1]());return}
 const today=localIso(),F=route.fd||(route.fd={date:today,cl:cls.length?cls[0].id:'_p',pn:'',act:act[0].id,ech:'0',mode:'',devis:!!route.newDevis,val:'30',cond:route.newDevis?(db.entreprise.dvcond||''):'',l:[{d:'',q:'1',p:''}]});route.newDevis=false;const DV=!!F.devis;
 const tot=()=>F.l.reduce((s,x)=>{const q=parseQm(x.q),p=parseCts(x.p);return s+(q&&p?lineCts(q,p):0)},0),opt=(v,l,s)=>`<option value="${esc(v)}" ${s?'selected':''}>${esc(l)}</option>`,PR=(db.prestations||[]).filter(p=>!p.act||p.act===F.act);
 m.innerHTML=`${backBtn(t('back'))}<h1>${t(DV?'dv.new':'fac.new')}</h1>${F.recId?`<div class="note">${t('rec.note',fmt(pd(F.recDate)))}${F.cl===''||F.act===''?' '+t('dup.miss'):''}</div>`:''}${F.fromDv?`<div class="note">${t('dv.fromnote',esc(F.fromNum))}${F.cl===''||F.act===''?' '+t('dup.miss'):''}</div>`:''}${F.dup?`<div class="note">${t(DV?'dv.dupnote':'dup.note',esc(F.dup))}${F.cl===''||F.act===''?' '+t('dup.miss'):''}</div>`:''}${db.entreprise.ice?'':`<div class="note">${t('fac.warn.ice')}</div>`}<div class="card">
<label>${t('fac.date')}<input id="f_date" data-k="date" type="date" value="${esc(F.date)}" max="${today}"></label>
<label>${t('fac.client')}<select data-k="cl">${F.cl===''?opt('',t('dup.pick'),true):''}${cls.map(c=>opt(c.id,c.nom,c.id===F.cl)).join('')}${opt('_p',t('fac.passage'),F.cl==='_p')}</select></label>${F.cl==='_p'?`<label>${t('fac.passage.n')}<input data-k="pn" type="text" maxlength="120" value="${esc(F.pn)}"></label>`:''}
<label>${t('enc.act')}<select data-k="act">${F.act===''?opt('',t('dup.pick'),true):''}${act.map(x=>opt(x.id,x.nom+' · '+t('cat.'+x.cat),x.id===F.act)).join('')}</select></label>
${DV?`<label>${t('dv.val')}<select data-k="val">${[15,30,60,90].map(n=>opt(String(n),t('dv.val.n',n),String(n)===String(F.val))).join('')}</select></label><label>${t('dv.cond')}<textarea data-k="cond" maxlength="500">${esc(F.cond||'')}</textarea></label>`:`<label>${t('fac.ech')}<select data-k="ech">${[0,15,30,45,60].map(n=>opt(String(n),t(n?'fac.ech.n':'fac.ech.0',n),String(n)===String(F.ech))).join('')}</select></label>
<label>${t('fac.mode')}<select data-k="mode">${['','vir','chq','esp'].map(k=>opt(k,t('fac.mode.'+(k||'0')),k===F.mode)).join('')}</select></label>`}</div>
${F.l.map((x,i)=>`<div class="card"><b>${t('fac.line',i+1)}</b>${PR.length?`<label>${t('fac.pr.pick')}<select data-pr="${i}"><option value="">—</option>${PR.map(p=>opt(p.id,p.nom+' · '+dhx(p.prix),false)).join('')}</select></label>`:''}<label>${t('fac.desc')}<input data-i="${i}" data-l="d" type="text" maxlength="200" value="${esc(x.d)}"></label><label>${t('fac.qty')}<input data-i="${i}" data-l="q" type="text" inputmode="decimal" value="${esc(x.q)}"></label><label>${t('fac.pu')}<input data-i="${i}" data-l="p" type="text" inputmode="decimal" placeholder="1500,00" value="${esc(x.p)}"></label>${F.l.length>1?`<button class="sec" data-rm="${i}">${t('fac.rm')}</button>`:''}</div>`).join('')}
<button class="sec" id="fl">${t('fac.addline')}</button>
<div class="card"><div class="row"><b>${t('fac.total')}</b><b id="ftot">${dhx(tot())}</b></div><span class="mute">${t(DV?'dv.lock':'fac.lock')}</span><div id="err" class="note bad" role="alert" hidden></div><button id="sv">${t('fac.preview')}</button></div>`;
 wireBack(()=>{route.fd=null;nav('inv',DV?'dlist':null)});
 m.querySelectorAll('[data-k]').forEach(el=>el.onchange=()=>{F[el.dataset.k]=el.value;if(el.dataset.k==='cl'||el.dataset.k==='act')invForm(m)});
 const pn=m.querySelector('input[data-k=pn]');if(pn)pn.oninput=()=>{F.pn=pn.value};
 m.querySelectorAll('[data-pr]').forEach(el=>el.onchange=()=>{const p=(db.prestations||[]).find(x=>x.id===el.value);if(!p)return;const x=F.l[+el.dataset.pr];x.d=p.nom;x.p=(p.prix/100).toFixed(2).replace('.',',');invForm(m)});
 m.querySelectorAll('[data-l]').forEach(el=>el.oninput=()=>{F.l[+el.dataset.i][el.dataset.l]=el.value;$('#ftot').textContent=dhx(tot())});
 m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{F.l.splice(+b.dataset.rm,1);invForm(m)});
 $('#fl').onclick=()=>{if(F.l.length<30){F.l.push({d:'',q:'1',p:''});invForm(m)}};
  $('#sv').onclick=()=>{F.date=$('#f_date').value;{const c=m.querySelector('textarea[data-k=cond]');if(c)F.cond=c.value}const r=facDraft(F);if(r.e)return err(r.e);route.fdraft=r.f;nav('inv','apercu')}}
function facDraft(F){const d=F.date,today=localIso(),e=db.entreprise;if(!e.nom)return{e:t('fac.m.ent')};if(!e.ice)return{e:t('fac.e.ice')};
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today||isNaN(pd(d)))return{e:t('fac.e.date')};
 const DV=!!F.devis,y=+d.slice(0,4),last=(DV?(db.devis||[]):db.documents.filter(x=>x.type==='facture')).filter(x=>x.annee===y).reduce((s,x)=>x.date>s?x.date:s,'');if(d<last)return{e:t('fac.e.chrono',fmt(pd(last)))};
 const pas=F.cl==='_p',cl=pas?{id:null,nom:(F.pn||'').trim()||t('fac.passage.d'),ice:'',adr:'',tel:'',mail:''}:db.clients.find(c=>c.id===F.cl),ac=db.activites.find(x=>x.id===F.act);if(!cl||!ac)return{e:t('fac.e.sel')};
 const lignes=[];for(const x of F.l){const q=parseQm(x.q),p=parseCts(x.p),dd=x.d.trim();if(!dd)return{e:t('fac.e.desc')};if(!q)return{e:t('fac.e.qty')};if(!p)return{e:t('enc.e.montant')};lignes.push({d:dd,qm:q,p})}
 const total=lignes.reduce((s,x)=>s+lineCts(x.qm,x.p),0);if(total<=0||total>99999999999)return{e:t('enc.e.montant')};
 if(DV)return{f:{type:'devis',annee:y,date:d,clientId:cl.id,activiteId:ac.id,lignes,total,statut:'envoye',valid:addDays(d,[15,30,60,90].includes(+F.val)?+F.val:30),cond:String(F.cond||'').trim().slice(0,500),cl:{nom:cl.nom,ice:cl.ice||'',adr:cl.adr||'',tel:cl.tel||'',mail:cl.mail||''},ent:{...e}}};
 return{f:{type:'facture',annee:y,date:d,clientId:cl.id,activiteId:ac.id,lignes,total,statut:'emise',annule:null,...(F.recId?{recId:F.recId}:{}),...(F.fromDv?{devisId:F.fromDv}:{}),echeance:+F.ech?addDays(d,+F.ech):null,mode:['vir','chq','esp'].includes(F.mode)?F.mode:'',cl:{nom:cl.nom,ice:cl.ice||'',adr:cl.adr||'',tel:cl.tel||'',mail:cl.mail||''},ent:{...e}}}}
async function dvEmit(dr){db.devis=db.devis||[];const same=db.devis.filter(x=>x.annee===dr.annee),last=same.reduce((s,x)=>x.date>s?x.date:s,'');if(dr.date<last)return t('fac.e.chrono',fmt(pd(last)));
 const seq=1+same.reduce((s,x)=>Math.max(s,x.seq),0),f={...dr,id:uid(),seq,numero:'D-'+dr.annee+'-'+String(seq).padStart(3,'0'),cree:nowIso()};
 db.devis.push(f);log(t('log.dv.add',f.numero));await persist();route.fd=null;route.fdraft=null;nav('inv','dfiche',f.id);return null}
async function facEmit(dr){if(dr.type==='devis')return dvEmit(dr);if(dr.type==='avoir')return avEmit(dr);const same=db.documents.filter(x=>x.type==='facture'&&x.annee===dr.annee),last=same.reduce((s,x)=>x.date>s?x.date:s,'');if(dr.date<last)return t('fac.e.chrono',fmt(pd(last)));
 const seq=1+same.reduce((s,x)=>Math.max(s,x.seq),0),f={...dr,id:uid(),seq,numero:dr.annee+'-'+String(seq).padStart(3,'0'),cree:nowIso()};
 db.documents.push(f);log(t('log.fac.add',f.numero));{const dv=f.devisId&&(db.devis||[]).find(x=>x.id===f.devisId);if(dv){dv.statut='facture';dv.factureId=f.id;dv.facNum=f.numero;log(t('log.dv.fac',dv.numero,f.numero))}}{const rc=f.recId&&(db.recurrentes||[]).find(x=>x.id===f.recId);if(rc)rc.next=recAdd(rc.next,rc.jour,recStep(rc))}await persist();route.fd=null;route.fdraft=null;nav('inv','fiche',f.id);return null}
function invBody(f,draft){const t=tf,dhx=dhxFr,fmt=fmtFr,DV=f.type==='devis',AV=f.type==='avoir';const e=f.ent,c=f.cl,ln=(k,v)=>v?`<div>${t(k)} : ${esc(v)}</div>`:'',ann=f.statut==='annulee',lg=e.logoId&&db.logos&&db.logos[e.logoId],ac=PALETTE[e.couleur]||PALETTE.bleu;
 return `<article class="card invoice inv2" dir="ltr" lang="fr" data-ac="${ac}">${ann?`<div class="inv-wm" aria-hidden="true">${t('fac.s.annulee').toUpperCase()}</div>`:''}<div class="inv-h"><div class="inv-id">${lg?`<img class="inv-logo" src="${lg.u}" alt="">`:''}<div class="inv-co"><b>${esc(e.nom)}</b><div>${esc(e.adresse)}</div>${ln('fac.ice',e.ice)}${ln('fac.idae',e.idae)}${ln('fac.if',e.fisc)}${ln('fac.tp',e.tpro)}${ln('fac.tel',e.tel)}${ln('fac.mail',e.mail)}</div></div><div class="inv-n">${AE_IMG}<b class="inv-t1">${t(draft?'fac.draft':DV?'dv.title':AV?'av.title':'fac.title')}</b><div><b>${draft?t('fac.draft.n'):t('fac.no',esc(f.numero))}</b></div><div>${fmt(pd(f.date))}</div>${AV?`<div>${t('av.orig',esc(f.factNum),fmt(pd(f.factDate)))}</div>`:''}${DV?`<div>${t('dv.valid',fmt(pd(f.valid)))}</div>`:f.echeance===undefined?'':`<div>${t('fac.ech.l')} : ${f.echeance?fmt(pd(f.echeance)):t('fac.ech.0')}</div>`}${ann?`<div class="inv-ann">${t('fac.s.annulee').toUpperCase()}</div>`:''}</div></div><div class="inv-rule"></div>
<div class="inv-c"><span class="mute">${t(DV?'dv.to':AV?'av.to':'fac.to')}</span><b>${esc(c.nom)}</b>${c.adr?`<div>${esc(c.adr)}</div>`:''}${ln('fac.ice',c.ice)}</div>
<table class="inv-t"><thead><tr><th>${t('fac.desc')}</th><th>${t('fac.qty.s')}</th><th>${t('fac.pu.s')}</th><th>${t('fac.tl')}</th></tr></thead><tbody>${f.lignes.map(x=>`<tr><td>${esc(x.d)}</td><td class="num">${qShow(x.qm)}</td><td class="num">${dhx(x.p)}</td><td class="num">${dhx(lineCts(x.qm,x.p))}</td></tr>`).join('')}</tbody></table>
<div class="inv-tot"><span>${t(DV?'dv.net':AV?'av.net':'fac.net')}</span><b>${dhx(f.total)}</b></div><p>${t(DV?'dv.words':AV?'av.words':'fac.words',esc(lettres(f.total)))}</p>${AV?`<p>${t('av.motif')} : ${esc(f.motif)}</p>`:''}${DV&&f.cond?`<p><b>${t('dv.cond')}</b><br>${esc(f.cond).replace(/\n/g,'<br>')}</p>`:''}
${e.tva?`<p>${esc(e.tva)}</p>`:''}${e.cond&&!DV&&!AV?`<p>${esc(e.cond)}</p>`:''}${DV||AV?'':f.mode?`<p>${t('fac.mode')} : ${t('fac.mode.'+f.mode)}</p>`:''}${!DV&&!AV&&e.iban&&(!f.mode||f.mode==='vir')?`<p>${t('fac.iban')} : ${esc(e.iban)}</p>`:''}<div class="inv-sig">${t(DV?'dv.sig':'fac.sig')}</div><div class="inv-foot">${esc(invFoot(e))}</div></article>`}
function invApercu(m){const f=route.fdraft;if(!f)return nav('inv','form');const DV=f.type==='devis',AVd=f.type==='avoir';
 m.innerHTML=`<div class="noprint">${backBtn(t('fac.modify'))}</div>${invBody(f,true)}<div id="err" class="note bad noprint" role="alert" hidden></div><button id="em" class="noprint">${t(DV?'dv.emit':AVd?'av.emit':'fac.emit')}</button><span class="mute noprint">${t(DV?'dv.lock':AVd?'av.lock':'fac.lock')}</span>`;
 wireBack(()=>AVd?nav('inv','aform',f.factureId):nav('inv','form'));$('#em').onclick=async()=>{const x=await facEmit(f);if(x)err(x)}}
const canShareFiles=()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File([''],'a.pdf',{type:'application/pdf'})]}))}catch{return false}};
const relPhone=v=>{let d=String(v||'').replace(/[^\d+]/g,'');if(!d)return'';if(d[0]==='+')d=d.slice(1);else if(d.startsWith('00'))d=d.slice(2);else if(d[0]==='0'&&d.length===10)d='212'+d.slice(1);d=d.replace(/\D/g,'');return d.length>=8&&d.length<=15?d:''};
const relMsg=(f,r)=>{const c=f.cl||{},d=f.echeance?pd(f.echeance):null,late=d?Math.floor((pd(localIso())-d)/DAY):0,nm=c.nom||'',base=[nm,f.numero,fmtFr(pd(f.date)),dhxFr(f.total),dhxFr(r)];
 return late>0?tf('rel.firm',...base,fmtFr(d),(f.ent&&f.ent.nom)||'',late):tf('rel.soft',...base,d?tf('rel.due',fmtFr(d)):'',(f.ent&&f.ent.nom)||'')};
const facDupO=o=>{const cls=db.clients.filter(c=>!c.archive),act=db.activites.filter(x=>!x.archive),pas=!o.clientId;
 return{date:localIso(),cl:pas?'_p':cls.some(c=>c.id===o.clientId)?o.clientId:'',pn:pas?(o.nom||''):'',act:act.some(x=>x.id===o.activiteId)?o.activiteId:'',ech:[0,15,30,45,60].includes(o.ech)?String(o.ech):'0',mode:o.mode||'',l:(o.lignes||[]).map(x=>({d:x.d,q:String(x.qm/1000).replace('.',','),p:(x.p/100).toFixed(2).replace('.',',')})),dup:o.num||''}};
const facDup=f=>facDupO({clientId:f.clientId,nom:f.cl&&f.cl.nom,activiteId:f.activiteId,mode:f.mode,ech:f.echeance?Math.round((pd(f.echeance)-pd(f.date))/DAY):0,lignes:f.lignes,num:f.numero});
const recStep=r=>r.freq==='T'?3:1,isoOf=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const recAdd=(iso,jour,n)=>{const d=pd(iso),m=d.getMonth()+n,last=new Date(d.getFullYear(),m+1,0).getDate();return isoOf(new Date(d.getFullYear(),m,Math.min(jour,last)))};
const recFirst=(f,fr)=>{const jour=pd(f.date).getDate(),st=fr==='T'?3:1,td=localIso();let k=1,n=recAdd(f.date,jour,st);while(n<=td&&k<600){k++;n=recAdd(f.date,jour,st*k)}return n};
const recPending=r=>{let n=0,d=r.next;const td=localIso();while(d<=td&&n<24){n++;d=recAdd(d,r.jour,recStep(r))}return n};
const recDue=()=>(db.recurrentes||[]).filter(r=>!r.pause&&r.next<=localIso()).sort((a,b)=>a.next<b.next?-1:a.next>b.next?1:0);
const recTotal=r=>r.lignes.reduce((s,x)=>s+lineCts(x.qm,x.p),0);
const recDraft=r=>({...facDupO(r),dup:'',recId:r.id,recDate:r.next});
function invFiche(m){const f=db.documents.find(x=>x.id===route.arg&&x.type==='facture');if(!f)return nav('inv');const e=f.ent,c=f.cl,r=reste(f),p=paye(f),ann=f.statut==='annulee',AL=(db.avoirs||[]).filter(a=>a.factureId===f.id),at=avTot(f),rf=Math.max(0,p-(f.total-at)),rc=(db.recurrentes||[]).find(x=>x.src===f.numero);
 const ln=(k,v)=>v?`<div>${t(k)} : ${esc(v)}</div>`:'';
 m.innerHTML=`<div class="noprint">${backBtn(t('fac.back'))}</div>
${invBody(f)}
${f.devisId&&(db.devis||[]).some(x=>x.id===f.devisId)?`<div class="note noprint">${t('dv.src',esc((db.devis.find(x=>x.id===f.devisId)||{}).numero||''))}</div>`:''}<div class="card noprint"><div class="row"><span>${t('fac.paid')}</span><b>${dhx(p)}</b></div>${at>0?`<div class="row"><span>${t('av.row')}</span><b>−${dhx(at)}</b></div>`:''}<div class="row"><span>${t('fac.rest')}</span><b>${dhx(r)}</b></div>${ann?`<span class="chip bad">${t('fac.s.annulee')}</span>`:r===0?`<span class="chip">${t(at>0&&p<f.total?'av.s.solde':'fac.s.payee')}</span>`:''}</div>
${rf>0&&!ann?`<div class="note noprint">${t('av.refund',dhx(rf))}</div>`:''}${AL.length?`<div class="card noprint"><b>${t('av.card')}</b>${AL.map(a=>`<div class="row"><button class="sec" data-av="${a.id}">${esc(a.numero)}</button><span>${dhx(a.total)}${a.statut==='annulee'?' · '+t('fac.s.annulee'):''}</span></div>`).join('')}</div>`:''}
<div id="err" class="note bad noprint" role="alert" hidden></div>
${!ann&&r>0?`<button id="fe" class="noprint">${t('fac.enc')}</button>`:''}${!ann&&r>0?`<button id="frl" class="sec noprint">${t('fac.rel')}</button><div id="rlbox" class="card noprint" hidden></div>`:''}${!ann&&f.total-at>0?`<button id="fav" class="sec noprint">${t('av.create')}</button>`:''}<button id="fdup" class="sec noprint">${t('fac.dup')}</button>${ann?'':rc?`<div class="note ok noprint">${t('rec.on',t(rc.freq==='T'?'rec.f.T':'rec.f.M'))}</div>`:`<button id="frp" class="sec noprint">${t('rec.btn')}</button><div id="rpbox" class="card noprint" hidden></div>`}<button id="fp" class="sec noprint">${t('fac.print')}</button><button id="fpdf" class="sec noprint">${t('fac.pdf')}</button>${canShareFiles()?`<button id="fsh" class="sec noprint">${t('fac.share')}</button>`:''}${ann?'':`<button id="fx" class="sec noprint">${t('fac.cancel')}</button>`}`;
 wireBack(()=>nav('inv'));$('#fp').onclick=()=>{holdLock();printDoc(f.numero?tf('fac.title')+' '+f.numero:tf('fac.title'))};
 const mkPdf=()=>{const r=pdfFacture(f);if(r.lossy)err(t('fac.pdf.lossy'));return new Blob([r.bytes],{type:'application/pdf'})};
 $('#fpdf').onclick=()=>{holdLock();const blob=mkPdf(),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=pdfName(f);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 if($('#fsh'))$('#fsh').onclick=async()=>{holdLock();try{await navigator.share({files:[new File([mkPdf()],pdfName(f),{type:'application/pdf'})],title:t('fac.no',f.numero)})}catch{}};
 if($('#frp'))$('#frp').onclick=()=>{const bx=$('#rpbox');if(!bx.hidden){bx.hidden=true;return}bx.innerHTML=`<p class="mute">${t('rec.hint')}</p><button id="rpm">${t('rec.m')}</button><button id="rpt" class="sec">${t('rec.t')}</button>`;bx.hidden=false;
  const mk=async fr=>{db.recurrentes.push({id:uid(),src:f.numero,freq:fr,next:recFirst(f,fr),jour:pd(f.date).getDate(),pause:false,clientId:f.clientId,nom:(f.cl&&f.cl.nom)||'',activiteId:f.activiteId,mode:f.mode||'',ech:f.echeance?Math.round((pd(f.echeance)-pd(f.date))/DAY):0,lignes:f.lignes.map(x=>({d:x.d,qm:x.qm,p:x.p})),cree:nowIso()});log(t('log.rec.add',f.numero));await persist();invFiche(m)};
  $('#rpm').onclick=()=>mk('M');$('#rpt').onclick=()=>mk('T')};
 $('#fdup').onclick=()=>{route.fd=facDup(f);nav('inv','form')};
 if($('#fav'))$('#fav').onclick=()=>{route.av=null;nav('inv','aform',f.id)};
 m.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>nav('inv','afiche',b.dataset.av));
 if($('#frl'))$('#frl').onclick=()=>{const bx=$('#rlbox');if(!bx.hidden){bx.hidden=true;return}const msg=relMsg(f,r),ph=relPhone(c.tel),ml=(c.mail||'').trim();
  bx.innerHTML=`<b>${t('rel.title')}</b><p class="mute">${t('rel.hint')}</p><textarea id="rlt" rows="9">${esc(msg)}</textarea>${ph||ml?'':`<p class="mute">${t('rel.nocontact')}</p>`}${ph?`<button id="rlw">${t('rel.wa')}</button>`:''}${ml?`<button id="rlm" class="sec">${t('rel.mail')}</button>`:''}<button id="rlc" class="sec">${t('rel.copy')}</button><span id="rls" class="mute" role="status"></span>`;bx.hidden=false;
  const tx=()=>$('#rlt').value;
  if($('#rlw'))$('#rlw').onclick=()=>{holdLock();window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(tx()),'_blank','noopener')};
  if($('#rlm'))$('#rlm').onclick=()=>{holdLock();location.href='mailto:'+encodeURIComponent(ml).replace(/%40/g,'@')+'?subject='+encodeURIComponent(tf('rel.subj',f.numero))+'&body='+encodeURIComponent(tx())};
  $('#rlc').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(tx());ok=true}catch{try{$('#rlt').select();ok=document.execCommand('copy')}catch{}}$('#rls').textContent=ok?t('rel.copied'):t('rel.copyfail')}};
 if(route.rl){route.rl=0;if($('#frl'))$('#frl').click()}
 if($('#fe'))$('#fe').onclick=()=>{route.ret={tab:'inv',sub:'fiche',arg:f.id};route.pre={factureId:f.id,clientId:f.clientId,activiteId:f.activiteId,montant:r,numero:f.numero};nav('more','encform')};
 if($('#fx'))$('#fx').onclick=()=>{if(p>0)return err(t('fac.e.paid'));confirmBox(m,t('fac.cancel.c'),t('fac.cancel.yes'),async()=>{f.statut='annulee';f.annule=nowIso();log(t('log.fac.cancel',f.numero));await persist();viewApp()})}}


/* ---- devis (V2.1.30) : document commercial, hors comptabilité ---- */
const dvExp=d=>d.statut==='envoye'&&d.valid<localIso();
const dvDd=(a,b)=>Math.floor((pd(a)-pd(b))/DAY),dvQuiet=d=>!!d.relanceLe&&dvDd(localIso(),d.relanceLe)<7,dvSoon=d=>d.statut==='envoye'&&dvDd(d.valid,localIso())<7;
const dvRel=d=>d.statut==='envoye'&&!dvQuiet(d)&&(dvDd(localIso(),d.date)>=7||dvSoon(d)),dvSuivi=d=>dvSoon(d)&&!dvQuiet(d);
const dvRelMsg=d=>{const c=d.cl||{};return tf(dvExp(d)?'dv.rel.exp':'dv.rel.soft',c.nom||'',d.numero,fmtFr(pd(d.date)),dhxFr(d.total),fmtFr(pd(d.valid)),(d.ent&&d.ent.nom)||'')};
const dvSorted=()=>(db.devis||[]).slice().sort((x,y)=>y.annee-x.annee||y.seq-x.seq);
const dvFac=d=>d.statut==='facture'?db.documents.find(x=>x.id===d.factureId):null,dvRedo=d=>d.statut==='accepte'||(d.statut==='facture'&&(()=>{const f=dvFac(d);return !f||f.statut==='annulee'})());
const dvChip=d=>d.statut==='facture'?`<span class="chip">${t('dv.s.facture')}</span>`:dvExp(d)?`<span class="chip bad">${t('dv.s.expire')}</span>`:d.statut==='accepte'?`<span class="chip">${t('dv.s.accepte')}</span>`:d.statut==='refuse'?`<span class="chip bad">${t('dv.s.refuse')}</span>`:`<span class="chip warn">${t('dv.s.envoye')}</span>`;
const dvDup=d=>({...facDupO({clientId:d.clientId,nom:d.cl&&d.cl.nom,activiteId:d.activiteId,lignes:d.lignes,num:d.numero}),devis:true,val:'30',cond:d.cond||''});
function dvList(m){const L=dvSorted();
 m.innerHTML=`${backBtn(t('fac.back'))}<div class="top"><h1>${t('dv.t')}</h1><button class="btn-pill" id="da">${t('dv.add')}</button></div><div class="note">${t('dv.hint')}</div>
${L.length?searchBox():''}<ul class="list">${L.length?L.map(d=>`<li class="card item"${sAttr(d.numero,d.cl.nom,d.total)} data-d="${d.id}" role="button" tabindex="0"><div class="l1"><b>${esc(d.numero)}</b><b class="amt">${dhx(d.total)}</b></div><div class="l2"><span>${esc(d.cl.nom)} · ${fmt(pd(d.date))}</span><span>${dvRel(d)?`<span class="chip warn">${t('dv.rel.chip')}</span> `:''}${dvChip(d)}</span></div></li>`).join(''):`<li class="card"><b>${t('dv.empty')}</b><p class="mute">${t('dv.empty.t')}</p></li>`}</ul>`;
 wireBack(()=>nav('inv'));$('#da').onclick=()=>{route.fd=null;route.newDevis=true;nav('inv','form')};
 wireSearch(m);m.querySelectorAll('[data-d]').forEach(li=>{const go=()=>nav('inv','dfiche',li.dataset.d);li.onclick=go;li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
function dvFiche(m){const d=(db.devis||[]).find(x=>x.id===route.arg);if(!d)return nav('inv','dlist');
 m.innerHTML=`<div class="noprint">${backBtn(t('dv.back'))}</div>${invBody(d)}
<div class="card noprint"><div class="row"><span>${t('dv.st')}</span>${dvChip(d)}</div>${d.relanceLe?`<div class="row"><span>${t('dv.rel.last',fmt(pd(d.relanceLe)))}</span></div>`:''}</div><div id="err" class="note bad noprint" role="alert" hidden></div>
${d.statut==='facture'?`<div class="note ok noprint">${t('dv.linked',esc(d.facNum||''))}</div>${dvFac(d)?`<button id="dgf" class="sec noprint">${t('dv.b.gof')}</button>`:''}`:`${d.statut!=='accepte'?`<button id="dac" class="noprint">${t('dv.b.acc')}</button>`:''}${d.statut!=='refuse'?`<button id="dre" class="sec noprint">${t('dv.b.ref')}</button>`:''}${d.statut!=='envoye'?`<button id="dat" class="sec noprint">${t('dv.b.att')}</button>`:''}`}${dvRedo(d)?`<button id="dfa" class="noprint">${t('dv.b.fac')}</button>`:''}${d.statut==='envoye'?`<button id="drl" class="sec noprint">${t('dv.rel.b')}</button><div id="drbox" class="card noprint" hidden></div>`:''}<button id="ddup" class="sec noprint">${t('dv.dup')}</button><button id="dp" class="sec noprint">${t('fac.print')}</button><button id="dpdf" class="sec noprint">${t('fac.pdf')}</button>${canShareFiles()?`<button id="dsh" class="sec noprint">${t('fac.share')}</button>`:''}`;
 wireBack(()=>nav('inv','dlist'));
 const setS=s=>async()=>{d.statut=s;log(t('log.dv.st',d.numero,{accepte:t('dv.s.accepte'),refuse:t('dv.s.refuse'),envoye:t('dv.s.envoye')}[s]));await persist();dvFiche(m)};
 if($('#dac'))$('#dac').onclick=setS('accepte');if($('#dre'))$('#dre').onclick=setS('refuse');if($('#dat'))$('#dat').onclick=setS('envoye');
 $('#ddup').onclick=()=>{route.fd=dvDup(d);nav('inv','form')};
 if($('#drl'))$('#drl').onclick=()=>{const bx=$('#drbox');if(!bx.hidden){bx.hidden=true;return}const c=d.cl||{},ph=relPhone(c.tel),ml=(c.mail||'').trim();
  bx.innerHTML=`<b>${t('rel.title')}</b><p class="mute">${t('rel.hint')}</p><textarea id="rlt" rows="9">${esc(dvRelMsg(d))}</textarea>${ph||ml?'':`<p class="mute">${t('rel.nocontact')}</p>`}${ph?`<button id="rlw">${t('rel.wa')}</button>`:''}${ml?`<button id="rlm" class="sec">${t('rel.mail')}</button>`:''}<button id="rlc" class="sec">${t('rel.copy')}</button><span id="rls" class="mute" role="status"></span>`;bx.hidden=false;
  const tx=()=>$('#rlt').value,mark=async()=>{d.relanceLe=localIso();log(t('log.dv.rel',d.numero));await persist()};
  if($('#rlw'))$('#rlw').onclick=()=>{holdLock();window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(tx()),'_blank','noopener');mark()};
  if($('#rlm'))$('#rlm').onclick=()=>{holdLock();const u='mailto:'+encodeURIComponent(ml).replace(/%40/g,'@')+'?subject='+encodeURIComponent(tf('dv.rel.subj',d.numero))+'&body='+encodeURIComponent(tx());mark().then(()=>{location.href=u})};
  $('#rlc').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(tx());ok=true}catch{try{$('#rlt').select();ok=document.execCommand('copy')}catch{}}$('#rls').textContent=ok?t('rel.copied'):t('rel.copyfail');if(ok)mark()}};
 if($('#dfa'))$('#dfa').onclick=()=>{route.fd={...dvDup(d),devis:false,ech:'0',mode:'',dup:'',fromDv:d.id,fromNum:d.numero};route.newDevis=false;nav('inv','form')};
 if($('#dgf'))$('#dgf').onclick=()=>nav('inv','fiche',d.factureId);
 $('#dp').onclick=()=>{holdLock();printDoc(tf('dv.title')+' '+d.numero)};
 const mkPdf=()=>{const r=pdfFacture(d);if(r.lossy)err(t('fac.pdf.lossy'));return new Blob([r.bytes],{type:'application/pdf'})};
 $('#dpdf').onclick=()=>{holdLock();const blob=mkPdf(),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=pdfName(d);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 if($('#dsh'))$('#dsh').onclick=async()=>{holdLock();try{await navigator.share({files:[new File([mkPdf()],pdfName(d),{type:'application/pdf'})],title:t('fac.no',d.numero)})}catch{}}}

/* ---- avoirs (V2.1.32) : réduisent le reste à payer, sans toucher aux encaissements ni aux déclarations ---- */
const avSorted=()=>(db.avoirs||[]).slice().sort((x,y)=>y.annee-x.annee||y.seq-x.seq);
const avLines=A=>A.l.map(x=>({d:x.d,q:x.q,p:x.p}));
function avList(m){const L=avSorted();
 m.innerHTML=`${backBtn(t('fac.back'))}<h1>${t('av.t')}</h1><div class="note">${t('av.hint')}</div>
${L.length?searchBox():''}<ul class="list">${L.length?L.map(a=>`<li class="card item ${a.statut==='annulee'?'cancelled':''}"${sAttr(a.numero+' '+a.factNum,a.cl.nom,a.total)} data-a="${a.id}" role="button" tabindex="0"><div class="l1"><b>${esc(a.numero)}</b><b class="amt">${dhx(a.total)}</b></div><div class="l2"><span>${esc(a.cl.nom)} · ${fmt(pd(a.date))}</span>${a.statut==='annulee'?`<span class="chip bad">${t('fac.s.annulee')}</span>`:`<span class="chip">${esc(a.factNum)}</span>`}</div></li>`).join(''):`<li class="card"><b>${t('av.empty')}</b><p class="mute">${t('av.empty.t')}</p></li>`}</ul>`;
 wireBack(()=>nav('inv'));
 wireSearch(m);m.querySelectorAll('[data-a]').forEach(li=>{const go=()=>nav('inv','afiche',li.dataset.a);li.onclick=go;li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
function avForm(m){const f=db.documents.find(x=>x.id===(route.arg||(route.av&&route.av.fid))&&x.type==='facture');if(!f||f.statut==='annulee')return nav('inv');
 const prior=avTot(f),rem=f.total-prior,today=localIso();
 if(!route.av||route.av.fid!==f.id)route.av={fid:f.id,date:today,motif:'',l:prior?[{d:'',q:'1',p:''}]:f.lignes.map(x=>({d:x.d,q:String(x.qm/1000).replace('.',','),p:(x.p/100).toFixed(2).replace('.',',')}))};
 const A=route.av,tot=()=>A.l.reduce((s,x)=>{const q=parseQm(x.q),p=parseCts(x.p);return s+(q&&p?lineCts(q,p):0)},0);
 m.innerHTML=`${backBtn(t('back'))}<h1>${t('av.new')}</h1><div class="note">${t('av.rem',esc(f.numero),dhx(rem))}</div><div class="card">
<label>${t('fac.date')}<input id="a_date" type="date" value="${esc(A.date)}" min="${esc(f.date)}" max="${today}"></label>
<label>${t('av.motif.l')}<input id="a_mot" type="text" maxlength="200" value="${esc(A.motif)}"></label></div>
${A.l.map((x,i)=>`<div class="card"><b>${t('fac.line',i+1)}</b><label>${t('fac.desc')}<input data-i="${i}" data-l="d" type="text" maxlength="200" value="${esc(x.d)}"></label><label>${t('fac.qty')}<input data-i="${i}" data-l="q" type="text" inputmode="decimal" value="${esc(x.q)}"></label><label>${t('fac.pu')}<input data-i="${i}" data-l="p" type="text" inputmode="decimal" placeholder="1500,00" value="${esc(x.p)}"></label>${A.l.length>1?`<button class="sec" data-rm="${i}">${t('fac.rm')}</button>`:''}</div>`).join('')}
<button class="sec" id="al">${t('fac.addline')}</button>
<div class="card"><div class="row"><b>${t('fac.total')}</b><b id="atot">${dhx(tot())}</b></div><span class="mute">${t('av.lock')}</span><div id="err" class="note bad" role="alert" hidden></div><button id="sv">${t('fac.preview')}</button></div>`;
 wireBack(()=>{route.av=null;nav('inv','fiche',f.id)});
 $('#a_date').onchange=e=>{A.date=e.target.value};$('#a_mot').oninput=e=>{A.motif=e.target.value};
 m.querySelectorAll('[data-l]').forEach(el=>el.oninput=()=>{A.l[+el.dataset.i][el.dataset.l]=el.value;$('#atot').textContent=dhx(tot())});
 m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{A.l.splice(+b.dataset.rm,1);avForm(m)});
 $('#al').onclick=()=>{if(A.l.length<30){A.l.push({d:'',q:'1',p:''});avForm(m)}};
 $('#sv').onclick=()=>{A.date=$('#a_date').value;A.motif=$('#a_mot').value;const r=avDraft(A,f);if(r.e)return err(r.e);route.fdraft=r.f;nav('inv','apercu')}}
function avDraft(A,f){const d=A.date,today=localIso(),e=db.entreprise;if(!e.nom)return{e:t('fac.m.ent')};if(!e.ice)return{e:t('fac.e.ice')};
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today||isNaN(pd(d)))return{e:t('fac.e.date')};if(d<f.date)return{e:t('av.e.date',fmt(pd(f.date)))};
 const mot=(A.motif||'').trim();if(!mot)return{e:t('av.e.motif')};
 const y=+d.slice(0,4),last=(db.avoirs||[]).filter(x=>x.annee===y).reduce((s,x)=>x.date>s?x.date:s,'');if(d<last)return{e:t('fac.e.chrono',fmt(pd(last)))};
 const lignes=[];for(const x of A.l){const q=parseQm(x.q),p=parseCts(x.p),dd=x.d.trim();if(!dd)return{e:t('fac.e.desc')};if(!q)return{e:t('fac.e.qty')};if(!p)return{e:t('enc.e.montant')};lignes.push({d:dd,qm:q,p})}
 const total=lignes.reduce((s,x)=>s+lineCts(x.qm,x.p),0);if(total<=0||total>99999999999)return{e:t('enc.e.montant')};
 const rem=f.total-avTot(f);if(total>rem)return{e:t('av.e.over',dhx(rem))};
 return{f:{type:'avoir',annee:y,date:d,factureId:f.id,factNum:f.numero,factDate:f.date,motif:mot,clientId:f.clientId,activiteId:f.activiteId,lignes,total,statut:'emis',annule:null,cl:{...f.cl},ent:{...e}}}}
async function avEmit(dr){db.avoirs=db.avoirs||[];const f=db.documents.find(x=>x.id===dr.factureId);if(!f||f.statut==='annulee')return t('av.e.gone');
 const same=db.avoirs.filter(x=>x.annee===dr.annee),last=same.reduce((s,x)=>x.date>s?x.date:s,'');if(dr.date<last)return t('fac.e.chrono',fmt(pd(last)));
 const rem=f.total-avTot(f);if(dr.total>rem)return t('av.e.over',dhx(rem));
 const seq=1+same.reduce((s,x)=>Math.max(s,x.seq),0),a={...dr,id:uid(),seq,numero:'AV-'+dr.annee+'-'+String(seq).padStart(3,'0'),cree:nowIso()};
 db.avoirs.push(a);log(t('log.av.add',a.numero,f.numero));await persist();route.av=null;route.fdraft=null;nav('inv','afiche',a.id);return null}
function avFiche(m){const a=(db.avoirs||[]).find(x=>x.id===route.arg);if(!a)return nav('inv','alist');const ann=a.statut==='annulee';
 m.innerHTML=`<div class="noprint">${backBtn(t('av.back'))}</div>${invBody(a)}<div id="err" class="note bad noprint" role="alert" hidden></div>
<button id="agf" class="noprint">${t('av.b.gof')}</button><button id="ap" class="sec noprint">${t('fac.print')}</button><button id="apdf" class="sec noprint">${t('fac.pdf')}</button>${canShareFiles()?`<button id="ash" class="sec noprint">${t('fac.share')}</button>`:''}${ann?'':`<button id="ax" class="sec noprint">${t('av.cancel')}</button>`}`;
 wireBack(()=>nav('inv','alist'));
 $('#agf').onclick=()=>nav('inv','fiche',a.factureId);
 $('#ap').onclick=()=>{holdLock();printDoc(tf('av.title')+' '+a.numero)};
 const mkPdf=()=>{const r=pdfFacture(a);if(r.lossy)err(t('fac.pdf.lossy'));return new Blob([r.bytes],{type:'application/pdf'})};
 $('#apdf').onclick=()=>{holdLock();const blob=mkPdf(),l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=pdfName(a);document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),4000)};
 if($('#ash'))$('#ash').onclick=async()=>{holdLock();try{await navigator.share({files:[new File([mkPdf()],pdfName(a),{type:'application/pdf'})],title:t('fac.no',a.numero)})}catch{}};
 if($('#ax'))$('#ax').onclick=()=>confirmBox(m,t('av.cancel.c'),t('av.cancel.yes'),async()=>{a.statut='annulee';a.annule=nowIso();log(t('log.av.cancel',a.numero));await persist();viewApp()})}
