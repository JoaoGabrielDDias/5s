const {norm}=require('./portal');
const validName=x=>typeof x==='string'&&x.trim().length>0&&x.trim().length<=120;
const keyOf=(m,p)=>JSON.stringify([m,p.id,p.name]);
// Only a confirmed exact assignment key can identify an account. Historical aliases remain intact.
function plan(assignments,links,id,name){
 const index=new Map(links.map(l=>[l.key,l.user])),changes=[];
 for(const [month,a] of Object.entries(assignments||{}))for(const p of a.people||[]){
  if(index.get(keyOf(month,p))!==id||p.name===name)continue;
  const key=keyOf(month,{...p,name}),existing=index.get(key);
  if(existing&&existing!==id)throw Error('O nome já está vinculado a outra matrícula neste mês.');
  changes.push({month,slot:p.id,oldName:p.name,name,key,user:id});
 }
 return changes;
}
function apply(assignments,changes){for(const c of changes){const p=assignments[c.month]?.people?.find(p=>p.id===c.slot);if(p&&[c.oldName,c.name].includes(p.name))p.name=c.name}}
async function renameAccount({users,links,st,id,name,assignments,source=assignments,tx,job,sector}){
 if(!validName(name))throw Error('Nome inválido');
 name=name.trim().toUpperCase();
 const account=await users.findOne({_id:id,store:st._id,role:'seller'},{session:tx});
 if(!account)throw Error('Colaborador inexistente');
 const all=await users.find({store:st._id,role:'seller'},{projection:{name:1},session:tx}).toArray();
 if(norm(account.name)!==norm(name)&&all.some(u=>u._id!==id&&norm(u.name)===norm(name)))throw Error('Já existe outra matrícula com este nome. Confira o cadastro.');
 const ls=await links.find({},{session:tx}).toArray(),changes=plan(source,ls,id,name);
 for(const c of changes)await links.updateOne({_id:c.key,user:id},{$setOnInsert:{key:c.key,user:id,createdAt:new Date()}},{upsert:true,session:tx});
 apply(assignments,changes);
 const update={name};if(job!==undefined)update.job=String(job||'').slice(0,80);if(sector!==undefined)update.sector=String(sector||'').slice(0,80);
 await users.updateOne({_id:id,store:st._id,role:'seller'},{$set:update},{session:tx});
 return changes.length;
}
module.exports={validName,keyOf,plan,apply,renameAccount};
