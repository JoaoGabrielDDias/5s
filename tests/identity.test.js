const test=require('node:test'),assert=require('node:assert/strict'),{effectiveLinks}=require('../lib/identity'),{key,own}=require('../lib/portal');
const a={date:'2026-12-12',ownerId:'p1',ownerName:'TAINÁ'},b={...a,ownerName:'TAINA'},c={...a,ownerName:'OUTRA'},state={assignments:{'2026-12':{people:[{id:'p1',name:'TAINA'}]}}};
test('rename preserves confirmed slot and accents',()=>assert.deepEqual(own([a,b,c],effectiveLinks([a,b,c],[{key:key(a),user:'u'}],state),'u'),[a,b]));
test('conflicting links never extend',()=>assert.equal(effectiveLinks([b],[{key:key(a),user:'u'},{key:key(c),user:'v'}],state).length,2));
test('no unconfirmed cross-month association',()=>assert.equal(effectiveLinks([b],[{key:key({...a,date:'2026-11-12'}),user:'u'}],state).length,1));
