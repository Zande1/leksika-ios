const assert=require('node:assert/strict'),load=require('./load.cjs')
for(const [text,first,answer] of [
 ['I have worked here since two years.','forsince.28','for'],
 ['I have worked here for 2024.','forsince.31','since'],
 ['I am not believe you.','clinic.pcps.c.9','negState'],
 ["I don't working right now.",'clinic.pcps.a.4','negProcess']
]){
 const {api:a,w,$}=load()
 a.go('unit','forsince')
 $('[data-pane="write"]').click()
 $('#fw').value=text
 $('#fw').dispatchEvent(new w.Event('input'))
 $('#fwLocal').click()
 const seen=new Set()
 for(let i=0;i<12;i++){
  $('#fwHints summary').click()
  $('#fwHints details details summary').click()
  const btn=$('#fwHints button:last-child'),repeat=btn.textContent.includes('Повтор')
  btn.click()
  const {it,mode}=a.session.state
  if(!i)assert.equal(it.id,first)
  assert(['gap','tr'].includes(mode))
  if(answer.startsWith('neg'))assert.equal(w.negativeFocus(it.id),answer)
  else assert(it.ans.some(x=>x.split(' ').includes(answer)))
  assert.equal(seen.has(it.id),repeat,it.id)
  seen.add(it.id)
  $('#quit').click()
  assert.equal($('#fw').value,text)
  if(repeat)break
  assert(i<11)
 }
 assert.equal(seen.size,answer==='negProcess'?3:6)
 assert.equal(a.dueIds(true).length,0)
 console.log(answer,seen.size)
 w.close()
}
