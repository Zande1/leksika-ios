const assert=require('node:assert/strict')
const {api:a,w,$}=require('./load.cjs')()
const id='clinic.afew.c.1',it=a.ITEMS.get(id)
for(const [suffix,valid,opposite] of [
 ['a.0',['a few','several','some'],'few'],
 ['b.0',['a little','a bit of','a little bit of'],'little'],
 ['c.0',['few','only a few','not enough','hardly any'],'a few'],
 ['c.1',['only a little','almost no','not enough','not much'],'a little']
]){
 const task=a.ITEMS.get('clinic.afew.'+suffix)
 assert.doesNotMatch(task.q,/\b(few|little)\b/i)
 for(const answer of valid)assert.equal(a.courseCheck(task,answer).res,'ok',answer)
 assert.equal(a.courseCheck(task,opposite).res,'bad',opposite)
}
for(const answer of ['little','very little','too little','so little'])
 assert.equal(a.courseCheck(it,answer).res,'ok',answer)
for(const answer of ['a little','a little bit of','a few','few'])
 assert.equal(a.courseCheck(it,answer).res,'bad',answer)
assert.equal(a.dueIds(true).length,0)
a.S.sound=false
a.startSession({kind:'step',unit:'afew',step:5,q:[id]})
assert.equal(a.session.state.mode,'gap')
assert(!$('.ruleHelp').open)
$('#ans').value='a little'
$('#ans').dispatchEvent(new w.Event('input',{bubbles:true}))
$('#checkBtn').click()
assert(w.document.body.textContent.includes(it.contextWhy))
assert.equal(a.S.clinic['afew.c'].at(-1).result,'miss')
assert.equal(a.dueIds(true).length,0)
w.close()
