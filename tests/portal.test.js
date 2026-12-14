const test=require('node:test'),assert=require('node:assert/strict'),{key,own,metrics}=require('../lib/portal');
const a={date:'2026-12-01',ownerId:'p1',ownerName:'Ana',scores:[10,null,0]},b={...a,ownerName:'Bia'},c={...a,date:'2026-11-02',scores:[0]};
test('vínculo não compartilha histórico de outro nome ou mês',()=>assert.deepEqual(own([a,b,c],[{key:key(a),user:'u'}],'u'),[a]));
test('indicadores excluem N/A e comparam mês anterior',()=>assert.deepEqual(metrics([a,c],'2026-12'),{score:50,count:1,evolution:50,streak:0}));
test('sem avaliações não produz nota fictícia',()=>assert.equal(metrics([],'2026-12').score,null));
test('sugestões normalizam nomes e bloqueiam homônimos e múltiplos vínculos no mês',()=>{const {suggestions}=require('../lib/portal');let u={_id:'u',name:' Tainá '},o={key:'1',name:'TAINA',month:'2026-12'};assert.deepEqual(suggestions([o],[],[u],'u'),[o]);assert.deepEqual(suggestions([o],[],[u,{_id:'v',name:'Taina'}],'u'),[]);assert.deepEqual(suggestions([o,{...o,key:'2'}],[],[u],'u'),[]);assert.deepEqual(suggestions([o],[{key:'1',user:'v'}],[u],'u'),[])});
test('indicadores mensais ignoram domingos históricos',()=>assert.equal(metrics([a,{...a,date:'2026-12-06',scores:[0]}],'2026-12').count,1));
