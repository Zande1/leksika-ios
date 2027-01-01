const assert=require('node:assert/strict')
const load=require('./speech.cjs')
async function test(){
 for(const boundary of [false,true]){
  const h=await load(false),{w,click,$,speech}=h
  let resumed=0
  Object.assign(w.speechSynthesis,{pause(){},resume(){resumed++}})
  click('#pbPlay')
  if(boundary)speech[0].u.onboundary({name:'word',charIndex:3})
  click('#pbPlay')
  click('#text .w')
  const button=$('[data-act=speak]'),note=$('#wordAudioNote')
  assert.equal(button.getAttribute('aria-disabled'),boundary?null:'true')
  assert.equal(button.getAttribute('aria-describedby'),boundary?null:note.id)
  assert.equal(note.textContent.includes('место паузы'),!boundary)
  button.focus()
  assert.equal(h.d.activeElement,button)
  button.click()
  assert.equal(speech.length,boundary?2:1)
  click('[data-act=close]');click('#pbPlay')
  if(boundary)assert.equal(speech.at(-1).u.text,speech[0].u.text.slice(3))
  else assert.equal(resumed,1)
  h.close()
 }
}
test().catch(e=>{console.error(e);process.exit(1)})
