const assert=require('node:assert/strict')
const {api:a,w}=require('./load.cjs')()
for(const n of [6,13,27,31,39,7,28,37,41]){
 const it=a.ITEMS.get('forsince.'+n)
 const start=[6,13,27,31,39].includes(n)
 for(const answer of ['since','ever since','for'])
  assert.equal(a.courseCheck(it,answer).res,(answer==='for')!==start?'ok':'bad',it.id+' '+answer)
}
assert.equal(a.courseCheck(a.ITEMS.get('forsince.7'),'in').res,'ok')
assert.equal(a.dueIds(true).length,0)
w.close()
