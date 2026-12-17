const {key,norm}=require('./portal');
function effectiveLinks(rows,links,state){
 const out=[...links],exact=new Map(links.map(l=>[l.key,l])),slots=new Map(),bySlot=new Map();
 const slot=(m,id)=>JSON.stringify([m,id]);
 for(const l of links){try{const k=JSON.parse(l.key);if(!Array.isArray(k)||k.length!==3)continue;const sk=slot(k[0],k[1]);let a=slots.get(sk);if(!a)slots.set(sk,a={ids:new Set(),names:new Set()});a.ids.add(l.user);a.names.add(norm(k[2]))}catch{}}
 for(const r of rows){const k=slot(r.date.slice(0,7),r.ownerId);if(!bySlot.has(k))bySlot.set(k,[]);bySlot.get(k).push(r)}
 const add=(k,user)=>{const l={key:k,user};out.push(l);exact.set(k,l)};
 for(const [month,a] of Object.entries(state?.assignments||{}))for(const p of a.people||[]){const sk=slot(month,p.id),c=slots.get(sk);if(c?.ids.size!==1)continue;const user=c.ids.values().next().value,k=JSON.stringify([month,p.id,p.name]);if(!exact.has(k)&&c.names.has(norm(p.name)))add(k,user);for(const r of bySlot.get(sk)||[]){const rk=key(r);if(exact.has(rk))continue;if((exact.get(k)?.user===user&&norm(r.ownerName)===norm(p.name))||c.names.has(norm(r.ownerName)))add(rk,user)}}
 return out;
}
module.exports={effectiveLinks};
