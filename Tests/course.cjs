const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom')
const read=n=>fs.readFileSync('Resources/web/'+n,'utf8')
const dom=new JSDOM(read('grammar.html'),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test/grammar.html'})
const w=dom.window,d=w.document,$=sel=>d.querySelector(sel)
w.scrollTo=()=>{}
w.eval([...d.scripts].map(x=>x.src?read(x.getAttribute('src')):x.textContent).join('\n')+';window.bank={ITEMS,UNITS,S,scheduleQuestions,courseCheck,freshQueue,testPool,recallMode,variantFor}')
const {ITEMS,UNITS,S,scheduleQuestions,courseCheck,freshQueue,testPool,recallMode,variantFor}=w.bank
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
w.close()
console.log('Grammar levels, search, topic panes, quiz, answer and navigation OK')
