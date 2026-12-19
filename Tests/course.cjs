const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom')
const read=n=>fs.readFileSync('Resources/web/'+n,'utf8')
const dom=new JSDOM(read('grammar.html'),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test/grammar.html'})
const w=dom.window,d=w.document,$=sel=>d.querySelector(sel)
w.scrollTo=()=>{}
w.eval([...d.scripts].map(x=>x.src?read(x.getAttribute('src')):x.textContent).join('\n')+';window.bank={ITEMS,UNITS,S,scheduleQuestions,courseCheck,freshQueue,testPool,recallMode,variantFor,noteAttempt,undoClinic,clinicRanks,clinicQueue,clinicHistory,dayKey,go,startSession}')
const {ITEMS,UNITS,S,scheduleQuestions,courseCheck,freshQueue,testPool,recallMode,variantFor,noteAttempt,undoClinic,clinicRanks,clinicQueue,clinicHistory,dayKey,go,startSession}=w.bank
const normal=[...ITEMS.values()].filter(x=>!x.test),exams=[...ITEMS.values()].filter(x=>x.test)
const key=x=>JSON.stringify([x.q||x.ans[0],x.ans[0]])
const pairs=new Set(normal.map(key))
const duplicates=exams.filter(x=>pairs.has(key(x)))
console.log('Practice:',normal.length,'pairs:',pairs.size,'test:',exams.length,'overlap:',duplicates.map(x=>x.id))
assert.equal(duplicates.length,0);assert.equal(pairs.size,normal.length)
assert.equal(new Set(exams.map(key)).size,exams.length)
for(const x of ITEMS.values()){
 if(x.t==='mc')assert.equal(x.ans[0],x.o[x.c],x.id)
 if(!['mc','text','errs','build'].includes(x.t))for(const a of x.ans)assert.equal(courseCheck(x,a).res,'ok',x.id+' '+a)
}
for(const [id,v] of [['punct.7','It has'],['punct.11','I think, that you are right.'],['punct.12','we will meet on monday.'],['punct.14','It has very cold today.'],['numbers.21','It has my first time in Paris.']])assert.equal(courseCheck(ITEMS.get(id),v).res,'bad')
let before=0,after=0
function runs(ids){return ids.filter((id,j)=>j&&ITEMS.get(id).ans[0].toLowerCase()===ITEMS.get(ids[j-1]).ans[0].toLowerCase()).length}
for(const u of UNITS)for(const step of u.steps){
 const q=scheduleQuestions(step)
 assert.equal([...q].sort().join(),[...step].sort().join())
 before+=runs(step);after+=runs(q)
 assert.deepEqual(freshQueue(q,{resume:{}}),q)
}
console.log('Adjacent identical first answers',before,after)
assert(after<before/3)
assert.equal(testPool(UNITS.slice(0,3),15).length,15)
const base=ITEMS.get('be1.0'),s={kind:'review',q:[base.id],tried:new Set()}
S.items[base.id]={r:1,b:1}
assert.notEqual(variantFor(base,s).q,variantFor(base,s).q)
assert.equal(recallMode(base,base,s),'gap')
delete S.items[base.id]
for(const u of UNITS){
 assert(u.th.ru&&u.th.en&&u.fw.ru&&u.fw.en)
 for(const rule of new Set(u.list.map(x=>x.rule))){
  const group=u.list.filter(it=>it.rule===rule)
  assert(u.rules[rule]?.ru&&u.rules[rule]?.en,u.id+rule)
  assert(group.length>=6&&group.some(x=>x.t!=='mc'),u.id+rule)
 }
 for(const x of u.list){
  assert(u.steps.flat().includes(x.id))
  if(x.t==='fix')assert.equal(courseCheck(x,x.q).res,'bad',x.id)
  if(x.t==='mc')assert.equal(new Set(x.o).size,x.o.length)
 }
}
assert.equal(courseCheck(ITEMS.get('will.24'),"willn't").res,'bad')
const lesson=UNITS.find(u=>u.id==='pcps')
const targets=lesson.list.filter(x=>x.rule==='a'&&['gap','mc','fix'].includes(x.t))
const history=clinicHistory()
function simulate(i,res,helped=false){
 const it=targets[i],state={it,base:it,mode:it.t,helped}
 noteAttempt({state,tried:new Set()}, {res})
 return state
}
simulate(0,'typo')
assert(!clinicRanks().length)
simulate(0,'bad'); simulate(0,'bad')
assert.equal(clinicRanks()[0].miss,1)
undoClinic(simulate(1,'bad'))
assert(!clinicRanks()[0].weak)
simulate(1,'bad')
assert(clinicRanks()[0].weak)
const drill=clinicQueue(clinicRanks())
assert(drill.every(id=>!ITEMS.get(id).test&&ITEMS.get(id).u==='pcps'&&ITEMS.get(id).rule==='a'))
assert(![targets[0].id,targets[1].id].includes(drill[0]))
simulate(2,'ok',true)
assert.equal(clinicRanks()[0].miss,2)
simulate(3,'ok');simulate(4,'ok')
assert(clinicRanks()[0].wait)
for(const entry of history['pcps.a'])entry.day='2025-01-01'
const typed=targets.findIndex((it,i)=>i>=5&&it.t==='gap')
assert(typed>=5)
simulate(typed,'ok')
assert.equal(clinicRanks().length,0)
delete history['pcps.a']
go('course')

assert($('#courseLead'))
for(const id of ['b','c','d','e','a']){
 $('[data-lv="'+id+'"]').click()
 assert($('[data-u]'))
}
const search=$('#findTopic')
search.value='impossible-term-123'
search.oninput()
assert(!$('#notFound').hidden)
search.value='am / is'
search.oninput()
assert($('#notFound').hidden)
// Isolate choice restoration from the randomized mix of input formats.
const first=UNITS.find(u=>u.list.some(x=>x.id==="be1.0"))
first.steps[0]=first.steps[0].filter(id=>ITEMS.get(id).t==="mc")
assert(first.steps[0].length)
$('#resumeTopic').click()
for(const name of ['rule','examples','write','tasks']){
 $('[data-pane="'+name+'"]').click()
 assert.equal($('[data-pane="'+name+'"]').getAttribute('aria-pressed'),'true')
}
$('[data-step="0"]').click()
assert($('.ruleHelp'))
assert($('#courseBar').hidden)
$('.opt').click()
w.leaveCourse()
assert($('.opt[aria-pressed=true]'))
$('#checkBtn').click();assert($('.right .choiceMark'))
$('#quit').click()
$('#backBtn').click()
for(const section of ['review','stats','course'])$('[data-section="'+section+'"]').click()
assert($('#courseLead'))
simulate(0,'bad');simulate(1,'bad')
go('stats')
assert($('.clinic').textContent.includes('Повторяющиеся ошибки'))
$('#trainClinic').click()
assert($('.ruleHelp'))
$('#quit').click()
assert($('.clinic'))
w.leaveCourse()
assert(JSON.parse(w.localStorage.getItem('gr1')).clinic['pcps.a'].length===2)
w.close()
console.log('Grammar levels, search, topic panes, quiz, answer and navigation OK')
