'use strict';
const {createHash}=require('node:crypto');
const {key,mean,norm}=require('./portal');
const {effectiveLinks}=require('./identity');
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const shift=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dow=d=>new Date(d+'T12:00:00Z').getUTCDay();
const validDate=d=>typeof d==='string'&&DAY.test(d)&&Number.isFinite(Date.parse(d))&&shift(d,0)===d;
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const monday=d=>shift(d,dow(d)===0?1:1-dow(d));
const percent=(n,d)=>d?Math.round(1000*n/d)/10:null;
const delta=(a,b)=>a==null||b==null?null:Math.round(10*(a-b))/10;
const slotKey=(d,id,scope)=>JSON.stringify([d,id,scope]);
function windowFor(date,now){
 if(!validDate(date)||!validDate(now)||monday(date)>monday(now))throw Error('Semana inválida');
 const start=monday(date),end=shift(start,5),elapsed=Math.max(0,Math.min(6,Math.round((Date.parse(now)-Date.parse(start))/86400000)+1));
 return {start,end,elapsed,through:elapsed?shift(start,elapsed-1):null,previousStart:shift(start,-7),previousThrough:elapsed?shift(start,elapsed-8):null};
}
function coverage(state,rows,start,days){
 const slots=new Set(),unknown=new Set(),recorded=new Set(rows.map(a=>slotKey(a.date,a.ownerId,a.scope)));
 for(let i=0;i<days;i++){const d=shift(start,i);if(state.off5?.[d])continue;const assignment=state.assignments?.[d.slice(0,7)];if(!Array.isArray(assignment?.people)){unknown.add(d);continue}
 for(const p of assignment.people){if(p.active===false)continue;const scope=p.id===assignment.sockOwner?'meias':'calcados';if(state.abs4?.[d+'|'+p.id+'|'+scope])continue;slots.add(slotKey(d,p.id,scope))}}
 let done=0;for(const k of slots)if(recorded.has(k))done++;
 const official=days===6?state.closed4?.[start]:null;
 if(official&&Number.isInteger(official.expected)&&Number.isInteger(official.done)&&official.done<=official.expected)return {expected:official.expected,done:official.done,pending:official.expected-official.done,percent:percent(official.done,official.expected),unknownDays:0,official:true};
 return {expected:slots.size,done,pending:slots.size-done,percent:unknown.size?null:percent(done,slots.size),unknownDays:unknown.size,official:false};
}
function groups(rows,field){const map=new Map();for(const a of rows){const name=String(a[field]||'Não informado');if(!map.has(name))map.set(name,[]);map.get(name).push(a)}return [...map.entries()].map(([name,r])=>({name,score:mean(r),count:r.length,gaps:r.reduce((n,a)=>n+(a.scores||[]).filter(v=>v===0).length,0)})).sort((a,b)=>(a.score??101)-(b.score??101)||b.gaps-a.gaps||a.name.localeCompare(b.name)).slice(0,20)}
function recurrence(rows){const map=new Map();for(const a of rows){for(const [i,v] of (a.scores||[]).entries()){if(v!==0&&v!==10)continue;const name=String(a.criteria?.[i]?.name||'Critério '+(i+1)),scope=a.scope||'Não informado',k=JSON.stringify([scope,norm(name)]);const r=map.get(k)||{name,scope,checked:0,gaps:0,days:new Set(),audits:new Set()};r.checked++;if(v===0){r.gaps++;r.days.add(a.date);r.audits.add(a.id)}map.set(k,r)}}return [...map.values()].filter(r=>r.gaps).map(r=>({name:r.name,scope:r.scope,checked:r.checked,gaps:r.gaps,days:r.days.size,audits:r.audits.size,score:percent(r.checked-r.gaps,r.checked)})).sort((a,b)=>b.days-a.days||b.gaps-a.gaps||a.score-b.score).slice(0,15)}
function summary({rows,state,links,people,date,now}){
 const w=windowFor(date,now);
 const pick=(from,to)=>to?rows.filter(a=>validDate(a.date)&&dow(a.date)!==0&&a.date>=from&&a.date<=to&&!state.off5?.[a.date]&&!state.abs4?.[a.date+'|'+a.ownerId+'|'+a.scope]):[];
 const current=pick(w.start,w.through),previous=pick(w.previousStart,w.previousThrough);
 const effective=effectiveLinks([...current,...previous],links,state),byKey=new Map(effective.map(l=>[l.key,l.user])),accounts=new Map(people.map(p=>[p._id,p]));
 const byPerson=new Map();let unlinked=0,conflicts=0;
 for(const [period,items] of [['current',current],['previous',previous]])for(const a of items){
  const linked=byKey.get(key(a)),account=accounts.get(linked);
  // Historical records are grouped only by a confirmed link, and a conflicting stamp is never reassigned silently.
  if(!account||a.sellerId&&a.sellerId!==linked){if(period==='current'){unlinked++;if(a.sellerId&&linked&&a.sellerId!==linked)conflicts++}continue}
  const r=byPerson.get(linked)||{name:account.name,login:account.login,current:[],previous:[]};r[period].push(a);byPerson.set(linked,r);
 }
 const evolution=[...byPerson.values()].map(p=>({name:p.name,login:p.login,score:mean(p.current),previous:mean(p.previous),count:p.current.length,delta:delta(mean(p.current),mean(p.previous))})).filter(p=>p.count).sort((a,b)=>(b.delta??-101)-(a.delta??-101));
 const cov=coverage(state,current,w.start,w.elapsed),daily=coverage(state,current.filter(a=>a.date===now),now,dow(now)===0?0:1);
 return {window:w,score:mean(current),previous:mean(previous),delta:delta(mean(current),mean(previous)),count:current.length,coverage:cov,daily,improved:evolution.filter(p=>p.delta>0).length,compared:evolution.filter(p=>p.delta!==null).length,unlinked,conflicts,recurrence:recurrence(current),turns:groups(current,'period'),categories:groups(current,'category'),evolution:evolution.slice(0,100)};
}
const types=['pending','feedback','responses','identity','recurrence','coverage'];
function fingerprint(kind,...parts){return createHash('sha256').update(JSON.stringify([kind,...parts])).digest('hex').slice(0,24)}
function notifications(s,fb,seen,now){
 const result=[];const add=(kind,title,text,target,...parts)=>{const id=fingerprint(kind,...parts);result.push({kind,id,title,text,target,read:seen?.[kind]===id})};
 if(s.daily.pending)add('pending','Conferências pendentes',s.daily.pending+' previstas ainda não registradas hoje.','daily',now,s.daily.pending);
 if(fb.unread)add('feedback','Feedbacks sem leitura',fb.unread+' feedbacks aguardam confirmação nesta loja.','feedback67',fb.unread,fb.latestUnread);
 if(fb.responses)add('responses','Respostas recentes',fb.responses+' respostas nos últimos 7 dias.','feedback67',fb.responses,fb.latestResponse);
 if(s.unlinked)add('identity','Vínculos a revisar',s.unlinked+' registros da semana sem vínculo confirmado ou com conflito.','team',s.window.start,s.unlinked,s.conflicts);
 const repeated=s.recurrence.filter(r=>r.days>=2);if(repeated.length)add('recurrence','Não conformidades recorrentes',repeated.length+' critérios com falhas em dias diferentes.','ops68',s.window.start,repeated.map(r=>[r.name,r.gaps,r.days]));
 if(s.coverage.unknownDays)add('coverage','Cobertura parcial',s.coverage.unknownDays+' dias sem equipe mensal salva.','team',s.window.start,s.coverage.unknownDays);
 return result;
}
const AUDIT_TYPES=['audit_created','audit_deleted','audit_updated','audit_restored','assignments_updated','name_corrected','week_changed','settings_changed','backup_restored','profile_updated','profile_created','link_added','link_removed','access_changed','feedback_sent','store_created','manager_created','manager_access','checklist_changed'];
function stateEvents(old,next,ops,action,rename){
 if(action==='masterImport')return [{type:'backup_restored'}];
 const result=[];const add=(type,count)=>result.push({type,count});
 if(JSON.stringify(old.assignments||{})!==JSON.stringify(next.assignments||{}))add(rename?'name_corrected':'assignments_updated');
 if(JSON.stringify(old.closed4||{})!==JSON.stringify(next.closed4||{}))add('week_changed');
 if(['config4','off5','abs4'].some(k=>JSON.stringify(old[k]||{})!==JSON.stringify(next[k]||{})))add('settings_changed');
 const existing=new Set((old.audits||[]).map(a=>a.id));const deleted=ops.filter(x=>x.deleteOne).length,inserted=ops.filter(x=>x.replaceOne&&!existing.has(x.replaceOne.filter._id)).length,updated=ops.filter(x=>x.replaceOne).length-inserted;
 if(deleted)add('audit_deleted',deleted);if(inserted)add('audit_restored',inserted);if(updated)add('audit_updated',updated);return result;
}
async function record(db,user,events,session){
 const docs=events.filter(e=>AUDIT_TYPES.includes(e.type)).map(e=>({type:e.type,at:new Date(),actorRole:user.role,actorLogin:String(user.login||'').slice(0,40),...(Number.isSafeInteger(e.count)&&e.count>0?{count:e.count}:{}),...(typeof e.target==='string'&&/^[a-zA-Z0-9_-]{1,40}$/.test(e.target)?{target:e.target}:{})}));
 if(docs.length)await db.collection('ops_audit68').insertMany(docs,session?{session}:{});
}
async function withLog(db,user,events,fn){const tx=db.client.startSession();try{let result;await tx.withTransaction(async()=>{result=await fn(tx);await record(db,user,typeof events==='function'?events(result):events,tx)},{writeConcern:{w:'majority'}});return result}finally{await tx.endSession()}}
async function handle({req,res,b,user,session,stores,users,connect,fail}){
 if(req.method!=='POST')return fail(res,405,'Operação inválida');
 if(!['super','admin'].includes(user.role))return fail(res,403,'Sem permissão');
 if(b.action==='opsLog68'&&user.role!=='super')return fail(res,403,'Sem permissão');
 const store=user.role==='super'?session?.store:user.store;if(!store||b.store!==store)return fail(res,403,'Loja divergente');
 const st=await stores.findOne({_id:store,active:true});if(!st)return fail(res,403,'Loja indisponível');
 const db=await connect(st.db);
 if(b.action==='opsRead68'){if(!types.includes(b.kind)||typeof b.id!=='string'||!/^([a-f0-9]{24})$/.test(b.id))return fail(res,400,'Notificação inválida');await db.collection('ops_seen68').updateOne({_id:user._id},{$set:{['seen.'+b.kind]:b.id}},{upsert:true});return res.json({ok:true})}
 if(b.action==='opsLog68'){const page=b.page??1;if(!Number.isSafeInteger(page)||page<1||page>10000)return fail(res,400,'Página inválida');const q={};if(b.type){if(!AUDIT_TYPES.includes(b.type))return fail(res,400,'Tipo inválido');q.type=b.type}const c=db.collection('ops_audit68'),[count,items]=await Promise.all([c.countDocuments(q),c.find(q).sort({at:-1,_id:-1}).skip((page-1)*20).limit(20).toArray()]);return res.json({count,items,page,pageSize:20})}
 if(b.action!=='opsSummary68')return fail(res,405,'Operação inválida');
 const now=today(),date=b.date||now;let w;try{w=windowFor(date,now)}catch(e){return fail(res,400,e.message)}
 const currentMonday=monday(now);
 // Query only the chosen week and the current week, not the entire history or photos.
 const ranges=[{date:{$gte:w.previousStart,$lte:w.end}},{date:{$gte:shift(currentMonday,-7),$lte:shift(currentMonday,5)}}];
 const projection={_id:0,id:1,date:1,ownerId:1,ownerName:1,sellerId:1,scope:1,category:1,period:1,scores:1,'criteria.name':1};
 const metaProjection={'state.assignments':1,'state.off5':1,'state.abs4':1,revision:1};
 for(const week of new Set([w.start,w.previousStart,currentMonday,shift(currentMonday,-7)])){metaProjection['state.closed4.'+week+'.expected']=1;metaProjection['state.closed4.'+week+'.done']=1}
 const fb=db.collection('portal_feedback'),from=new Date(Date.now()-7*86400000);
 const [meta,rows,links,people,seen,unread,responses,latestUnread,latestResponse]=await Promise.all([
 db.collection('estado').findOne({_id:'main'},{projection:metaProjection}),
 db.collection('avaliacoes').find({$or:ranges},{projection}).toArray(),db.collection('portal_links').find({},{projection:{key:1,user:1}}).toArray(),
 users.find({store,role:'seller'},{projection:{name:1,login:1,active:1}}).toArray(),db.collection('ops_seen68').findOne({_id:user._id}),
 fb.countDocuments({readAt:null}),fb.countDocuments({'response.createdAt':{$gte:from}}),
 fb.findOne({readAt:null},{sort:{createdAt:-1},projection:{_id:1}}),fb.findOne({'response.createdAt':{$gte:from}},{sort:{'response.createdAt':-1},projection:{_id:1}})
 ]);
 const data={rows,state:meta?.state||{},links,people,now},s=summary({...data,date}),live=date===now?s:summary({...data,date:now});
 return res.json({summary:s,notifications:notifications(live,{unread,responses,latestUnread:latestUnread?._id,latestResponse:latestResponse?._id},seen?.seen,now),revision:meta?.revision??0});
}
module.exports={validDate,windowFor,coverage,summary,recurrence,notifications,stateEvents,record,withLog,handle,AUDIT_TYPES};
