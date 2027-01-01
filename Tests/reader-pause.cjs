const assert=require('node:assert/strict')
const load=require('./speech.cjs')
const text='Every morning before I go to work I make a cup of coffee and sit by the window to watch the people walking down the street.'
async function run(){
 assert.equal(text.length,123)
 for(const engine of ['Kokoro','Apple','Web']){
  const native=engine!=='Web',h=await load(native,0,false,{text,rate:0.9})
  const events=[],toggle=()=>h.click('#pbPlay')
  if(!native)Object.assign(h.w.speechSynthesis,{pause:()=>events.push('pause'),resume:()=>events.push('resume')})
  h.w.localStorage.setItem('lx-studio',JSON.stringify({tts:engine}))
  toggle();if(!native)h.w.speechSynthesis.speaking=true
  const queues=()=>h.calls.filter(x=>x.type==='speakQueue').map(x=>x.body)
  const q=queues()[0]?.queue
  if(native)h.w.__spk.onSent(0,q)
  else h.speech[0].u.onboundary({name:'word',charIndex:text.indexOf('window')})
  h.t.advance(3500)
  for(let i=0;i<2;i++){
   toggle()
   const ms=()=>h.run("StudyPlan.elapsed(today(),'read')")
   const before=ms()
   h.t.advance(35000)
   assert.equal(ms(),before)
   assert.equal(h.$('#pbPlay').getAttribute('aria-label'),'Продолжить')
   assert(h.$('.sent.playing'))
   toggle();h.t.advance(1000)
   assert.equal(ms(),before+1000)
  }
  if(native){
   assert.equal(queues().length,1)
   assert.equal(queues()[0].tts,engine)
   assert.equal(queues()[0].items[0].text,text)
   assert.deepEqual(h.calls.filter(x=>x.type.endsWith('Reader')).map(x=>[x.type,x.body.queue]),
    ['pauseReader','resumeReader','pauseReader','resumeReader'].map(type=>[type,q]))
   h.w.__spk.onEnd(true,q)
  }else{
   assert.equal(h.run('reading.word'),text.indexOf('window'))
   assert.deepEqual(events,['pause','resume','pause','resume'])
   assert.equal(h.speech.length,1);h.end()
  }
  assert.equal(h.run('reading'),null)
  if(!native)h.w.speechSynthesis.speaking=false
  toggle();toggle();h.run('stopReading()');toggle()
  const current=h.run('reading')
  if(native){h.w.__spk.onSent(77,q);h.w.__spk.onEnd(true,q)}
  else h.speech[1].u.onend()
  assert.equal(h.run('reading'),current)
  assert.equal(h.run('playIdx'),0)
  h.close()
 }
 const fallback=await load(false,0,false,{text})
 fallback.click('#pbPlay')
 const old=fallback.speech[0].u
 old.onboundary({name:'word',charIndex:text.indexOf('window')})
 fallback.click('#pbPlay');old.onend();fallback.click('#pbPlay')
 assert.equal(fallback.speech[1].u.text,text.slice(text.indexOf('window')))
 fallback.close()
 const h=await load(false,2)
 h.click('#pbPlay');h.end();h.t.advance(500);h.click('#pbPlay')
 h.t.advance(8000);h.click('#pbPlay');h.t.advance(1499)
 assert.equal(h.speech.length,1)
 h.t.advance(1);assert.equal(h.speech.length,2)
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
