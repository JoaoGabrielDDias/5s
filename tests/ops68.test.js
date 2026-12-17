const test=require('node:test'),assert=require('node:assert/strict');
const {windowFor,coverage,summary,recurrence,notifications,stateEvents,record,handle}=require('../lib/ops68');
const {own,key}=require('../lib/portal');
const {mergeable}=require('../public/ops68');
const state={assignments:{'2026-12':{people:[{id:'slot-a',name:'PESSOA ALFA',active:true},{id:'slot-b',name:'PESSOA BETA',active:true}],sockOwner:'slot-b'}},off5:{'2026-12-15':true},abs4:{'2026-12-16|slot-b|meias':'Ausência'}};
const row=(id,date,scores,slot='slot-a',scope='calcados')=>({id,date,ownerId:slot,ownerName:slot==='slot-a'?'PESSOA ALFA':'PESSOA BETA',scope,category:'SETOR TESTE',period:'MANHÃ',criteria:[{name:'CRITÉRIO A'},{name:'CRITÉRIO B'}],scores});
const rows=[row('audit-a','2026-12-14',[10,0]),row('audit-b','2026-12-16',[0,10]),row('audit-c','2026-12-17',[10,10]),row('audit-d','2026-12-07',[0,0]),row('audit-e','2026-12-13',[0,0]),row('audit-f','2026-12-15',[0,0])];
const people=[{_id:'account-a',login:'test-a',name:'PESSOA ALFA'}],links=[{key:key(rows[0]),user:'account-a'}];
test('week is Monday through Saturday and compares elapsed days, Sunday starts upcoming week',()=>{
 const w=windowFor('2026-12-17','2026-12-17');assert.equal(w.start,'2026-12-14');assert.equal(w.elapsed,4);assert.equal(w.previousThrough,'2026-12-10');
 assert.equal(windowFor('2026-12-20','2026-12-20').elapsed,0);assert.throws(()=>windowFor('2026-12-31','2026-12-17'));assert.throws(()=>windowFor('2026-02-30','2026-12-17'));
});
test('coverage excludes off days, absent staff and marks missing assignment as unknown',()=>{
 const c=coverage(state,rows.filter(r=>r.date!=='2026-12-15'),'2026-12-14',4);assert.deepEqual(c,{expected:5,done:3,pending:2,percent:60,unknownDays:0,official:false});
 assert.equal(coverage({},rows,'2026-12-14',4).percent,null);
 assert.equal(coverage({closed4:{'2026-12-14':{done:8,expected:10}}},rows,'2026-12-14',6).percent,80);
});
test('summary excludes non-operational dates and compares only explicit verified identities',()=>{
 const v=summary({rows,state,links,people,date:'2026-12-17',now:'2026-12-17'});assert.equal(v.count,3);assert.equal(v.score,66.7);assert.equal(v.previous,0);assert.equal(v.improved,1);assert.equal(v.compared,1);assert.equal(v.recurrence.length,2);assert.equal(v.evolution[0].login,'test-a');
 const conflicted=summary({rows:[{...rows[0],sellerId:'account-other'}],state,links,people,date:'2026-12-17',now:'2026-12-17'});assert.equal(conflicted.conflicts,1);assert.equal(conflicted.evolution.length,0);
});
test('recurrence counts distinct days, ignores N/A and does not merge separate scopes',()=>{
 const r=recurrence([row('a','2026-12-14',[0,null]),row('b','2026-12-14',[0,10]),row('c','2026-12-16',[0,10]),row('d','2026-12-16',[0,10],'slot-b','meias')]);assert.equal(r[0].gaps,3);assert.equal(r[0].days,2);assert.equal(r[0].audits,3);assert.equal(r.length,2);
});
test('notification read state belongs to snapshot fingerprint; changed counts reopen alert',()=>{
 const s=summary({rows,state,links,people,date:'2026-12-17',now:'2026-12-17'}),a=notifications(s,{unread:2,responses:0,latestUnread:'f1'},{},'2026-12-17').find(x=>x.kind==='feedback');
 assert.equal(a.read,false);assert.equal(notifications(s,{unread:2,latestUnread:'f1'},{feedback:a.id},'2026-12-17').find(x=>x.kind==='feedback').read,true);assert.equal(notifications(s,{unread:3,latestUnread:'f2'},{feedback:a.id},'2026-12-17').find(x=>x.kind==='feedback').read,false);
});
test('server stamped record cannot be reassigned through a different link',()=>{
 const stamped={...rows[0],sellerId:'account-a'};assert.deepEqual(own([stamped],[{key:key(stamped),user:'account-b'}],'account-b'),[]);assert.deepEqual(own([stamped],links,'account-a'),[stamped]);
});
test('administrative history ignores client draft-only changes and stores only allowlisted metadata',async()=>{
 const old={assignments:{},audits:[]},next={assignments:{},audits:[],drafts5:{a:1}};assert.deepEqual(stateEvents(old,next,[],undefined,false),[]);
 const events=stateEvents(old,{...next,assignments:{a:{}}},[{replaceOne:{filter:{_id:'audit-a'}}}],undefined,true);assert.deepEqual(events.map(x=>x.type),['name_corrected','audit_restored']);
 let docs;await record({collection:()=>({insertMany:async(v)=>{docs=v}})},{role:'admin',login:'manager-test',password:'not-stored'},[{type:'profile_updated',target:'test-a',password:'not-stored',name:'PESSOA ALFA'}]);assert.equal(docs[0].target,'test-a');assert.equal(docs[0].password,undefined);assert.equal(docs[0].name,undefined);
});
test('master log access and store isolation are enforced before connecting',async()=>{
 const res={status(n){this.code=n;return this},json(x){this.body=x;return x}},base={req:{method:'POST'},res,b:{action:'opsLog68',store:'test-store'},session:{store:'test-store'},stores:{findOne:async()=>{throw Error('must not query')}},users:{},connect:async()=>{throw Error('must not connect')},fail:(r,n,e)=>r.status(n).json({error:e})};
 await handle({...base,user:{role:'admin',store:'test-store'}});assert.equal(res.code,403);
 await handle({...base,user:{role:'seller',store:'test-store'},b:{...base.b,action:'opsSummary68'}});assert.equal(res.code,403);
 await handle({...base,user:{role:'super'},b:{...base.b,store:'other-store'}});assert.equal(res.code,403);
});
test('fast sync merge is permitted only for a newly committed next revision in same store',()=>{
 const response={confirmed:true,inserted:true,store:'test-store',id:'audit-a',audit:{id:'audit-a'},previousRevision:6,revision:7};assert.equal(mergeable(response,6,'audit-a','test-store',[]),true);assert.equal(mergeable(response,5,'audit-a','test-store',[]),false);assert.equal(mergeable({...response,inserted:false},6,'audit-a','test-store',[]),false);assert.equal(mergeable(response,6,'audit-a','other-store',[]),false);assert.equal(mergeable(response,6,'audit-a','test-store',[{id:'audit-a'}]),false);
});
test('management extension mounts and renders a simulated server result without real records',async()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 class Node {constructor(){this.children=[];this.dataset={};this.style={};this.hidden=false;this.value='';this.classList={contains:()=>false};this.textContent=''}append(...children){this.children.push(...children)}replaceChildren(...children){this.children=children}setAttribute(){}closest(){return group}}
 const master=new Node(),evidence=new Node(),adminGroup=new Node(),main=new Node(),group=new Node(),title=new Node(),version=new Node(),reports=new Node();
 const ids={evidenceNav66:evidence,cloudAdmin:master,adminGroup65:adminGroup,title};
 const document={createElement:()=>new Node(),getElementById:id=>ids[id],querySelector:q=>({'[data-view="reports"]':reports,'main.main':main,'#about .betaTag':version}[q]),body:new Node(),addEventListener(){}};
 let calls=0;const result=summary({rows,state,links,people,date:'2026-12-17',now:'2026-12-17'});
 const ctx={document,MutationObserver:class{observe(){}},cloudReady:true,demoMode5:false,cloudStoreId:'test-store',cloudStoreName:'TESTE',cloudRevision:1,cloudPending:0,auditSending:false,cloudBlocked:false,queuedAudit:()=>null,today4:()=> '2026-12-17',fmt:d=>d,operationalWeek641:d=>windowFor(d,'2026-12-17').start,shiftDate:(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10),go:()=>{},retryAudit:()=>{},toast:()=>{},setTimeout:()=>{},cloudRequestRaw:async()=>{calls++;return {summary:result,notifications:[],revision:1}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../public/ops68'),'utf8'),ctx);
 await new Promise(r=>setImmediate(r));
 assert.equal(main.children.length,3);assert.equal(version.textContent,'VERSÃO 6.8 BETA');assert.ok(calls>=1);
 assert.equal(main.children[0].children[3].children.length,3);
 ctx.go('ops68');await new Promise(r=>setImmediate(r));assert.equal(title.textContent,'Inteligência operacional');
});
