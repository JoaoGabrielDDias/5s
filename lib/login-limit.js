// Fixed one-minute account window, plus a shared IP ceiling. No legacy 15-minute lock.
async function take(col,id,limit,now=Date.now()){
 const bucket=Math.floor(now/60000), retry=Math.ceil((60000-now%60000)/1000);
 const r=await col.findOneAndUpdate({_id:'v63:'+id+':'+bucket},{$inc:{count:1},$set:{expires:new Date(now+120000)}},{upsert:true,returnDocument:'after'});
 return {allowed:r.count<=limit,retry};
}
module.exports={take};
