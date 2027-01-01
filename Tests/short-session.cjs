const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
const fixture=require('./time-fixture.cjs')
async function run(){
 const clock=fixture()
 let last
 const h=host({data:{v:3,words:{},kn:{},prog:{},days:{},lessons:{demo0:{title:'A',text:'Hi. How are you?'}}},before(w){
  clock.install(w)
  w.SpeechSynthesisUtterance=class{}
  w.speechSynthesis={getVoices:()=>[],speak:u=>last=u,cancel(){}}
 }})
 await tick()
 const {api,$,click}=h
 const plan=h.w.LXStudy
 const elapsed=k=>plan.elapsed(api.today(),k)
 assert.equal(api.S.words.size,0)
 click('[data-route=practice]');await tick()
 click('[data-goal="15"]')
 assert.equal(plan.summary().minutes,15)
 click('#lx-quickHear')
 clock.advance(90000)
 assert.equal(plan.summary().actual,0)
 click('#lx-playClip')
 clock.advance(5000)
 assert.equal(elapsed('listen'),0)
 last.onstart();clock.advance(2000)
 clock.hide(true);clock.advance(900000);clock.hide(false)
 last.onend()
 assert.equal(elapsed('listen'),2000)
 click('#lx-playClip')
 for(let i=0;i<4;i++){
  last.onstart();clock.advance(3000);last.onend()
 }
 clock.advance(120000)
 ;[...h.d.querySelectorAll('#lx-choices button')].find(b=>b.textContent.includes('40 у окна')).click()
 click('#lx-toMenu')
 assert($('[data-listen=lunch]'))
 assert.equal(plan.summary().actual,14)
 assert.equal(plan.summary().credited,14)
 clock.advance(900000)
 assert.equal(plan.summary().actual,14)
 click('nav [data-go=today]');await tick()
 click('#resume');await tick()
 clock.event('wheel');clock.advance(6000)
 click('nav [data-go=practice]');await tick()
 assert.equal(elapsed('listen'),14000)
 assert.equal(elapsed('read'),6000)
 assert.equal(plan.summary().actual,20)
 assert.equal(h.run('dueKeys().length'),0)
 assert.equal(api.S.words.size,0)
 assert.deepEqual(h.errors,[])
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
