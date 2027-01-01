const assert=require('node:assert/strict')
const {api:a,w,$}=require('./load.cjs')()
a.go('unit','forsince')
$('[data-pane="write"]').click()
const field=$('#fw'),state=()=>JSON.stringify([a.S.items,a.S.clinic,a.S.steps,a.dueIds(true)])
const before=state()
for(const [text,id,key] of [
 ['I have worked here since two years.','forsince','a'],
 ['I have worked here for 2024.','forsince','b'],
 ['I am not believe you.','pcps','c'],
 ["I don't working right now.",'pcps','a']
]){
 field.value=text
 field.dispatchEvent(new w.Event('input'))
 assert(!$('#fwHints details'))
 $('#fwLocal').click()
 $('#fwHints summary').click()
 const panel=$('#fwHints details details')
 assert(panel&&!panel.open)
 panel.querySelector('summary').click()
 assert.equal(panel.querySelector('p').textContent,a.UNITS.find(u=>u.id===id).rules[key].ru)
 panel.querySelector('button').click()
 assert(!panel.open&&w.document.activeElement===field)
 assert.equal(field.value,text)
 assert.equal(a.S.free.forsince.t,text)
 assert.equal(state(),before)
}
w.close()
