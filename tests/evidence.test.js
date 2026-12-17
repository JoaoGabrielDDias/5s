const test=require('node:test'),assert=require('node:assert/strict');
const {scopeStore,filters,pipeline,photoBytes,handle}=require('../lib/evidence');
const admin={role:'admin',store:'0254'},session={store:'0254'},superUser={role:'super'};
test('only master selected store and manager own store may access',()=>{
  assert.equal(scopeStore(admin,{store:'999'},'0254'),'0254');
  assert.equal(scopeStore(admin,session,'999'),null);
  assert.equal(scopeStore(superUser,session,'0254'),'0254');
  assert.equal(scopeStore(superUser,session,'999'),null);
  assert.equal(scopeStore({role:'seller',store:'0254'},session,'0254'),null);
  assert.equal(scopeStore(superUser,{},'0254'),null);
});
test('filters reject injected objects and invalid dates/pagination',()=>{
  for(const b of [{ownerName:{$ne:''}},{from:'2026-02-30'},{from:'2026-12-20',to:'2026-12-01'},{page:0},{page:1.5},{score:'oops'},{scope:'oops'}])assert.throws(()=>filters(b));
  assert.deepEqual(filters({from:'2026-12-01',to:'2026-12-31',ownerName:'TAINÁ',score:'mid',page:2}),{match:{ownerName:'TAINÁ',date:{$gte:'2026-12-01',$lte:'2026-12-31'},score:{$gte:80,$lt:95}},page:2});
});
test('gallery paginates photographs, stable order, no binary payload in metadata',()=>{
 const p=pipeline(filters({page:2}));
 assert.equal(p[2].$unwind.includeArrayIndex,'photoIndex');
 assert.equal(p[4].$project.photos,undefined);
 assert.deepEqual(p.at(-1).$facet.items,[{$skip:12},{$limit:12}]);
 assert.equal(p.at(-2).$sort.photoIndex,1);
});
test('only supported base64 images are served',()=>{
 assert.equal(photoBytes('data:image/svg+xml;base64,AAAA'),null);
 assert.equal(photoBytes('https://external.test/img'),null);
 assert.equal(photoBytes('data:image/jpeg;base64,?'),null);
 assert.deepEqual(photoBytes('data:image/png;base64,YWJj'),{mime:'image/png',bytes:Buffer.from('abc')});
});
function fixture({role='admin',method='POST',body={},query={},active=true,photo='data:image/jpeg;base64,YWJj'}={}){
 const calls=[],result={},req={method,query},res={json(v){result.body=v;return v},status(n){result.status=n;return this},setHeader(k,v){(result.headers||={})[k]=v},send(v){result.body=v;return v}};
 const stores={async findOne(q){calls.push(['store',q]);return active?{db:'test'}:null}},connect=async db=>{calls.push(['connect',db]);return {collection(n){calls.push(['collection',n]);return {aggregate(p){calls.push(['aggregate',p]);return {toArray:async()=>[{items:[{id:'a',photoIndex:0}],count:[{total:1}]}]}},async findOne(q,o){calls.push(['photo',q,o]);return photo?{photos:[photo]}:null}}}}};
 return {args:{req,res,b:body,user:{role,store:'0254'},session,stores,connect,fail:(r,n,e)=>r.status(n).json({error:e})},calls,result};
}
test('seller and wrong-store requests rejected before database access',async()=>{
 for(const f of [fixture({role:'seller',body:{action:'evidenceList66',store:'0254'}}),fixture({body:{action:'evidenceList66',store:'999'}}),fixture({role:'super',method:'GET',query:{acao:'evidencePhoto66',store:'999',id:'a',index:'0'}})]){await handle(f.args);assert.equal(f.result.status,403);assert.deepEqual(f.calls,[])}
});
test('metadata handler uses only authorized active store; no writes',async()=>{
 const f=fixture({body:{action:'evidenceList66',store:'0254'}});await handle(f.args);
 assert.deepEqual(f.calls[0],['store',{_id:'0254',active:true}]);assert.equal(f.result.body.total,1);assert.equal(f.result.body.pageSize,12);
 const inactive=fixture({active:false,body:{action:'evidenceList66',store:'0254'}});await handle(inactive.args);assert.equal(inactive.result.status,403);assert.equal(inactive.calls.length,1);
});
test('photo endpoint returns only selected photo with safe response type',async()=>{
 const f=fixture({method:'GET',query:{acao:'evidencePhoto66',store:'0254',id:'a',index:'1'}});await handle(f.args);
 assert.equal(f.result.status,200);assert.equal(f.result.headers['Content-Type'],'image/jpeg');assert.equal(f.result.headers['X-Content-Type-Options'],'nosniff');assert.equal(f.result.body.toString(),'abc');
 assert.deepEqual(f.calls.at(-1)[2].projection.photos,{$slice:[1,1]});
 const missing=fixture({method:'GET',photo:null,query:{acao:'evidencePhoto66',store:'0254',id:'a',index:'1'}});await handle(missing.args);assert.equal(missing.result.status,404);
});
