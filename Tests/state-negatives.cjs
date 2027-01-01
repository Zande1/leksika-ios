const assert=require('node:assert/strict')
const {api:a,w,$}=require('./load.cjs')()
a.S.sound=false
const ids=['8','9','10'].map(n=>'clinic.pcps.c.'+n)
const answers=['I am not believe','She doesn’t know',"We don't understand"]
const results=['miss','help','produce']
assert.equal(a.dueIds(true).length,0)
a.startSession({kind:'step',unit:'pcps',step:5,q:ids.slice()})
for(let n=0;n<3;n++){
 const {it,mode}=a.session.state,i=ids.indexOf(it.id)
 assert.equal(mode,'gap')
 assert(!$('.ruleHelp').open)
 if(i===1)$('.ruleHelp summary').click()
 $('#ans').value=answers[i]
 $('#ans').dispatchEvent(new w.Event('input',{bubbles:true}))
 $('#checkBtn').click()
 assert.equal(a.S.clinic['pcps.c'].at(-1).result,results[i])
 if(i===0)assert(w.document.body.textContent.includes(it.contextWhy))
 if(n<2)$('#nextBtn').click()
}
const row=a.clinicRanks().find(x=>x.id===ids[0])
assert.equal(row.cause,'negState')
assert(a.clinicQueue([row],5).every(id=>w.negativeFocus(id)==='negState'))
assert.equal(a.dueIds(true).length,0)
w.close()
