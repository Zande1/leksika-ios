const assert=require('node:assert/strict')
const fixture=require('./time-fixture.cjs'),{host,tick}=require('./host.cjs')
const initial={lessons:{demo0:{title:'Study',text:'I went to school. At night I sleep. We met on Monday. We want to read something.'}},words:{},days:{},kn:{},prog:{}}
let h
const setup=(n=0)=>{
 const clock=fixture(new Date(2026,1,16+n,12).getTime())
 let data=initial
 if(h){
  h.w.__flushState();data=JSON.parse(h.w.localStorage.getItem('lx2'))
  assert(!JSON.stringify(data.prog.demo0.practiceErrors).includes('strange'))
  h.close()
 }
 h=host({data,before:clock.install})
 h.run("view='read';renderView()")
}
const click=q=>h.click('#lx-'+q)
const open=()=>h.click('#pagePractice')
const prog=()=>h.api.S.prog.demo0
const active=()=>prog().textPractice
const now=()=>active().queue[active().i]
const right=()=>{h.enter('#lx-entry',now().word);click('checkText');click('forward')}
async function run(){
 setup()
 const p=h.run('TextPractice')
 const sample=p.candidates(['I want to read.', 'We hope to work here.', 'In the morning I am in the garden.', 'Karen is reading by the door.', 'At midnight we left.'])
 assert.deepEqual(Array.from(sample.prep,c=>c.k),['by','at'])
 open();click('mode-prep')
 assert.equal(active().queue.length,3);assert.equal(h.w.LXStudy.activity,'exercises')
 assert(h.$('.pr-question').textContent.includes('___'))
 const a=now().word
 h.enter('#lx-entry','strange');click('checkText');assert(h.$('.pr-result').textContent.includes(a));click('forward')
 click('clueBtn');right();right()
 assert.equal(prog().practiceStats.attempts,3)
 assert.equal(prog().practiceStats.correct,1)
 assert.equal(prog().practiceStats.assisted,1)
 assert.equal(prog().practiceErrors.length,2)
 setup();h.api.jump('practice');await tick()
 assert.equal(h.$('#lx-focus').dataset.key,'text')
 click('focus');click('fix-prep')
 assert.equal(active().queue.length,2);right();right();click('toMenu')
 assert(!h.$('#lx-fix-prep'))
 assert.equal(prog().practiceStats.attempts,3)
 assert.equal(prog().practiceErrors.length,2)
 assert.equal(prog().practiceErrors[0].due,'2026-02-17')
 setup(1);open();click('fix-prep')
 right();right();assert.equal(prog().practiceErrors[0].due,'2026-02-20')
 setup(3);open();assert(!h.$('#lx-fix-prep'))
 setup(4);open();click('fix-prep');right();right()
 assert.equal(prog().practiceErrors.length,0)
 assert.equal(prog().practiceStats.attempts,3)
 click('toMenu');click('mode-order');click('skip')
 assert.equal(prog().practiceErrors[0].kind,'order')
 assert.deepEqual(h.errors,[])
}
run().then(()=>console.log('Reader: contextual preposition gaps, infinitive exclusions, page errors, hints, saved reviews at 1 and 3 days, focused lesson and score isolation OK')).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>h?.close())
