const PAGE_SIZE=12;
const PHOTO=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/i;
function validPhoto(value){return typeof value==='string'&&PHOTO.test(value)}
function scopeStore(user,session,requested){
  if(!['super','admin'].includes(user?.role))return null;
  const store=user.role==='super'?session?.store:user.store;
  return typeof store==='string'&&store&&store===requested?store:null;
}
function filters(b){
  const match={};
  for(const field of ['ownerName','category','auditor','period','scope']){
    const value=b[field];
    if(value==null||value==='')continue;
    if(typeof value!=='string'||value.length>300)throw Error('Filtro inválido');
    match[field]=value;
  }
  if(match.scope&&!['calcados','meias'].includes(match.scope))throw Error('Estoque inválido');
  for(const field of ['from','to']){
    const value=b[field];
    if(value==null||value==='')continue;
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw Error('Data inválida');
    (match.date||={})[field==='from'?'$gte':'$lte']=value;
  }
  if(b.from&&b.to&&b.from>b.to)throw Error('Intervalo inválido');
  if(b.score==='good')match.score={$gte:95};
  else if(b.score==='mid')match.score={$gte:80,$lt:95};
  else if(b.score==='low')match.score={$gte:0,$lt:80};
  else if(b.score==='none')match.score=null;
  else if(b.score!=null&&b.score!=='')throw Error('Nota inválida');
  const page=b.page??1;
  if(!Number.isSafeInteger(page)||page<1||page>100000)throw Error('Página inválida');
  return {match,page};
}
function pipeline({match,page}){
  return [
    {$match:match},
    {$match:{photos:{$type:'array'}}},
    {$unwind:{path:'$photos',includeArrayIndex:'photoIndex'}},
    {$match:{photos:{$regex:PHOTO.source,$options:'i'}}},
    {$project:{_id:0,id:1,date:1,createdAt:1,ownerName:1,category:1,scope:1,auditor:1,period:1,score:1,photoIndex:1}},
    {$sort:{date:-1,createdAt:-1,id:1,photoIndex:1}},
    {$facet:{items:[{$skip:(page-1)*PAGE_SIZE},{$limit:PAGE_SIZE}],count:[{$count:'total'}]}}
  ];
}
function photoBytes(value){
  if(typeof value!=='string')return null;
  const m=PHOTO.exec(value);
  if(!m)return null;
  const bytes=Buffer.from(m[2],'base64');
  if(!bytes.length)return null;
  return {mime:'image/'+m[1].toLowerCase(),bytes};
}
async function handle({req,res,b,user,session,stores,connect,fail}){
  const action=req.method==='GET'?req.query?.acao:b.action;
  if(!['super','admin'].includes(user.role))return fail(res,403,'Sem permissão');
  const store=scopeStore(user,session,req.method==='GET'?req.query?.store:b.store);
  if(!store)return fail(res,403,'Loja divergente');
  if(!((action==='evidenceList66'&&req.method==='POST')||(action==='evidencePhoto66'&&req.method==='GET')))return fail(res,405,'Operação inválida');
  const st=await stores.findOne({_id:store,active:true});
  if(!st)return fail(res,403,'Loja indisponível');
  const audits=(await connect(st.db)).collection('avaliacoes');
  if(action==='evidenceList66'){
    let query;try{query=filters(b)}catch(e){return fail(res,400,e.message)}
    const [result]=await audits.aggregate(pipeline(query),{maxTimeMS:15000}).toArray();
    return res.json({items:result?.items||[],total:result?.count?.[0]?.total||0,page:query.page,pageSize:PAGE_SIZE});
  }
  const id=req.query?.id,index=req.query?.index;
  if(typeof id!=='string'||!(/^[a-zA-Z0-9_-]{1,100}$/).test(id)||typeof index!=='string'||!(/^(0|[1-9]\d{0,5})$/).test(index))return fail(res,400,'Evidência inválida');
  const row=await audits.findOne({_id:id,photos:{$type:'array'}},{projection:{_id:0,photos:{$slice:[Number(index),1]}}});
  const photo=photoBytes(row?.photos?.[0]);
  if(!photo)return fail(res,404,'Evidência não encontrada');
  res.setHeader('Content-Type',photo.mime);
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Disposition','inline; filename="evidencia.'+(photo.mime==='image/jpeg'?'jpg':photo.mime.split('/')[1])+'"');
  return res.status(200).send(photo.bytes);
}
module.exports={PAGE_SIZE,validPhoto,scopeStore,filters,pipeline,photoBytes,handle};
