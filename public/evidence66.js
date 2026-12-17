(()=>{
'use strict';
const el=(tag,parent,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n};
const button=(p,t,fn,cls='btn light')=>{const b=el('button',p,t,cls);b.type='button';b.onclick=fn;return b};
const field=(p,label,type='select')=>{const l=el('label',p,label,'ecField');const x=el(type==='select'?'select':'input',l);if(type!=='select')x.type=type;return x};
const options=(s,values,placeholder='Todos')=>{let old=s.value;s.replaceChildren();for(const [v,t] of [['',placeholder],...values]){const o=el('option',s,t);o.value=v}if([...s.options].some(o=>o.value===old))s.value=old};
const unique=(rows,key)=>[...new Set(rows.map(a=>a[key]).filter(x=>typeof x==='string'&&x))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(v=>[v,v]);
const validPhoto=url=>typeof url==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(url);
const scoreText=a=>a.score==null?'Sem nota':a.score+'%';
const scoreClass=a=>'ecScore '+(a.score==null?'neutral':a.score>=95?'good':a.score>=80?'mid':'low');
const category=a=>a.scope==='meias'?'Meias':a.category||'Categoria não informada';
const scoreOptions=[['good','95% ou mais'],['mid','80% a 94,9%'],['low','Abaixo de 80%'],['none','Sem nota']];
const scoreMatch=(a,v)=>!v||(v==='none'?a.score==null:a.score!=null&&(v==='good'?a.score>=95:v==='mid'?a.score>=80&&a.score<95:a.score<80));
// ISO dates use the same Brasília calendar as the operational dashboard.
function periodRange(p,today){
  const day=new Date(today+'T12:00:00Z');
  const shift=(n)=>{const d=new Date(day);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  if(p==='today')return {from:today,to:today};
  if(p==='week'){const weekday=day.getUTCDay();return {from:shift(weekday===0?1:1-weekday),to:shift(weekday===0?6:6-weekday)}}
  if(p==='month'){const end=new Date(Date.UTC(day.getUTCFullYear(),day.getUTCMonth()+1,0)).toISOString().slice(0,10);return {from:today.slice(0,7)+'-01',to:end}}
  return {from:'',to:''};
}
function rangeIssue(from,to){return from&&to&&from>to?'A data inicial deve ser anterior ou igual à final.':''}
if(typeof module==='object'&&module.exports){module.exports={periodRange,rangeIssue,scoreMatch};return}
function filterToggle(parent,panel,update){const b=button(parent,'Mais filtros',()=>{panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));update() },'ecFilterButton');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',panel.id);return b}
function chips(parent,entries,remove){parent.replaceChildren();for(const [key,label] of entries){const b=button(parent,label+' ×',()=>remove(key),'ecChip');b.setAttribute('aria-label','Remover filtro '+label)}parent.hidden=!entries.length}
function selectedLabel(input){return input.selectedOptions[0]?.textContent||input.value}
const root=document.getElementById('evidenceCenter66'),nav=document.getElementById('evidenceNav66');
const header=el('div',root,undefined,'ecHeader');const h=el('div',header);el('h2',h,'Central de evidências');const unit=el('p',h,'Fotografias das conferências registradas.');
const refresh=button(header,'Atualizar',()=>{clearTimeout(filterTimer);syncRange();load(1)});
const filterCard=el('div',root,undefined,'card ecCard ecFilterPanel');
const form=el('form',filterCard,undefined,'ecFilterForm');
const primary=el('div',form,undefined,'ecQuickFilters');
const range=field(primary,'Período');options(range,[['today','Hoje'],['week','Semana atual'],['month','Este mês'],['custom','Personalizado']],'Todo o período');
const fields={ownerName:field(primary,'Colaborador')};
const custom=el('div',form,undefined,'ecDateRange');custom.hidden=true;
fields.from=field(custom,'De','date');fields.to=field(custom,'Até','date');
const more=el('div',form,undefined,'ecAdvancedFilters');more.id='ecAdvanced66';more.hidden=true;
Object.assign(fields,{category:field(more,'Categoria'),auditor:field(more,'Gestor avaliador'),period:field(more,'Turno'),scope:field(more,'Estoque'),score:field(more,'Nota')});
options(fields.scope,[['calcados','Calçados'],['meias','Meias']]);options(fields.score,scoreOptions);
const actions=el('div',primary,undefined,'ecFilterActions');
const toggle=filterToggle(actions,more,updateFilterUI);
const reset=button(actions,'Limpar',()=>{range.value='';Object.values(fields).forEach(x=>x.value='');more.hidden=true;custom.hidden=true;toggle.setAttribute('aria-expanded','false');schedule()},'ecFilterClear');
const activeChips=el('div',form,undefined,'ecChips');activeChips.hidden=true;
const rangeWarning=el('p',form,'','ecFilterWarning');rangeWarning.setAttribute('role','alert');rangeWarning.hidden=true;
const advancedKeys=['category','auditor','period','scope','score'];
const fieldNames={category:'Categoria',auditor:'Gestor',period:'Turno',scope:'Estoque',score:'Nota'};
let filterTimer;
function updateFilterUI(){
 const active=advancedKeys.filter(k=>fields[k].value);
 toggle.textContent=(more.hidden?'Mais filtros':'Menos filtros')+(active.length?' ('+active.length+')':'');
 reset.disabled=!range.value&&!Object.values(fields).some(x=>x.value);
 chips(activeChips,active.map(k=>[k,fieldNames[k]+': '+selectedLabel(fields[k])]),k=>{fields[k].value='';schedule()});
}
function syncRange(){custom.hidden=range.value!=='custom';if(custom.hidden){const r=periodRange(range.value,today4());fields.from.value=r.from;fields.to.value=r.to}}
function schedule(){clearTimeout(filterTimer);updateFilterUI();const issue=rangeIssue(fields.from.value,fields.to.value);rangeWarning.textContent=issue;rangeWarning.hidden=!issue;seq++;activeController?.abort();grid.removeAttribute('aria-busy');if(issue){grid.replaceChildren();pager.replaceChildren();summary.textContent='Ajuste o período para consultar as evidências.';return}summary.textContent='Atualizando filtros…';filterTimer=setTimeout(()=>load(1),150)}
range.onchange=()=>{syncRange();schedule()};
Object.values(fields).forEach(input=>input.onchange=schedule);
form.onsubmit=e=>{e.preventDefault();clearTimeout(filterTimer);load(1)};
const summary=el('p',root,'','ecSummary');summary.setAttribute('role','status');summary.setAttribute('aria-live','polite');
const grid=el('div',root,undefined,'ecGrid');
const pager=el('div',root,undefined,'ecPager');
let seq=0,activeController,page=1,total=0;
const allowed=()=>cloudReady&&!nav.hidden&&!demoMode5&&!!cloudStoreId;
function populate(){const rows=db.audits||[];for(const key of ['ownerName','category','auditor','period'])options(fields[key],unique(rows,key))}
function photoURL(a){return '/api/cloud?'+new URLSearchParams({acao:'evidencePhoto66',store:cloudStoreId,id:a.id,index:String(a.photoIndex)})}
function metadata(parent,a){el('strong',parent,a.ownerName||'Responsável não informado');el('span',parent,category(a)+' · '+fmt(a.date),'ecMuted');el('span',parent,[a.auditor,a.period].filter(Boolean).join(' · ')||'Gestor/turno não informado','ecMuted');el('span',parent,scoreText(a),scoreClass(a))}
function image(parent,src,alt){const img=el('img',parent);img.loading='lazy';img.decoding='async';img.alt=alt;img.onerror=()=>{img.alt='Foto indisponível';img.classList.add('ecBroken')};if(src)img.src=src;return img}
function makePager(parent,current,max,fn){parent.replaceChildren();if(max<=1)return;button(parent,'← Anterior',()=>fn(current-1)).disabled=current<=1;el('span',parent,'Página '+current+' de '+max);button(parent,'Próxima →',()=>fn(current+1)).disabled=current>=max}
function viewer(items,index,srcFn){let i=index;const d=el('dialog',document.body,undefined,'ecViewer');d.setAttribute('aria-label','Visualizar evidência');const top=el('div',d,undefined,'ecHeader');el('h2',top,'Evidência fotográfica');button(top,'× Fechar',()=>d.close());const meta=el('div',d,undefined,'ecMeta');const fig=el('figure',d,undefined,'ecFigure');const img=image(fig,'','Evidência');img.loading='eager';const controls=el('div',d,undefined,'ecActions');const prev=button(controls,'←',()=>{i--;draw()});prev.setAttribute('aria-label','Foto anterior');const count=el('span',controls);const next=button(controls,'→',()=>{i++;draw()});next.setAttribute('aria-label','Próxima foto');const zoom=button(controls,'Ampliar',()=>{zoom.textContent=fig.classList.toggle('ecZoom')?'Reduzir':'Ampliar'});const download=button(controls,'Baixar foto',async()=>{const a=items[i],src=srcFn(a);download.disabled=true;try{const r=await fetch(src,{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error();const blob=await r.blob();const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[blob.type];if(!ext)throw Error();const url=URL.createObjectURL(blob),link=el('a',document.body);link.href=url;link.download='evidencia-'+a.id+'-'+(Number(a.photoIndex)+1)+'.'+ext;link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}catch{toast('Não foi possível baixar a fotografia.')}finally{download.disabled=false}});
function draw(){const a=items[i];meta.replaceChildren();metadata(meta,a);fig.classList.remove('ecZoom');zoom.textContent='Ampliar';img.classList.remove('ecBroken');img.alt='Evidência de '+(a.ownerName||'avaliação');img.src=srcFn(a);fig.scrollTop=fig.scrollLeft=0;count.textContent=(i+1)+' / '+items.length;prev.disabled=i===0;next.disabled=i===items.length-1}
d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'&&i>0){i--;draw()}if(e.key==='ArrowRight'&&i<items.length-1){i++;draw()}});d.addEventListener('close',()=>d.remove(),{once:true});draw();d.showModal()}
function renderGallery(items){grid.replaceChildren();items.forEach((a,i)=>{const card=el('article',grid,undefined,'ecTile');const b=button(card,'',()=>viewer(items,i,photoURL),'ecPhoto');b.setAttribute('aria-label','Abrir evidência de '+(a.ownerName||'avaliação'));image(b,photoURL(a),'Evidência de '+(a.ownerName||'avaliação'));const meta=el('div',card,undefined,'ecMeta');metadata(meta,a);if(db.audits.some(x=>x.id===a.id))button(meta,'Ver avaliação',()=>detail(a.id),'btn light small')})}
async function load(p=1){clearTimeout(filterTimer);updateFilterUI();const issue=rangeIssue(fields.from.value,fields.to.value);rangeWarning.textContent=issue;rangeWarning.hidden=!issue;const run=++seq;activeController?.abort();grid.replaceChildren();pager.replaceChildren();if(issue){summary.textContent='Ajuste o período para consultar as evidências.';grid.removeAttribute('aria-busy');return}if(!allowed()){summary.textContent='Galeria disponível somente para gestão conectada, fora do modo demonstração.';return}unit.textContent=cloudStoreName+' · Loja '+store651(cloudStoreId);const store=cloudStoreId, controller=new AbortController();activeController=controller;const timeout=setTimeout(()=>controller.abort('timeout'),25000);summary.textContent='Consultando evidências…';grid.setAttribute('aria-busy','true');try{const response=await fetch('/api/cloud',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({action:'evidenceList66',store,page:p,...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]))})});const result=await response.json();if(!response.ok)throw Error(result.error||'Falha ao consultar');if(run!==seq||store!==cloudStoreId)return;page=result.page;total=result.total;const max=Math.max(1,Math.ceil(total/result.pageSize));if(page>max){load(max);return}summary.textContent=total?total+' '+(total===1?'fotografia encontrada':'fotografias encontradas'):'Nenhuma evidência para os filtros selecionados.';renderGallery(result.items);makePager(pager,page,max,n=>load(n))}catch(e){if(run===seq){summary.textContent=controller.signal.aborted?'Tempo de consulta excedido. Tente novamente.':e.message||'Não foi possível carregar.';button(pager,'Tentar novamente',()=>load(p))}}finally{clearTimeout(timeout);if(run===seq)grid.removeAttribute('aria-busy')}}
const oldGo=go;go=function(id){if(id==='evidence66'&&!allowed()){toast('Central disponível somente para gestão conectada.');return}if(id!=='evidence66'){clearTimeout(filterTimer);seq++;activeController?.abort();grid.replaceChildren();pager.replaceChildren()}oldGo(id);if(id==='evidence66'){document.getElementById('title').textContent='Central de evidências';populate();syncRange();load(1)}};
nav.onclick=()=>go('evidence66');
// History keeps the established local audit state, including pending changes and existing deletion rules.
const history=document.getElementById('history'),legacy=history.querySelector('.tablewrap'),legacyFilters=history.querySelector('.filters'),histSummary=document.getElementById('histSummary651');
legacy.hidden=true;legacyFilters.className='ecFilterPanel ecHistoryFilters';
const histQuick=el('div',legacyFilters,undefined,'ecQuickFilters');
const histMore=el('div',legacyFilters,undefined,'ecAdvancedFilters');histMore.id='ecHistAdvanced66';histMore.hidden=true;
const histFields={};
for(const [id,label,key] of [['histMonth','Mês','month'],['histOwner','Colaborador','ownerName'],['histScope','Estoque','scope']]){const s=document.getElementById(id),l=el('label',key==='scope'?histMore:histQuick,label,'ecField');l.append(s);histFields[key]=s}
const extra={category:field(histMore,'Categoria'),auditor:field(histMore,'Gestor'),period:field(histMore,'Turno'),score:field(histMore,'Nota'),evidence:field(histMore,'Evidência')};
options(extra.score,scoreOptions);options(extra.evidence,[['yes','Com fotos'],['no','Sem fotos']]);
const toolbar=el('div',histQuick,undefined,'ecFilterActions');
const histToggle=filterToggle(toolbar,histMore,updateHistoryFilters);
const histReset=button(toolbar,'Limpar',()=>{Object.values({...histFields,...extra}).forEach(s=>s.value='');histMore.hidden=true;histToggle.setAttribute('aria-expanded','false');renderHistory()},'ecFilterClear');
const histChips=el('div',legacyFilters,undefined,'ecChips');histChips.hidden=true;
const histAdv={scope:histFields.scope,...extra},histNames={...fieldNames,evidence:'Evidência'};
function updateHistoryFilters(){const active=Object.keys(histAdv).filter(k=>histAdv[k].value);histToggle.textContent=(histMore.hidden?'Mais filtros':'Menos filtros')+(active.length?' ('+active.length+')':'');histReset.disabled=!Object.values({...histFields,...extra}).some(x=>x.value);chips(histChips,active.map(k=>[k,histNames[k]+': '+selectedLabel(histAdv[k])]),k=>{histAdv[k].value='';renderHistory()})}
const histControls=el('div',undefined,undefined,'ecHistoryControls');histSummary.after(histControls);
let histPage=1,mode='list',lastFilter='';
const layout=button(histControls,'Ver cartões',()=>{mode=mode==='list'?'cards':'list';layout.textContent=mode==='list'?'Ver cartões':'Ver lista';renderHistory()},'ecFilterButton');
const historyRows=el('div',undefined,undefined,'ecHistory');legacy.after(historyRows);
const histPager=el('div',undefined,undefined,'ecPager');historyRows.after(histPager);
Object.values(extra).forEach(x=>x.onchange=()=>renderHistory());
function historyCard(a){const card=el('article',historyRows,undefined,'ecHistoryTile');const meta=el('div',card,undefined,'ecMeta');metadata(meta,a);const photos=(Array.isArray(a.photos)?a.photos:[]).map((src,photoIndex)=>({src,photoIndex})).filter(x=>validPhoto(x.src)).map(x=>({...a,...x}));const thumbs=el('div',card,undefined,'ecThumbs');if(!photos.length)el('span',thumbs,'Sem fotos','ecMuted');for(const [i,p] of photos.slice(0,2).entries()){const b=button(thumbs,'',()=>viewer(photos,i,x=>x.src),'ecThumb');b.setAttribute('aria-label','Ampliar foto '+(i+1));image(b,p.src,'Foto '+(i+1))}if(photos.length>2)button(thumbs,'+'+(photos.length-2)+' fotos',()=>viewer(photos,2,x=>x.src),'btn light small');const controls=el('div',card,undefined,'ecActions');button(controls,'Ver detalhes',()=>detail(a.id),'btn light small');button(controls,'Excluir',()=>delAudit(a.id),'btn danger small')}
renderHistory=function(){const rows=db.audits||[],month=document.getElementById('histMonth'),owner=document.getElementById('histOwner'),scope=document.getElementById('histScope');options(month,unique(rows,'month').reverse(),'Todos os meses');options(owner,unique(rows,'ownerName'),'Todos os responsáveis');for(const k of ['category','auditor','period'])options(extra[k],unique(rows,k));updateHistoryFilters();const key=JSON.stringify([month.value,owner.value,scope.value,...Object.values(extra).map(x=>x.value)]);if(key!==lastFilter){histPage=1;lastFilter=key}const filtered=rows.filter(a=>(!month.value||a.month===month.value)&&(!owner.value||a.ownerName===owner.value)&&(!scope.value||a.scope===scope.value)&&['category','auditor','period'].every(k=>!extra[k].value||a[k]===extra[k].value)&&scoreMatch(a,extra.score.value)&&(!extra.evidence.value||((Array.isArray(a.photos)&&a.photos.some(validPhoto))===(extra.evidence.value==='yes')))).sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt||0)-(a.createdAt||0));const scored=filtered.filter(a=>typeof a.score==='number');histSummary.textContent=filtered.length+' avaliações · '+filtered.filter(a=>Array.isArray(a.photos)&&a.photos.some(validPhoto)).length+' com evidências · '+(scored.length?(scored.reduce((n,a)=>n+a.score,0)/scored.length).toFixed(1)+'% média das notas':'Sem notas');const max=Math.max(1,Math.ceil(filtered.length/12));histPage=Math.min(histPage,max);historyRows.classList.toggle('ecCards',mode==='cards');historyRows.replaceChildren();for(const a of filtered.slice((histPage-1)*12,histPage*12))historyCard(a);if(!filtered.length)el('p',historyRows,'Nenhum registro encontrado.','ecEmpty');makePager(histPager,histPage,max,n=>{histPage=n;renderHistory();histSummary.scrollIntoView({block:'nearest'})})};
})();
