const assert=require('node:assert/strict')
const load=require('./speech.cjs')
const text='Every morning before I go to work I make a cup of coffee and sit by the window to watch the people walking down the street.'
async function run(){
 for(const engine of ['Kokoro','Apple','Web','NoBoundary']){
  const native=['Apple','Kokoro'].includes(engine)
  const h=await load(native,0,false,{text:text+' We sit on the river bank.'})
  const {w,run,click,$,speech,calls,t}=h
  w.localStorage.setItem('lx-studio',JSON.stringify({tts:engine,voiceID:'2'}))
  run("S.words.set('bank',{k:'bank',w:'bank',tr:'банк',ctx:'I work at a bank.',status:5,reps:8})")
  const toggle=()=>click('#pbPlay'),open=()=>click('#text .w[data-k="bank"]')
  const close=()=>click('[data-act="close"]')
  const ms=()=>run("StudyPlan.elapsed(today(),'read')")
  let resumes=0
  if(!native)Object.assign(w.speechSynthesis,{pause(){},resume(){resumes++}})
  toggle()
  const q=run('reading.queue')
  if(native)w.__spk.onSent(0,q,engine)
  if(engine==='Web')speech[0].u.onboundary({name:'word',charIndex:text.indexOf('window')})
  t.advance(2000);toggle()
  const start=ms(),base=calls.length
  open();close()
  assert.equal(speech.length,native?0:1)
  open()
  if(!native){
   click('#senseAdd');$('#senseTr').value='берег';click('#senseSave')
   assert.equal(run("S.words.get('bank').reps"),8)
   assert.equal(run("S.words.get(sheet.k).tr"),'берег')
  }
  click('[data-act="speak"]')
  if(engine==='NoBoundary')assert.match($('#wordAudioNote').textContent,/место паузы/)
  t.advance(5000);close();t.advance(5000)
  assert.equal(ms(),start)
  assert($('.sent.playing'))
  assert.equal(run('reading.paused'),true)
  assert.equal($('#pbPlay').getAttribute('aria-label'),'Продолжить')
  if(native){
   assert.deepEqual(calls.slice(base).filter(x=>['readerWord','stopWord','stop','speak','resumeReader'].includes(x.type)).map(x=>x.type),['readerWord','stopWord'])
   const word=calls.find(x=>x.type==='readerWord').body
   assert.equal(word.queue,q);assert.equal(word.tts,engine)
  }else if(engine==='NoBoundary')assert.equal(speech.length,1)
  else assert.equal(speech[1].u.text,'bank')
  toggle();t.advance(1000)
  assert.equal(ms(),start+1000)
  if(native){
   assert.equal(calls.find(x=>x.type==='resumeReader').body.queue,q)
   assert.equal(calls.filter(x=>x.type==='speakQueue').length,1)
  }else if(engine==='Web'){
   assert.equal(speech[2].u.text.trimEnd(),text.slice(text.indexOf('window')))
   speech[0].u.onend();speech[1].u.onerror()
   assert.equal(run('playIdx'),0)
  }else assert.equal(resumes,1)
  run("S.lessons.set('other',{title:'Other',text:'A new chapter.'});openLesson('other')")
  if(native){w.__spk.onSent(1,q,engine);w.__spk.onEnd(true,q)}
  else speech.at(-1).u.onend()
  assert(!run('reading'));assert(!$('.sent.playing'))
  h.close()
 }
}
run().catch(e=>{console.error(e);process.exit(1)})
