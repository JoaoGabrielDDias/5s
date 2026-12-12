const key=a=>JSON.stringify([a.date.slice(0,7),a.ownerId,a.ownerName]);
const mean=rows=>{let s=rows.flatMap(a=>a.scores||[]).filter(v=>v===0||v===10);return s.length?Math.round(1000*s.filter(v=>v===10).length/s.length)/10:null};
function metrics(rows,month){let now=rows.filter(a=>a.date.startsWith(month)),d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-1);let previous=mean(rows.filter(a=>a.date.startsWith(d.toISOString().slice(0,7)))),score=mean(now);let streak=0;for(let a of [...now].sort((a,b)=>b.date.localeCompare(a.date))){if(mean([a])<95||mean([a])===null)break;streak++}return {score,count:now.length,evolution:score===null||previous===null?null:Math.round((score-previous)*10)/10,streak};}
function own(rows,links,id){let keys=new Set(links.filter(l=>l.user===id).map(l=>l.key));return rows.filter(a=>keys.has(key(a)))}
module.exports={key,mean,metrics,own};
