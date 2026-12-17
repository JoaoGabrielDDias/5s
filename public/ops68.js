(()=>{
'use strict';
function mergeable(r,revision,id,store,audits){return r.confirmed===true&&r.inserted===true&&r.store===store&&r.id===id&&r.previousRevision===revision&&r.revision===revision+1&&r.audit?.id===id&&!audits.some(x=>x.id===id)}
if(typeof module==='object'&&module.exports){module.exports={mergeable};return}
const el=(tag,p,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;if(p)p.append(n);return n};
const button=(p,t,fn,cls='btn light')=>{const b=el('button',p,t,cls);b.type='button';b.onclick=fn;return b};
const fmtPct=n=>n==null?'—':Number(n).toLocaleString('pt-BR')+'%';
const fmtDelta=n=>n==null?'Sem comparação':(n>0?'+':'')+Number(n).toLocaleString('pt-BR')+' p.p.';
const dateTime=d=>new Date(d).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'});
const evidenceNav=document.getElementById('evidenceNav66'),masterNav=document.getElementById('cloudAdmin');
const managerAllowed=()=>cloudReady&&!evidenceNav.hidden&&!demoMode5&&!!cloudStoreId;
const masterAllowed=()=>managerAllowed()&&!masterNav.hidden;
const group=document.querySelector('[data-view="reports"]').closest('.navGroup65');
function addNav(parent,id,label){const b=el('button',parent,label);b.dataset.view=id;b.hidden=true;b.onclick=()=>go(id);return b}
const intelligenceNav=addNav(group,'ops68','◉ Inteligência operacional');
const noticeNav=addNav(group,'notices68','♧ Notificações');
const noticeBadge=el('b',noticeNav,'','op68NavBadge');noticeBadge.hidden=true;
const logNav=addNav(document.getElementById('adminGroup65'),'log68','◷ Histórico administrativo');
function section(id){const s=el('section');s.id=id;s.className='view';document.querySelector('main.main').append(s);return s}
const root=section('ops68'),notificationRoot=section('notices68'),logRoot=section('log68');
const version=document.querySelector('#about .betaTag');if(version)version.textContent='VERSÃO 6.8 BETA';
function syncRoles(){intelligenceNav.hidden=noticeNav.hidden=evidenceNav.hidden;logNav.hidden=evidenceNav.hidden||masterNav.hidden}
syncRoles();new MutationObserver(()=>{syncRoles();if(!evidenceNav.hidden)setTimeout(()=>load(),250)}).observe(evidenceNav,{attributes:true,attributeFilter:['hidden']});new MutationObserver(syncRoles).observe(masterNav,{attributes:true,attributeFilter:['hidden']});
const api=(action,data={})=>cloudRequestRaw('POST',{action,store:cloudStoreId,...data});
function heading(parent,title,subtitle){const h=el('div',parent,undefined,'op68Head'),x=el('div',h);el('h2',x,title);const sub=el('p',x,subtitle);return {h,sub}}
const mainHead=heading(root,'Inteligência operacional','');
const toolbar=el('div',root,undefined,'card op68Toolbar');
const prev=button(toolbar,'←',()=>changeWeek(-7));prev.setAttribute('aria-label','Semana anterior');
const date=el('input',toolbar);date.type='date';date.setAttribute('aria-label','Data da semana');date.max=today4();date.value=today4();date.onchange=()=>{if(date.value)load(true)};
const next=button(toolbar,'→',()=>changeWeek(7));next.setAttribute('aria-label','Próxima semana');
button(toolbar,'Atual',()=>{date.value=today4();load(true)});
button(mainHead.h,'Atualizar',()=>load(true));
const status=el('p',root,'','op68Status');status.setAttribute('role','status');
const content=el('div',root);
const noticeHead=heading(notificationRoot,'Notificações','Alertas da operação e da equipe');
const refreshNotice=button(noticeHead.h,'Atualizar',()=>load(true));
const noticeLocal=el('p',notificationRoot,'','op68Status');
const notificationToolbar=el('div',notificationRoot,undefined,'op68Toolbar');
const filter=el('select',notificationToolbar);for(const [k,t] of [['all','Todas'],['unread','Não lidas'],['read','Lidas']]){const o=el('option',filter,t);o.value=k}filter.onchange=renderNotices;
const noticeList=el('div',notificationRoot,undefined,'op68List');
const logHead=heading(logRoot,'Histórico administrativo','Registros de ações confirmadas a partir da versão 6.8');
button(logHead.h,'Atualizar',()=>loadLog(1));
const logToolbar=el('div',logRoot,undefined,'card op68Toolbar');
const logFilter=el('select',logToolbar);logFilter.setAttribute('aria-label','Filtrar ação');
const labels={audit_created:'Conferência registrada',audit_deleted:'Avaliação removida',audit_updated:'Avaliação alterada',audit_restored:'Avaliação recuperada',assignments_updated:'Equipe mensal atualizada',name_corrected:'Nome corrigido',week_changed:'Fechamento semanal alterado',settings_changed:'Configuração operacional alterada',backup_restored:'Backup restaurado',profile_updated:'Perfil atualizado',profile_created:'Colaborador cadastrado',link_added:'Vínculo confirmado',link_removed:'Vínculo removido',access_changed:'Acesso de colaborador alterado',feedback_sent:'Feedback enviado',store_created:'Loja criada',manager_created:'Gestor cadastrado',manager_access:'Acesso de gestor alterado'};
for(const [k,t] of [['','Todas as ações'],...Object.entries(labels)]){const o=el('option',logFilter,t);o.value=k}logFilter.onchange=()=>loadLog(1);
const logStatus=el('p',logRoot,'','op68Status');logStatus.setAttribute('role','status');const logList=el('div',logRoot,undefined,'op68List'),logPager=el('div',logRoot,undefined,'op68Toolbar op68Pager');
let notifications=[],lastLoad=0,sequence=0,logSeq=0,activeView='',loadingNow=false;
function changeWeek(n){const d=shiftDate(date.value||today4(),n);if(operationalWeek641(d)>operationalWeek641(today4()))return;date.value=d>today4()?today4():d;load(true)}
function kpi(parent,label,value,sub,cls=''){const c=el('article',parent,undefined,'op68Kpi '+cls);el('small',c,label);el('strong',c,value);if(sub)el('span',c,sub)}
function panel(parent,title){const c=el('section',parent,undefined,'card op68Panel');el('h3',c,title);return c}
function rows(parent,items,kind){if(!items.length){el('p',parent,'Sem registros no período.','op68Muted');return}for(const a of items){const line=el('article',parent,undefined,'op68Row'),text=el('div',line);el('strong',text,a.name);el('small',text,kind==='criteria'?a.scope+' · '+a.gaps+' falhas em '+a.days+' dias':a.count+' avaliações · '+a.gaps+' não conformidades','op68Muted');const metric=el('div',line,undefined,'op68Metric');el('b',metric,fmtPct(a.score));const track=el('div',metric,undefined,'op68Track'),fill=el('span',track);fill.style.width=(a.score??0)+'%';if(a.score!=null&&a.score<80)fill.className='low'}}
function render(s){
 content.replaceChildren();mainHead.sub.textContent=cloudStoreName+' · '+fmt(s.window.start)+' a '+fmt(s.window.end);
 next.disabled=s.window.start>=operationalWeek641(today4());
 const k=el('div',content,undefined,'op68Grid');kpi(k,'Aderência',fmtPct(s.score),fmtDelta(s.delta),s.delta>0?'good':s.delta<0?'warn':'');kpi(k,'Cobertura',fmtPct(s.coverage.percent),s.coverage.unknownDays?'Escala incompleta':s.coverage.done+' de '+s.coverage.expected+' previstas');kpi(k,'Avaliações',String(s.count),'Registradas no período');kpi(k,'Em evolução',String(s.improved),s.compared+' comparáveis por matrícula');
 const summary=panel(content,'Resumo da semana');
 const messages=[];if(!s.window.elapsed)messages.push('A próxima semana ainda não começou.');else{messages.push(s.window.elapsed+' dia(s) operacionais na janela. Comparação com os mesmos dias da semana anterior.');if(s.coverage.unknownDays)messages.push('Cobertura indisponível: '+s.coverage.unknownDays+' dias sem equipe salva.');else messages.push(s.coverage.pending+' conferências previstas ainda pendentes.');if(s.unlinked)messages.push(s.unlinked+' avaliações sem vínculo confirmado ou com conflito de matrícula.');if(s.conflicts)messages.push(s.conflicts+' registros com matrícula divergente; não foram transferidos.');}
 for(const m of messages)el('p',summary,m);
 const columns=el('div',content,undefined,'op68Columns');
 const rec=panel(columns,'Critérios com oportunidades');rows(rec,s.recurrence,'criteria');
 const turn=panel(columns,'Aderência por turno');rows(turn,s.turns,'turn');
 const categories=panel(columns,'Categorias com atenção');rows(categories,s.categories,'category');
 const evo=panel(columns,'Evolução por matrícula');if(!s.evolution.length)el('p',evo,'Sem avaliações vinculadas neste período.','op68Muted');
 for(const p of s.evolution){const line=el('div',evo,undefined,'op68Row'),t=el('div',line);el('strong',t,p.name);el('small',t,'Matrícula '+p.login+' · '+p.count+' avaliações','op68Muted');const value=el('div',line,undefined,'op68Metric');el('b',value,fmtPct(p.score));el('small',value,fmtDelta(p.delta),'op68Muted '+(p.delta>0?'goodText':p.delta<0?'warnText':''))}
}
function renderNotices(){
 noticeList.replaceChildren();const items=notifications.filter(n=>filter.value==='all'||(filter.value==='read'?n.read:!n.read));
 const local=queuedAudit()?'Avaliação pendente neste aparelho.':cloudBlocked?'Sincronização interrompida. Preserve a recuperação.':'';
 noticeLocal.textContent=local||notifications.filter(n=>!n.read).length+' não lidas';
 if(!items.length)el('p',noticeList,'Nenhuma notificação nesta visualização.','op68Muted');
 for(const n of items){const c=el('article',noticeList,undefined,'card op68Notice'),head=el('div',c,undefined,'op68Head'),t=el('div',head);el('h3',t,n.title);el('p',t,n.text);el('span',head,n.read?'Lida':'Nova','op68Pill '+(n.read?'':'new'));const a=el('div',c,undefined,'op68Actions');
 button(a,'Ver',()=>go(n.target));if(!n.read){const b=button(a,'Marcar como lida',async()=>{b.disabled=true;try{const r=await api('opsRead68',{kind:n.kind,id:n.id});if(!r.ok)throw Error('Não confirmado');n.read=true;updateBadge();renderNotices()}catch(e){toast(e.message);b.disabled=false}})}}
}
function updateBadge(){const n=notifications.filter(x=>!x.read).length;noticeBadge.textContent=String(n);noticeBadge.hidden=n===0}
async function load(force=false){if(!managerAllowed()||(!force&&(loadingNow||Date.now()-lastLoad<60000)))return;const token=++sequence;loadingNow=true;status.textContent='Consultando indicadores…';noticeLocal.textContent='Consultando notificações…';refreshNotice.disabled=true;try{const r=await api('opsSummary68',{date:date.value||today4()});if(token!==sequence)return;notifications=r.notifications;render(r.summary);renderNotices();updateBadge();lastLoad=Date.now();status.textContent='Dados confirmados no servidor · revisão '+r.revision;if(r.revision!==cloudRevision&&!cloudPending&&!auditSending&&!queuedAudit())status.textContent+=' · painel local pode estar desatualizado; recarregue antes de editar.'}catch(e){if(token===sequence){status.textContent=e.message;noticeLocal.textContent=e.message;content.replaceChildren();noticeList.replaceChildren()}}finally{if(token===sequence){loadingNow=false;refreshNotice.disabled=false}}}
async function loadLog(page){if(!masterAllowed())return;const token=++logSeq;logStatus.textContent='Consultando alterações…';try{const r=await api('opsLog68',{type:logFilter.value,page});if(token!==logSeq)return;logList.replaceChildren();logPager.replaceChildren();logStatus.textContent=r.count+' ações registradas nesta loja';for(const event of r.items){const item=el('article',logList,undefined,'card op68Row'),info=el('div',item);el('strong',info,labels[event.type]||'Alteração registrada');el('small',info,(event.actorRole==='super'?'Master':'Gestor')+' · '+event.actorLogin+' · '+dateTime(event.at),'op68Muted');if(event.target)el('small',info,'Matrícula: '+event.target,'op68Muted');if(event.count)el('span',item,event.count+' registros','op68Pill')}if(!r.count)el('p',logList,'Sem alterações registradas desde a atualização.','op68Muted');let max=Math.max(1,Math.ceil(r.count/r.pageSize));if(page>max){loadLog(max);return}if(max>1){button(logPager,'← Anterior',()=>loadLog(page-1)).disabled=page<=1;el('span',logPager,'Página '+page+' de '+max);button(logPager,'Próxima →',()=>loadLog(page+1)).disabled=page>=max}}catch(e){if(token===logSeq){logStatus.textContent=e.message;logList.replaceChildren();logPager.replaceChildren()}}}
const oldGo=go;go=function(id){if((id==='ops68'||id==='notices68')&&!managerAllowed()||id==='log68'&&!masterAllowed())return toast('Acesso restrito à gestão autorizada.');oldGo(id);activeView=id;if(id==='ops68'||id==='notices68'){document.getElementById('title').textContent=id==='ops68'?'Inteligência operacional':'Notificações';load(true)}if(id==='log68'){document.getElementById('title').textContent='Histórico administrativo';loadLog(1)}};
// Existing retry flow remains the fallback when another device changed the revision or a previous submission was already committed.
retryAudit=async function(){if(auditSending||!cloudReady||cloudBlocked)return false;const a=queuedAudit();if(!a)return true;const store=cloudStoreId;auditSending=true;try{await pendingWrite5;if(cloudBlocked)return false;const revision=cloudRevision;const r=await cloudRequestRaw('POST',{action:'saveAudit',store,audit:a});if(!r.confirmed||r.id!==a.id||r.store!==store||store!==cloudStoreId)throw Error('Sem confirmação do banco');if(mergeable(r,revision,a.id,store,db.audits)){db.audits.push({...r.audit,photos:a.photos||[]});cloudRevision=r.revision;if(db.drafts5)delete db.drafts5[[a.date,a.ownerId,a.scope].join('|')]}else{const fresh=await cloudRequest('GET');if(fresh.store!==store||!fresh.state.audits.some(x=>x.id===a.id))throw Error('Registro ainda não confirmado na consulta');cloudRevision=fresh.revision;db=fresh.state}localStorage.removeItem(auditKey());localStorage.removeItem('confere5s.draft.'+store+'.'+[a.date,a.ownerId,a.scope].join('|'));cloudStatus(cloudStoreName+' · Salvo no MongoDB · revisão '+cloudRevision);lastLoad=0;return true}catch(e){cloudStatus('Avaliação pendente: '+e.message);return false}finally{auditSending=false;document.getElementById('retryAuditBtn').hidden=!queuedAudit()}};
let attempts=0;function initial(){if(managerAllowed()){load();return}if(++attempts<60&&!document.body.classList.contains('seller44'))setTimeout(initial,500)}initial();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&managerAllowed())load()});
})();
