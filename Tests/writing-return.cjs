const assert=require('node:assert/strict')
const {api:a,w,$}=require('./load.cjs')()
a.S.sound=false
a.go('unit','forsince')
$('[data-pane="write"]').click()
const text='I have worked here since two years. I am not believe you.'
function enter(t){
 $('#fw').value=t
 $('#fw').dispatchEvent(new w.Event('input'))
 assert(!$('#fwHints').textContent)
 $('#fwLocal').click()
}
function exercise(fragment,id){
 const notes=[...w.document.querySelectorAll('#fwHints > details')]
 assert.equal(notes.length,2)
 const note=notes.find(n=>n.textContent.includes(fragment))
 note.querySelector('summary').click()
 note.querySelector('details summary').click()
 note.querySelector('button:last-child').click()
 assert.equal(a.session.state.it.id,id)
}
enter(text)
assert.equal(a.dueIds(true).length,0)
exercise('since two years','forsince.28')
$('#ans').value='for'
$('#ans').dispatchEvent(new w.Event('input'))
$('#checkBtn').click()
$('#nextBtn').click()
$('#doneBtn').click()
assert.equal($('#fw').value,text)
const snapshot=()=>JSON.stringify([a.S.items,a.S.steps,a.S.clinic,a.dueIds(true)])
const saved=snapshot()
exercise('am not believe','clinic.pcps.c.9')
$('#quit').click()
assert.equal($('#fw').value,text)
enter("I have worked here for two years. I don't believe you.")
assert(!$('#fwHints details'))
assert.equal(snapshot(),saved)
assert.equal(a.dueIds(true).length,0)
w.close()
