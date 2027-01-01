const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {JSDOM}=require('jsdom'),clock=require('./time-fixture.cjs')
const read=name=>fs.readFileSync(path.join(__dirname,'../Resources/web',name),'utf8')

function load(native){
  const dom=new JSDOM(read('grammar.html'),{url:'https://test.example/grammar.html',runScripts:'outside-only',pretendToBeVisual:true})
  const w=dom.window,d=w.document,t=clock(),calls=[],speech=[],errors=[]
  const $=s=>d.querySelector(s)
  t.install(w)
  w.scrollTo=()=>{}
  w.addEventListener('error',e=>errors.push(e.error))
  const stored=()=>JSON.parse(w.localStorage.getItem('lx-studio'))
  const conf=patch=>w.localStorage.setItem('lx-studio',JSON.stringify({...stored(),...patch}))
  conf({tts:'Kokoro',voiceID:'2',minutes:110,gap:0})
  w.localStorage.setItem('lx-rate','1.25')
  w.localStorage.setItem('lx-repeat','true')
  const LS={get:(k,v)=>JSON.parse(w.localStorage.getItem(k))??v}
  const NB={async call(type,data){calls.push({type,data});return true}}
  const studio=new w.Function('NATIVE','LS','NB',read('studio.js')+'\nreturn Studio')(native,LS,NB)
  const parent={document:d,__closeGrammar(){},LXStudio:studio}
  Object.defineProperty(w,'parent',{value:parent})
  if(native)parent.webkit={messageHandlers:{native:{postMessage(msg){calls.push(msg)}}}}
  else {
    w.speechSynthesis={speak(u){speech.push({u,at:t.now})},cancel(){},getVoices:()=>[]}
    w.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
  }
  const run=code=>new vm.Script(code).runInContext(dom.getInternalVMContext())
  for(const s of d.scripts)run(s.src?read(s.getAttribute('src')):s.textContent)
  const play=text=>run('speak('+JSON.stringify(text)+')')
  const choose=n=>{
    run("go('settings')")
    $('#grammarGap').value=String(n)
    $('#grammarGap').dispatchEvent(new w.Event('input'))
    assert.equal(stored().gap,n)
    assert.equal(stored().minutes,110)
    assert.equal(stored().voiceID,'2')
  }
  const start=id=>run("S.sound=true;startSession({kind:'step',unit:'be1',step:0,q:['"+id+"']})")
  const close=()=>{assert.deepEqual(errors,[]);w.close()}
  return {w,t,$,calls,speech,run,play,conf,choose,start,close,errors}
}
async function check(){
  const bank=load(false)
  bank.run("S.items={'imp.33':{r:15,w:0,b:3,d:addDays(1)},'be1.0':{r:1,w:0,b:1,d:dayKey()}};startReview()")
  assert(!bank.run("session.q.includes('imp.33')"),'early dictation in short review')
  bank.run("startExtra()")
  assert(!bank.run("session.q.includes('imp.33')"),'early dictation in optional practice')
  bank.run("S.items['imp.33'].d=dayKey();startReview()")
  assert.equal(bank.run("session.q.filter(id=>id==='imp.33').length"),1)
  bank.run("startSession({kind:'review',q:['imp.33']})")
  bank.$('#ans').value='Go'
  bank.run('submit()')
  assert.equal(bank.run("session.q.length"),2)
  assert.equal(bank.run("S.items['imp.33'].r"),15)
  bank.close()
  const line='This is my friend. He is a teacher.'
  const fail=load(false)
  fail.start('be1.13')
  const first=fail.speech[0].u
  first.onerror({error:'synthesis-failed'})
  assert.match(fail.$('#say').nextElementSibling.textContent,/Не удалось/)
  first.onend()
  assert.equal(fail.speech.length,1)
  fail.$('#say').click()
  assert.doesNotMatch(fail.$('#say').nextElementSibling.textContent,/Не удалось/)
  fail.close()
  const h=load(false)
  for(const seconds of [0,1,.25,5]){
    h.choose(seconds)
    const n=h.speech.length
    h.start('be1.13')
    assert.equal(h.speech.length,n+1,'Dictation starts on entry')
    assert.equal(h.speech.at(-1).u.text,'This is my friend.')
    assert.equal(h.speech.at(-1).u.rate,1.25)
    h.t.advance(1100)
    const at=h.t.now
    h.speech.at(-1).u.onend()
    if(seconds>0){
      h.t.advance(seconds*1000-1);assert.equal(h.speech.length,n+1)
      h.t.advance(1)
    }
    assert.equal(h.speech.length,n+2)
    assert.equal(h.speech.at(-1).at-at,seconds*1000)
    assert.equal(h.speech.at(-1).u.text,'He is a teacher.')
    h.speech.at(-1).u.onend()
    h.t.advance(6000)
    assert.equal(h.speech.length,n+2,'No reader repeat setting in dictation')
  }
  h.choose(1);h.play(line)
  h.speech.at(-1).u.onend();h.t.advance(300)
  h.play('A different example.');const n=h.speech.length
  h.t.advance(5000);assert.equal(h.speech.length,n)
  h.play(line);h.speech.at(-1).u.onend();h.w.leaveCourse();h.t.advance(5000)
  assert.equal(h.speech.length,n+1,'No stale audio after leaving the course')
  h.close()
  const k=load(true)
  const queue=()=>k.calls.filter(c=>c.type==='speakQueue').at(-1).data
  for(const gap of [0,1]){
    k.choose(gap);k.start('be1.13')
    const q=queue()
    assert.deepEqual(Array.from(q.items,x=>x.text),line.split(/(?<=\.) /))
    assert.equal(q.gap,gap);assert.equal(q.repeat,false)
    assert.equal(q.voiceID,'2');assert.equal(q.tts,'Kokoro')
    assert.equal(q.rate,1.25)
    const before=k.calls.length
    k.t.advance(800);assert.equal(k.calls.slice(before).filter(e=>e.type==='speakQueue').length,0)
    k.$('#say').click();assert.notEqual(queue(),q)
  }
  k.run("go('unit','be1')")
  const en=k.$('.en')
  assert(en);en.textContent='Dr. Jones spoke. We listened.';en.click()
  assert.deepEqual(Array.from(queue().items,x=>x.text),['Dr. Jones spoke.','We listened.'])
  k.start('be1.25')
  await new Promise(r=>setImmediate(r))
  const clips=k.calls.filter(x=>x.type==='preload')
  assert.deepEqual(clips.map(x=>x.data.text),['The weather is nice today.',"Let's go out."])
  k.$('.opt[data-i="'+k.run('session.state.it.c')+'"]').click();k.$('#checkBtn').click()
  if(k.errors.length)throw k.errors[0]
  assert.deepEqual(Array.from(queue().items,x=>x.text),clips.map(x=>x.data.text))
  k.conf({tts:'OpenAI'})
  k.start('be1.25')
  await new Promise(r=>setImmediate(r))
  assert.equal(k.calls.filter(x=>x.type==='preload').length,clips.length,'No paid synthesis on preview')
  k.w.leaveCourse()
  k.close()
  console.log('Grammar: immediate dictation, timing, examples, answer preview, cancellation and local-only preparation OK')
}
check().catch(e=>{console.error(e);process.exit(1)})
