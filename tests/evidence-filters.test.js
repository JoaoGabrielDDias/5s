const test=require('node:test'),assert=require('node:assert/strict');
const {periodRange,rangeIssue,scoreMatch}=require('../public/evidence66');
const {filters}=require('../lib/evidence');
test('quick periods use calendar dates and allow all records',()=>{
 assert.deepEqual(periodRange('', '2026-12-17'),{from:'',to:''});
 assert.deepEqual(periodRange('today','2026-12-17'),{from:'2026-12-17',to:'2026-12-17'});
 assert.deepEqual(periodRange('month','2026-12-17'),{from:'2026-12-01',to:'2026-12-31'});
 assert.deepEqual(periodRange('month','2028-02-29'),{from:'2028-02-01',to:'2028-02-29'});
});
test('operational week is Monday through Saturday, Sunday opens next week',()=>{
 assert.deepEqual(periodRange('week','2026-12-17'),{from:'2026-12-14',to:'2026-12-19'});
 assert.deepEqual(periodRange('week','2026-12-20'),{from:'2026-12-21',to:'2026-12-26'});
 assert.deepEqual(periodRange('week','2026-12-31'),{from:'2026-12-28',to:'2027-01-02'});
});
test('custom date range rejects inversion, accepts single-ended or same-day ranges',()=>{
 assert.ok(rangeIssue('2026-12-18','2026-12-17'));
 assert.equal(rangeIssue('2026-12-17','2026-12-17'),'');
 assert.equal(rangeIssue('2026-12-17',''),'');
 assert.equal(rangeIssue('','2026-12-17'),'');
});
test('quick period filters remain compatible with server query and score boundaries',()=>{
 const range=periodRange('week','2026-12-17');
 assert.deepEqual(filters({...range,ownerName:'TAINÁ',score:'good'}).match,{date:{$gte:'2026-12-14',$lte:'2026-12-19'},ownerName:'TAINÁ',score:{$gte:95}});
 assert.equal(scoreMatch({score:95},'mid'),false);
 assert.equal(scoreMatch({score:80},'mid'),true);
 assert.equal(scoreMatch({score:null},'none'),true);
 assert.equal(scoreMatch({score:null},'low'),false);
});
