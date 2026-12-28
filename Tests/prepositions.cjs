const load=require('./load.cjs'),{host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
let h=load(),errors=[]
function watch(){h.w.addEventListener('error',e=>errors.push(String(e.error)))}
watch()
const $=q=>h.$(q),all=q=>Array.from(h.d.querySelectorAll(q)),click=q=>{const b=$(q);assert(b&&!b.disabled,'Expected '+q);b.click()}
const bank=()=>h.api.Prepositions.bank
const run=()=>h.api.S.preps.runs[h.api.S.preps.last]
const current=()=>bank().get(run().q[run().i])
const answer=(correct=true)=>{
 const now=current(),opts=all('[data-pp-opt]'),expected=now.answer==='—'?'Без предлога':now.answer
 const button=opts.find(b=>(b.textContent===expected)===correct)
 assert(button,'Missing choice for '+now.id)
 button.click();button.click() // stale / double taps
 assert.equal(run().answers.length,run().i+1)
 assert.equal($('.ppFeedback').classList.contains('ppYes'),correct)
 assert($('.ppFeedback').textContent.includes(now.why))
 assert.equal($('.ppQuestion').textContent.replace(/ +/g,' '),now.correct)
 assert(all('[data-pp-opt]').every(b=>b.disabled))
}
const checkData=()=>{
 assert.equal(bank().size,136)
 assert.equal(h.api.Prepositions.groups.length,15)
 assert.equal(new Set(Array.from(bank().values(),v=>v.correct)).size,bank().size)
 for(const [key,c] of bank()){
  assert.equal((c.q.match(/_/g)||[]).length,1,key)
  assert(c.ru.length>5&&c.why.length>22&&c.correct.length>6,key)
  assert(!c.correct.includes('—')&&!c.correct.includes('_'),key)
  assert.equal(c.options.length,3,key);assert.equal(new Set(c.options.map(a=>a.toLowerCase())).size,3,key)
  assert(c.options.every(a=>a===a.trim()&&a.length&&/^[a-zA-Z —]+$/.test(a)),key)
 }
}
checkData()
click('#prepsBtn')
assert($('#courseBar').hidden&&!$('#backBtn').hidden)
assert.equal(all('[data-prep]').length,15)
assert.equal(h.api.Prepositions.active(),false)
for(const b of all('[data-scene]')){
 b.click();assert.equal(b.getAttribute('aria-pressed'),'true');assert($('.ppScene').getAttribute('aria-label').startsWith(b.textContent+' '))
}
function search(s){$('#ppSearch').value=s;$('#ppSearch').oninput();return all('[data-prep]').filter(b=>!b.hidden).map(b=>b.dataset.prep)}
assert(search('in on at').includes('where'));assert(search('to').includes('to'));assert(search('после ГЛАГОЛОВ').includes('verbs'))
assert.equal(search('несуществующий').length,0);assert(!$('#ppNone').hidden);search('')
click('[data-prep="to"]')
assert(h.api.Prepositions.active());assert.equal($('[data-scene][aria-pressed=true]').textContent,'to')
click('#ppStart')
const first=current()
answer(false)
click('#ppRule')
assert($('#ppStart').textContent.includes('Продолжить'))
h.api.saveNow()
const saved=JSON.parse(h.w.localStorage.getItem('gr1'))
h.w.close();h=load(saved);watch()
assert($('#prepsBtn').textContent.includes('Продолжить'));click('#prepsBtn');click('#ppResume')
assert.equal(current().id,first.id);assert($('.ppFeedback.ppNo'));click('#ppNext')
while($('#ppNext')||$('[data-pp-opt]')){answer();click('#ppNext')}
assert($('#ppRetry'));assert.equal(h.api.S.days[h.api.dayKey()].n,10)
assert.equal(h.api.S.days[h.api.dayKey()].ok,9)
click('#ppRetry');assert.equal(current().id,first.id);answer();click('#ppNext')
assert(!$('#ppRetry'));assert.equal(h.api.S.days[h.api.dayKey()].n,10)
assert.equal(h.api.S.preps.stats[first.id].due,h.api.addDays(1))
assert(!h.api.S.preps.stats[first.id].wrong)
click('#ppHome')
assert(!$('#ppFix')&&!$('#ppDue'));assert.equal($('[data-prep="to"] .ppScore').textContent,'✓ 10/10 ›')
for(const group of h.api.Prepositions.groups){
 if(group.key==='to')continue
 click('[data-prep="'+group.key+'"]')
 assert($('.ppExample details'))
 for(const b of all('[data-scene]')){b.click();assert(!$('#ppPic').innerHTML.includes('undefined'));assert($('.ppScene').childElementCount>=3)}
 click('#ppStart')
 assert.equal(run().q.length,group.cards.length)
 for(let i=0;i<group.cards.length;i++){
  assert.equal(current().key,group.key);answer();click('#ppNext')
 }
 click('#ppHome')
}
assert.equal(h.api.S.days[h.api.dayKey()].n,bank().size)
const mem=h.api.S.preps.stats[first.id];mem.due=h.api.addDays(-1);mem.date=h.api.addDays(-1);mem.streak=1
h.api.render();click('#ppDue');assert.equal(current().id,first.id);answer();click('#ppNext');assert.equal(h.api.S.preps.stats[first.id].due,h.api.addDays(3))
click('#ppHome');click('#ppMix');assert.equal(run().q.length,10)
assert(run().q.every(id=>['A1','A2'].includes(h.api.Prepositions.groups.find(g=>g.key===bank().get(id).key).level)))
assert.equal(new Set(run().q).size,10)
assert.equal(new Set(run().q.map(id=>bank().get(id).key)).size,9)
click('#backBtn');click('#backBtn')
assert($('#prepsBtn'));assert(!$('#courseBar').hidden);assert.equal(Object.keys(h.api.S.items).length,0)
h.api.go('unit','prep');all('.btn').find(b=>b.textContent.startsWith('Предлоги ·')).click()
assert($('#ppStart'));click('#backBtn');click('#backBtn')
h.api.S.preps.runs.mix={q:['renamed.1'],i:0,answers:[]};click('#prepsBtn');assert(!$('#ppResume'))
h.api.go('settings');click('#reset');click('#reset');assert(!h.api.S.preps)
assert.deepEqual(errors,[]);h.w.close()
async function integration(){
 const app=host()
 try{
  await tick();app.api.jump('practice');await tick();app.click('#lx-preps');await tick()
  const frame=app.$('#gramLayer iframe')
  assert(frame);let route=null
  frame.contentWindow.openWorkshop=t=>route=t
  frame.dispatchEvent(new app.w.Event('load'))
  assert.equal(route,'preps');assert.equal(app.api.view,'grammar')
  assert(app.run('hasGrammarWork({preps:{stats:{}}})'))
  assert.deepEqual(app.errors,[])
 }finally{app.close()}
}
integration().then(()=>console.log('Prepositions: full 136-item interactive run, illustrated contrasts, search, errors, persistence, spacing, reset and practice link OK')).catch(e=>{console.error(e);process.exit(1)})
