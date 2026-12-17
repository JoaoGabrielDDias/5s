const test=require('node:test'),assert=require('node:assert/strict');
const {queryFilters,statusQuery,cleanText,categories}=require('../lib/feedback67');
const {keyOf,plan,apply,renameAccount}=require('../lib/rename67');
const {effectiveLinks}=require('../lib/identity');
const {own}=require('../lib/portal');
const make=()=>({'2026-12':{people:[{id:'p1',name:'PESSOA ALFA'},{id:'p2',name:'PESSOA BETA'}]},'2027-01':{people:[{id:'p1',name:'PESSOA GAMA'},{id:'p2',name:'PESSOA ALFA'}]}});
const links=[{key:JSON.stringify(['2026-12','p1','PESSOA ALFA']),user:'id1'},{key:JSON.stringify(['2027-01','p2','PESSOA ALFA']),user:'id1'},{key:JSON.stringify(['2027-01','p1','PESSOA GAMA']),user:'id2'}];
test('rename follows confirmed matrícula across months, not reused slot',()=>{
 const state=make(),changes=plan(state,links,'id1','PESSOA ALFA REVISADA');assert.equal(changes.length,2);apply(state,changes);
 assert.equal(state['2026-12'].people[0].name,'PESSOA ALFA REVISADA');assert.equal(state['2027-01'].people[1].name,'PESSOA ALFA REVISADA');assert.equal(state['2027-01'].people[0].name,'PESSOA GAMA');assert.equal(state['2026-12'].people[1].name,'PESSOA BETA');assert.equal(links.length,3);
});
test('existing historical alias for different matrícula blocks rename',()=>{
 assert.throws(()=>plan(make(),[...links,{key:JSON.stringify(['2026-12','p1','PESSOA DELTA']),user:'id2'}],'id1','PESSOA DELTA'),/outra matrícula/);
});
test('unconfirmed changed slot cannot inherit somebody else’s historical record',()=>{
 const state={assignments:{'2026-12':{people:[{id:'p1',name:'PESSOA GAMA'}]}}};const a={date:'2026-12-15',ownerId:'p1',ownerName:'PESSOA GAMA'};assert.deepEqual(own([a],effectiveLinks([a],links,state),'id1'),[]);
});
test('account rename writes aliases and account inside given session; preserves source records',async()=>{
 let updates=[],state=make();
 const users={findOne:async()=>({_id:'id1',name:'PESSOA ALFA'}),find:()=>({toArray:async()=>[{_id:'id1',name:'PESSOA ALFA'},{_id:'id2',name:'PESSOA GAMA'}]}),updateOne:async(q,u,o)=>updates.push({q,u,o})};
 const dbLinks={find:()=>({toArray:async()=>links}),updateOne:async(q,u,o)=>updates.push({q,u,o})};
 const tx={},st={_id:'loja-teste-a'};
 assert.equal(await renameAccount({users,links:dbLinks,st,id:'id1',name:' Pessoa Alfa Revisada ',assignments:state,tx}),2);
 assert.equal(updates.length,3);assert.ok(updates.every(x=>x.o.session===tx));assert.equal(updates.at(-1).u.$set.name,'PESSOA ALFA REVISADA');
 await assert.rejects(renameAccount({users,links:dbLinks,st,id:'id1',name:'PESSOA GAMA',assignments:state,tx}),/outra matrícula/);
});
test('feedback filters validate input and Brasília month boundaries',()=>{
 const q=queryFilters({month:'2026-12',category:'general',status:'unread',page:2});assert.equal(q.match.createdAt.$gte.toISOString(),'2026-12-01T03:00:00.000Z');assert.equal(q.match.createdAt.$lt.toISOString(),'2027-01-01T03:00:00.000Z');assert.equal(q.page,2);assert.deepEqual(statusQuery(q.status),{readAt:null});assert.ok(q.match.$or);
 for(const b of [{month:'2026-13'},{status:'wrong'},{category:{$ne:null}},{author:{$ne:null}},{page:0}])assert.throws(()=>queryFilters(b));
 assert.deepEqual(statusQuery('read'),{readAt:{$ne:null}});assert.deepEqual(statusQuery('answered'),{'response.text':{$exists:true}});
});
test('feedback validation strips whitespace and limits responses',()=>{
 assert.equal(cleanText('  ótimo  '),'ótimo');assert.equal(cleanText('  '),null);assert.equal(cleanText('a'.repeat(1001),1000),null);assert.ok(categories.includes('recognition'));
});
test('feedback center rejects seller and cross-store manager, before accessing feedback records',async()=>{
 const handle=require('../lib/portal-api');
 let accessed=false;
 const res={status(n){this.code=n;return this},json(v){this.body=v;return v}},base={req:{method:'POST'},res,b:{action:'portalFeedbackCenter67',store:'loja-teste-a'},session:{store:'loja-teste-a'},stores:{findOne:async()=>({_id:'loja-teste-a',db:'test'})},connect:async()=>({collection:()=>{accessed=true;return {}}}),code:x=>String(x||''),fail:(r,n,e)=>r.status(n).json({error:e})};
 await handle({...base,user:{role:'admin',store:'loja-teste-b'},b:{...base.b,store:'loja-teste-b'}});assert.equal(res.code,403);assert.equal(accessed,false);
 await handle({...base,user:{role:'seller',store:'loja-teste-a',_id:'seller1'}});assert.equal(res.code,403);
});
test('read confirmation is owned by the current seller and preserves first read time',async()=>{
 const handle=require('../lib/portal-api');const first=new Date('2026-12-01T12:00:00Z');let updateFilter,findFilter;
 const collection={updateOne:async(q)=>{updateFilter=q},findOne:async(q)=>{findFilter=q;return {readAt:first}}},res={status(n){this.code=n;return this},json(v){this.body=v;return v}};
 await handle({req:{method:'POST'},res,b:{action:'portalRead',id:'f1'},user:{role:'seller',store:'loja-teste-a',_id:'seller1'},session:{},stores:{findOne:async()=>({_id:'loja-teste-a',db:'test'})},connect:async()=>({collection:()=>collection}),code:x=>String(x||''),fail:(r,n,e)=>r.status(n).json({error:e})});
 assert.deepEqual(updateFilter,{_id:'f1',user:'seller1',readAt:null});assert.deepEqual(findFilter,{_id:'f1',user:'seller1'});assert.equal(res.body.readAt,first);
});
