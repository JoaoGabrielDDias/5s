const MASTER_LOGIN='105400';
const MASTER_NAME='João Gabriel Duarte Dias';
async function resolveLogin(users,store,login){
 if(login===MASTER_LOGIN)return users.findOne({_id:'master:admin',role:'super',active:true});
 const matches=await users.find({store,login,role:{$in:['admin','seller']},active:true}).limit(2).toArray();
 return matches.length===1?matches[0]:null;
}
module.exports={MASTER_LOGIN,MASTER_NAME,resolveLogin};
