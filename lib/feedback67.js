const {metrics,own}=require('./portal');
const {effectiveLinks}=require('./identity');
const categories=['general','recognition','guidance','development','alignment','followup'];
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
function queryFilters(b){
 const m={};const month=b.month||'';
 if(month){if(typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Mês inválido');const [y,n]=month.split('-').map(Number);m.createdAt={$gte:new Date(Date.UTC(y,n-1,1,3)), $lt:new Date(Date.UTC(y,n,1,3))}}
 if(b.category){if(!categories.includes(b.category))throw Error('Categoria inválida');if(b.category==='general')m.$or=[{category:'general'},{category:{$exists:false}}];else m.category=b.category}
 if(b.author){if(typeof b.author!=='string'||b.author.length>150)throw Error('Gestor inválido');m.author=b.author}
 if(b.status&&!['read','unread','answered'].includes(b.status))throw Error('Status inválido');
 const page=b.page??1;if(!Number.isSafeInteger(page)||page<1||page>100000)throw Error('Página inválida');
 return {match:m,page,status:b.status||''};
}
function statusQuery(status){return status==='read'?{readAt:{$ne:null}}:status==='unread'?{readAt:null}:status==='answered'?{'response.text':{$exists:true}}:{}}
function cleanText(x,max=2000){return typeof x==='string'&&x.trim()&&x.trim().length<=max?x.trim():null}
async function center({b,res,fail,st,users,feedback,rows,links,db}){
 let q;try{q=queryFilters(b)}catch(e){return fail(res,400,e.message)}
 const people=await users.find({store:st._id,role:'seller'},{projection:{name:1,login:1,active:1}}).sort({name:1}).toArray();
 const person=people.find(x=>x.login===b.login);if(b.login&&!person)return fail(res,404,'Colaborador não encontrado');
 if(person)q.match.user=person._id;
 const filtered={...q.match,...statusQuery(q.status)},limit=12;
 const [total,read,answered,matched,items,authors]=await Promise.all([
 feedback.countDocuments(q.match),feedback.countDocuments({...q.match,...statusQuery('read')}),feedback.countDocuments({...q.match,...statusQuery('answered')}),feedback.countDocuments(filtered),
 feedback.find(filtered).sort({createdAt:-1,_id:1}).skip((q.page-1)*limit).limit(limit).toArray(),feedback.distinct('author')
 ]);
 const map=new Map(people.map(p=>[p._id,p]));let profile=null;
 if(person){const [all,ls,state]=await Promise.all([rows(),links.find().toArray(),db.collection('estado').findOne({_id:'main'})]);const mine=own(all,effectiveLinks(all,ls,state?.state),person._id),month=b.month||today().slice(0,7);
 const recentFeedback=await feedback.find({user:person._id,...queryFilters({month}).match}).sort({createdAt:-1}).limit(30).toArray();
 profile={name:person.name,login:person.login,month,metrics:metrics(mine,month),feedback:recentFeedback.map(({_id,createdAt,category,readAt,response})=>({_id,createdAt,category,readAt,answered:!!response})),weekly:require('./weekly').weekly(all,effectiveLinks(all,ls,state?.state),[person],person._id,month,today()).map(({ranking,...w})=>w),history:mine.filter(a=>a.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,30).map(a=>({id:a.id,date:a.date,score:a.score,category:a.category}))}}
 return res.json({people:people.map(({login,name,active})=>({login,name,active})),authors:authors.filter(x=>typeof x==='string').sort(),stats:{total,read,unread:total-read,answered},matched,page:q.page,pageSize:limit,profile,items:items.map(({user,...item})=>({...item,login:map.get(user)?.login||'',name:map.get(user)?.name||'Colaborador não cadastrado'}))});
}
module.exports={categories,queryFilters,statusQuery,cleanText,center};
