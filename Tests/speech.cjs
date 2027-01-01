// Run against the same reader controls in a browser and in a simulated WKWebView.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {JSDOM}=require('jsdom')
const dir=fs.existsSync(path.join(__dirname,'../Resources/web/index.html'))?'../Resources/web':'../Resources/web'
const read=name=>fs.readFileSync(path.join(__dirname,dir,name),'utf8')
const fixture=require('./time-fixture.cjs')
async function load(native=false,gap=0,repeat=false,options={}){
 const dom=new JSDOM(read('index.html'),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test/#read'})
 const w=dom.window,d=w.document,$=sel=>d.querySelector(sel),calls=[],speech=[],errors=[]
 const t=fixture()
 t.install(w);w.scrollTo=()=>{};w.matchMedia=()=>({matches:true});w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.addEventListener('error',e=>errors.push(String(e.error)))
 const lessons={demo0:{title:'Test',text:options.text||'Hi there. A longer sentence with seven different words. Goodbye.'}}
 const data={words:{},kn:{},days:{},prog:{},lessons}
 w.localStorage.setItem('lx-studio',JSON.stringify({tts:'Kokoro',voiceID:'2',second:'3',gap,minutes:120}))
 w.localStorage.setItem('lx-rate',String(options.rate||1))
 w.localStorage.setItem('lx-repeat',JSON.stringify(repeat))
 w.localStorage.setItem('lx-lesson',JSON.stringify('demo0'))
 w.localStorage.setItem('lx2',JSON.stringify(data))
 if(native)w.webkit={messageHandlers:{native:{postMessage({id,type,data:body}){
  calls.push({type,body})
  if(type==='speechProgress'&&options.progress)w.__spk.onPulse(body.queue)
  if(id)w.__nb(id,true,({load:{data,lessons,grammar:{}},voices:[],lemmas:[],serviceInfo:{keys:[],usage:[0,0]}})[type]??true)
 }}}}
 else{
  w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  w.speechSynthesis={speak(u){speech.push({at:t.now,u});u.onstart?.()},cancel(){},getVoices(){return []}}
 }
 const ctx=dom.getInternalVMContext()
 const run=code=>new vm.Script(code).runInContext(ctx)
 for(const sc of d.scripts)run(sc.src?read(sc.getAttribute('src')):sc.textContent)
 await new Promise(resolve=>setTimeout(resolve,10))
 const click=sel=>{assert($(sel),'Expected '+sel);$(sel).click()}
 const choose=n=>click('[data-phrase-gap="'+n+'"]')
 const end=()=>speech.at(-1).u.onend()
 const close=()=>{assert.deepEqual(errors,[]);w.close()}
 return {w,d,$,t,click,choose,end,speech,calls,run,close}
}
async function run(){
 const slow=await load(false,0,false,{text:'Hi. Bye.'})
 slow.w.speechSynthesis.speak=u=>slow.speech.push({u})
 slow.w.localStorage.setItem('lx-auto-pages','true')
 slow.w.speechSynthesis.pending=true
 slow.click('#pbPlay')
 slow.t.advance(6000)
 assert.match(slow.$('#pbInfo').textContent,/Готовлю звук/)
 assert.equal(slow.speech.length,1,'No automatic next sentence while waiting for a voice')
 slow.t.advance(16000)
 assert.equal(slow.run('reading'),null)
 assert.equal(slow.run('readWords(curLesson)'),0)
 slow.speech[0].u.onend()
 assert.equal(slow.speech.length,1)
 slow.click('#pbPlay');slow.t.advance(5000)
 slow.w.speechSynthesis.pending=false
 slow.speech.at(-1).u.onstart()
 slow.end()
 assert.equal(slow.speech.at(-1).u.text,'Bye.')
 slow.close()
 for(const seconds of [0,0.5,1,2.25,5]){
  for(const repeat of [true,false]){
   const h=await load(false,seconds,repeat)
   const {click,t,end,speech,run}=h
   click('#pbPlay')
   const n=repeat?6:3
   for(let i=0;i<n;i++){
    assert.equal(speech.length,i+1)
    if(repeat&&i%2)assert.equal(speech[i].u.text,speech[i-1].u.text)
    t.advance(300+i*41)
    const at=t.now
    end()
    if(i===n-1)break
    if(seconds>0){
     t.advance(seconds*1000-1)
     assert.equal(speech.length,i+1)
     t.advance(1)
    }
    assert.equal(speech.at(-1).at-at,seconds*1000,'gap '+seconds+' repeat '+repeat)
   }
   assert.equal(run('reading'),null,'No final pause')
   t.advance(8000)
   assert.equal(speech.length,n)
   h.close()
  }
 }
 const h=await load(false,2)
 h.click('#pbPlay');h.end();h.t.advance(500)
 h.choose(1);h.t.advance(499);assert.equal(h.speech.length,1)
 h.t.advance(1);assert.equal(h.speech.length,2)
 h.end();h.t.advance(80);h.choose(0);assert.equal(h.speech.length,3)
 h.click('#pbPlay');h.end();h.t.advance(6000);assert.equal(h.speech.length,3)
 h.choose(1);h.run('readFrom(0)');h.end();h.click('#pbPlay')
 const count=h.speech.length;h.t.advance(8000);assert.equal(h.speech.length,count)
 h.close()
 const n=await load(true,0,true)
 const queue=()=>n.calls.filter(c=>c.type==='speakQueue').at(-1)?.body
 n.click('#pbPlay')
 assert.equal(queue().gap,0);assert.equal(queue().repeat,true)
 assert.equal(queue().tts,'Kokoro');assert.equal(queue().voiceID,'2')
 assert.equal(queue().items.length,3)
 assert.match(n.$('#pbInfo').textContent,/Готовлю звук/)
 n.w.__spk.onSent(1)
 if(n.w.LXStudy){
  n.t.advance(2000)
  n.w.LXStudy.setHostActive(false)
  const before=n.w.LXStudy.summary().actual
  assert.equal(n.w.LXStudy.state,'idle')
  n.w.__spk.onSent(1)
  n.t.advance(180000)
  n.w.LXStudy.setHostActive(true)
  assert.equal(n.w.LXStudy.summary().actual,before,'Lock screen was counted as active study')
 }
 assert.match(n.$('#pbInfo').textContent,/2 из 3/)
 const lastGap=()=>n.calls.filter(c=>c.type==='setSpeechGap').at(-1)?.body
 const countQueues=()=>n.calls.filter(c=>c.type==='speakQueue').length
 const callsBefore=n.calls.length
 n.choose(1)
 assert.equal(lastGap().gap,1);assert.equal(lastGap().queue,queue().queue)
 assert.equal(countQueues(),1);assert.equal(n.run('playIdx'),1)
 assert(!n.calls.slice(callsBefore).some(c=>c.type==='stop'))
 assert.equal(queue().second,'3')
 const slider=n.$('#phraseGap')
 slider.value='0.35';slider.dispatchEvent(new n.w.Event('input'));slider.dispatchEvent(new n.w.Event('change'))
 assert.equal(lastGap().gap,0.35)
 n.choose(0)
 assert.equal(lastGap().gap,0);assert.equal(countQueues(),1)
 const opts=JSON.parse(n.w.localStorage.getItem('lx-studio'))
 assert.equal(opts.gap,0);assert.equal(opts.minutes,120);assert.equal(opts.voiceID,'2')
 n.w.__spk.onEnd(true);assert.equal(n.run('reading'),null)
 n.run('Studio.config()')
 assert.equal(n.$('#lx-gap').value,'0')
 n.close()
 console.log('Exact speech spacing with and without repeats, live gap change, stop, last sentence and native Kokoro settings OK')
}
module.exports=load
if(require.main===module)run().catch(e=>{console.error(e);process.exit(1)})
