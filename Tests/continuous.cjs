const assert=require('node:assert/strict')
const load=require('./speech.cjs')
const sentence="When we arrived at the station early in the morning and discovered that the last train had left without us, we decided to take the longer route through the old town, buy some water and a few sandwiches at the small shop near the bridge, and walk to the village where we had spent our summer holidays as children."
const text=Array.from({length:6},(_,i)=>'Stage '+(i+1)+'. '+sentence).join('\n\n')
const queue=h=>h.calls.filter(c=>c.type==='speakQueue').at(-1).body
const auto='[data-rs="lx-auto-pages"]'
async function check(){
 for(const native of [true,false]){
  const h=await load(native,0,true,{text,rate:.5,progress:true})
  const {w,t,click,run}=h
  const study=w.LXStudy
  const sec=()=>study.elapsed(run('today()'),'read')
  click('#pbPlay')
  if(native)w.__spk.onSent(0,queue(h).queue)
  else w.speechSynthesis.speaking=true
  t.advance(97880);study.flush()
  assert.equal(study.state,'running')
  assert.equal(sec(),97880)
  click('#studyClock button');t.advance(100000)
  if(native)w.__spk.onPulse(queue(h).queue)
  else h.speech.at(-1).u.onboundary()
  assert.equal(study.state,'manual');assert.equal(sec(),97880)
  click('#studyClock button');t.advance(7000)
  t.focus(false)
  t.advance(130000)
  assert.equal(sec(),104880);assert.equal(study.state,'idle')
  t.focus(true);t.advance(19000)
  assert.equal(sec(),104880)
  if(native)w.__spk.onEnd(true,queue(h).queue)
  h.close()
 }
 const stalled=await load(true,0,true,{text})
 stalled.click('#pbPlay');stalled.w.__spk.onSent(0,queue(stalled).queue)
 stalled.t.advance(180000)
 assert.equal(stalled.w.LXStudy.summary().actual,60,'No proof of playback past 60s')
 stalled.close()
 for(const native of [true,false]){
  const h=await load(native,1,false,{text,progress:true})
  const {w,t,click,run}=h
  const page=()=>run('pageIdx')
  assert.equal(h.$(auto).getAttribute('aria-pressed'),'false')
  click(auto);click('#pbPlay')
  const ids=Array.from(run('pageSents()'))
  assert(ids.length>1);assert(run('pages.length')>=3)
  const num=run('pages[0].to')
  const first=native?queue(h).queue:null
  for(const i of ids){
   if(native)w.__spk.onSent(i,first)
   t.advance(1300)
   if(!native){h.end();if(i!==ids.at(-1))t.advance(1000)}
  }
  if(native)w.__spk.onEnd(true,first)
  t.advance(999);assert.equal(page(),0)
  t.advance(1);assert.equal(page(),1)
  assert.equal(run("readWords('demo0')"),num)
  assert.equal(run('S.kn.size'),0,'No automatic vocabulary credit')
  assert.equal(h.d.querySelectorAll('#text .pg').length,1)
  if(native){
   assert.notEqual(first,queue(h).queue)
   w.__spk.onEnd(true,first);w.__spk.onSent(0,first)
   assert(run('reading'));assert.equal(page(),1)
   assert(queue(h).items[0].i>ids.at(-1))
   assert(h.calls.some(c=>c.type==='preload'))
   w.__spk.onSent(queue(h).items[0].i,queue(h).queue)
  }
  click('#pbPlay');const was=w.LXStudy.summary().actual
  t.advance(100000);assert.equal(w.LXStudy.summary().actual,was)
  h.close()
 }
 const h=await load(true,1,false,{text})
 h.click(auto);h.run('readFrom(pageSents()[1])')
 h.w.__spk.onEnd(true,queue(h).queue);h.t.advance(1000)
 assert.equal(h.run('pageIdx'),1);assert.equal(h.run("readWords('demo0')"),0)
 h.w.__spk.onEnd(true,queue(h).queue);h.t.advance(500)
 h.click('#pbPlay');h.t.advance(2000)
 assert.equal(h.run('pageIdx'),1)
 h.click('#pbPlay');h.w.LXStudy.setHostActive(false)
 h.w.__spk.onEnd(true,queue(h).queue);h.t.advance(2000)
 assert.equal(h.run('pageIdx'),1);h.close()
 console.log('Long audio, no stale heartbeats, foreground control, exact page delays, seek, cancel, storage and automatic page credit OK')
}
check().catch(e=>{console.error(e);process.exit(1)})
