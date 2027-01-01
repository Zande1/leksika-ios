const assert=require('node:assert/strict')
const {api:a,w,$}=require('./load.cjs')()
a.S.sound=false
const ids=['a','c','b'].map(rule=>'clinic.afew.'+rule+'.0')
const answers=['few','Very few','a little']
assert.equal(a.dueIds(true).length,0)
a.startSession({kind:'step',unit:'afew',step:5,q:ids.slice()})
for(let n=0;n<3;n++){
 const {it,mode}=a.session.state,i=ids.indexOf(it.id)
 assert.equal(mode,'gap')
 assert(!$('.ruleHelp').open)
 for(const answer of it.ans)assert.equal(a.courseCheck(it,answer).res,'ok')
 for(const wrong of [['a little','few'],['little','a few'],['a few','little']][i])
  assert.equal(a.courseCheck(it,wrong).res,'bad',it.id+' '+wrong)
 if(i===1)$('.ruleHelp summary').click()
 $('#ans').value=answers[i]
 $('#ans').dispatchEvent(new w.Event('input',{bubbles:true}))
 $('#checkBtn').click()
 assert.equal(a.S.clinic['afew.'+it.rule].at(-1).result,['miss','help','produce'][i])
 if(i===0)assert(w.document.body.textContent.includes(it.contextWhy))
 if(n<2)$('#nextBtn').click()
}
assert.equal(a.dueIds(true).length,0)
w.close()
