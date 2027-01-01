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
const contexts=normal.filter(x=>x.contextHint&&!x.questionPair&&!x.q.startsWith('A: '))
const replies=normal.filter(x=>x.contextHint&&x.q.startsWith('A: '))
assert.equal(replies.length,12)
const wrongReplies={
 'indq.b.0':'does live','indq.b.1':'hold','indq.c.0':'that','indq.a.0':'is the loading bay',
 'requests.a.0':'May','requests.b.0':'Do','requests.c.0':'calling',
 'pass.a.0':'is checked in','pass.b.0':'did not recorded',
 'if1.a.0':'does not answers','if1.a.1':'are','if1.b.0':'we will needs'
}
for(const x of replies){
 assert.match(x.q,/^A: .+\nB: .*___/)
 assert.equal(normal.filter(y=>x.q===y.q).length,1)
 assert(!/Simple|Perfect|Continuous|Passive/.test(x.q+x.contextHint))
 assert(x.contextWhy.length>55)
 const bad=wrongReplies[x.id.slice(7)]
 assert(bad,x.id)
 assert.equal(courseCheck(x,bad).res,'bad',x.id)
}
for(const [k,a] of [['if1.b.0','we’ll need'],['if1.a.0','doesn’t answer'],['pass.b.0','wasn’t recorded']])
 assert.equal(courseCheck(ITEMS.get('clinic.'+k),a).res,'ok',a)
assert.equal(contexts.length,51)
const pairChecks={
 'Does she usually work nights?':['Does she usually work at night? Yes, she does.','Does she usually works nights? Yes, she does.'],
 'Is she still working nights?':['Does she still work nights? Yes, she does.','Is she still work nights? Yes, she is.'],
 'Are they ready?':['Are they ready? Yes, they are.','Do they ready? Yes, they do.'],
 'Are they still rehearsing?':["Are they still rehearsing? No, they aren’t.","Are they still rehearsing? No, they don’t."],
 'Are you still open?':['Are you still open? Yes, we are.','Do you still open? Yes, we do.'],
 'Are you tired?':["Are you tired? No, I’m not.","Do you tired? No, I'm not.","Are you tired? No, I don’t."],
 'Do you work every day?':['Do you work every day? Yes, I do.','Are you work every day? Yes, I do.','Do you work every day? Yes, I am.'],
 'Does she like jazz?':["Does she like jazz? No, she doesn't.","Does she likes jazz? No, she doesn't.","Does she like jazz? No, she isn't."],
 'Am I late?':["Am I late? No, you're not.","Do I late? No, you aren't.","Am I late? No, I’m not."],
 'Is he cooking now?':["Is he cooking right now? No, he's not.","Does he cooking now? No, he isn't.","Is he cooking now? No, he doesn't."],
 'Are you driving now?':["Are you driving at the moment? No, I'm not.","Do you driving now? No, I’m not.","Are you driving now? No, I don’t."]
}
const pairsToWrite=normal.filter(x=>x.questionPair)
assert.equal(pairsToWrite.length,11)
for(const it of pairsToWrite){
 for(const a of it.ans)assert.equal(courseCheck(it,a).res,"ok",a)
 const [good,...wrong]=pairChecks[it.ans[0].split('?')[0]+'?']
 assert.equal(courseCheck(it,good).res,'ok',good)
 for(const x of wrong)assert.equal(courseCheck(it,x).res,'bad',x)
 assert(it.contextHint&&it.contextWhy&&it.t==='tr')
}
const negatives={
 'I do not believe':[['I don’t believe'],['I am not believe','I not believe']],
 'She does not know':[["She doesn't know"],["She doesn't knows","She don't know"]],
 'We do not understand':[['We don’t understand'],['We are not understand','We doesn’t understand']],
 'I am not':[['I’m not'],['I don’t','I not','I do not be']],
 'I do not eat':[['I don’t eat'],['I am not eat','I am not eating','I doesn’t eat']],
 'I am not working':[['I’m not working'],['I don’t working','I am not work','I don’t work']],
 'She does not take':[['She doesn’t take'],['She doesn’t takes','She don’t take','She isn’t take']],
 'He is not riding':[['He’s not riding','He isn’t riding'],['He doesn’t riding','He is not ride']],
 'She is not':[['She’s not','She isn’t'],['She doesn’t','She not','She do not']]
}
for(const [key,[accepted,rejected]] of Object.entries(negatives)){
 const it=contexts.find(x=>x.ans[0]===key)
 assert(it,key);assert.equal(courseCheck(it,key).res,'ok',key)
 for(const x of accepted)assert.equal(courseCheck(it,x).res,'ok',x)
 for(const x of rejected)assert.equal(courseCheck(it,x).res,'bad',x)
}
for(const [id,ban] of [['must.48',true],['clinic.must.c.0',false],['clinic.must.c.1',true],['clinic.must.c.2',true],['clinic.must.c.3',false]]){
 const it=ITEMS.get(id)
 for(const [forms,allowed] of [[["mustn’t","can't","are not allowed to"],ban],[["don't have to","needn't","do not need to"],!ban],[['should','must','have to','can'],false]]){
  for(const form of forms)assert.equal(courseCheck(it,form).res,allowed?'ok':'bad',id+' '+form)
 }
}
for(const [suffix,valid] of Object.entries({'c.0':['because','as','since'],'c.1':['because','as','since'],'d.0':['so','and so',"and that's why",'which is why'],'d.2':['so','and so',"and that's why",'which is why'],'a.0':['although','though','even though'],'d.1':['but','yet','and yet','but even so']})){
 const it=ITEMS.get('clinic.link.'+suffix)
 for(const form of [...valid,'because','so','although','but','although but','because so','because of']){
  assert.equal(courseCheck(it,form).res,valid.includes(form)?'ok':'bad',suffix+' '+form)
 }
}
for(const [i,wrong] of [['When it rains','If it will rain'],['when you find it','if you will find it'],['if the lesson ends','when the lesson will end']].entries()){
 const it=ITEMS.get('clinic.if1.c.'+i)
 for(const a of it.ans)assert.equal(courseCheck(it,a).res,'ok',a)
 for(const a of wrong)assert.equal(courseCheck(it,a).res,'bad',a)
}
for(const [i,bad] of [["I do","I'm not","So do I"],["I am","I don't","So am I"]].entries()){
 const it=ITEMS.get('clinic.soneither.d.'+(i+1))
 for(const a of it.ans)assert.equal(courseCheck(it,a.replace('’',"'")).res,'ok',a)
 for(const a of bad)assert.equal(courseCheck(it,a).res,'bad',a)
}
const contrasts={little:'a little','a few':'few',Few:'A few','a little':'little',"I don’t":"I do","I’m not":"I am",'If it rains':'When it rains','if you find it':'when you find it','when the lesson ends':'if the lesson ends',because:'so',so:'because',although:'but',but:'although',a:'an',an:'a',"mustn't":"don't have to","don't have to":"mustn't",
 'is sleeping':'sleeps','am coming':'come',takes:'is taking',know:'am knowing',
 sold:'has sold',gave:'has given','have crossed':'have cross','have performed':'has performed',
 'was painting':'painted','were sleeping':'was sleeping',unlocked:'was unlocking',put:'putted',
 'have you known':'do you know','have you owned':'did you own'
}
const roleErrors={
 'Who helped Mia?':['Who did Mia help?','Who did helped Mia?'],
 'Who did Mia help?':['Who helped Mia?','Who did Mia helped?','Who Mia helped?'],
 'Who emails Tom?':['Who does Tom email?','Who is emails Tom?'],
 'Who does Tom email?':['Who emails Tom?','Who does Tom emails?','Who is Tom email?']
}
for(const it of contexts){
 const u=UNITS.find(x=>x.id===it.u)
 assert(u.steps.at(-1).includes(it.id))
 assert.equal(normal.filter(x=>x.q===it.q).length,1)
 assert(!/Simple|Perfect|Continuous|___.*___/i.test(it.q+it.contextHint))
 const a=it.ans[0]
 assert(it.contextWhy.toLowerCase().includes(a.toLowerCase()),it.id)
 if(negatives[a])continue
 assert.equal(courseCheck(it,a).res,'ok')
 for(const wrong of roleErrors[a]||[contrasts[a]])assert.equal(courseCheck(it,wrong).res,'bad',it.id+' '+wrong)
}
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
for(const [id,good,bad] of [
 ['past2.12','Did you watch that movie?','Did you watched that movie?'],
 ['pp2.11','I already ate.','I have already ate.'],
 ['prep.11','I work every Saturday.','I work at Saturdays.']
]){
 const x=ITEMS.get(id)
 assert.equal(courseCheck(x,good).res,'ok',id)
 assert.equal(courseCheck(x,bad).res,'bad',id)
}
{
 const it=ITEMS.get('prep.10'), key='prep.a'
 history[key]=[{id:'prep.11',day:'2026-01-01',result:'miss'},{id:'prep.36',day:'2026-01-01',result:'pick'}]
 noteAttempt({state:{it,base:it,mode:'build'},tried:new Set()},{res:'ok'})
 assert.equal(clinicRanks(key).length,1,'tiles cannot prove delayed recall')
 assert.equal(history[key].at(-1).result,'pick')
 const tr=ITEMS.get('prep.11')
 noteAttempt({state:{it:tr,base:tr,mode:'tr'},tried:new Set()},{res:'ok'})
 assert.equal(clinicRanks(key).length,0)
 delete history[key]
}
{
 const ids=['c.0','d.0','c.1','d.2','a.0','d.1'].map(x=>'clinic.link.'+x)
 for(const [errors,expected] of [[[0,1],ids.slice(0,4)],[[4,5],ids.slice(4)],[[],[]],[[1,5],[ids[1],ids[3],ids[5]]]]){
  ids.forEach((id,i)=>{
   const it=ITEMS.get(id),s={state:{it,base:it,mode:'gap'},tried:new Set()}
   noteAttempt(s,{res:errors.includes(i)?'bad':'ok'})
   noteAttempt(s,{res:'ok'})
  })
  const rows=clinicRanks().filter(r=>r.it.u==='link'&&!r.wait)
  assert.deepEqual([...clinicQueue(rows)].sort(),expected.sort())
  assert.equal(rows.reduce((n,r)=>n+r.miss,0),errors.length)
  for(const key of ['link.a','link.c','link.d'])delete history[key]
 }
 const it=ITEMS.get(ids[5])
 noteAttempt({state:{it,base:it,mode:'gap',helped:true},tried:new Set()},{res:'ok'})
 assert.equal(history['link.d'][0].result,'help')
 assert.equal(clinicRanks('link.d')[0].n,0)
 const today=dayKey(),prior='2000-01-01'
 history['link.d']=[ids[1],it.id].map(id=>({id,day:prior,result:'miss'}))
 const recall=()=>noteAttempt({state:{it,base:it,mode:'gap'},tried:new Set()},{res:'ok'})
 S.items[it.id]={d:'2099-01-01'}
 recall()
 assert.equal(clinicRanks('link.d').length,2)
 history['link.d'].pop()
 S.items[it.id].d=today
 recall()
 assert.deepEqual([...clinicRanks('link.d')].map(r=>r.id),[ids[1]])
 history['link.d'].push({id:it.id,day:'2100-01-01',result:'miss'})
 assert.equal(clinicRanks('link.d').length,2)
 delete S.items[it.id]
 delete history['link.d']
}
go('course')

assert($('#courseLead'))
for(const id of ['b','c','d','e','a']){
 $('[data-lv="'+id+'"]').click()
 assert($('[data-u]'))
}
const group=$('.groupToggle'),body=d.getElementById(group.getAttribute('aria-controls'))
assert(body.hidden)
group.click();assert(!body.hidden);assert.equal(group.getAttribute('aria-expanded'),'true')
group.click();assert(body.hidden)
assert.equal(d.querySelectorAll('.topicBody [data-u]').length,UNITS.filter(u=>u.lv===S.lv).length)
const search=$('#findTopic')
search.value='impossible-term-123'
search.oninput()
assert(!$('#notFound').hidden)
search.value='am / is'
search.oninput()
assert($('#notFound').hidden)
assert(!body.hidden)
// Isolate choice restoration from the randomized mix of input formats.
const first=UNITS.find(u=>u.list.some(x=>x.id==="be1.0"))
first.steps[0]=first.steps[0].filter(id=>ITEMS.get(id).t==="mc")
assert(first.steps[0].length)
$('#resumeTopic').click()
assert($(".startNow") && $(".nextStep [data-step]"))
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
assert.equal(d.activeElement.dataset.u,"be1")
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
startSession({kind:'extra',q:['be1.8']})
const shifts=[]
w.scrollBy=(x,y)=>shifts.push(y)
$('#ans').focus()
$('#ans').getBoundingClientRect=()=>({top:215})
$('#checkBtn').getBoundingClientRect=()=>({bottom:362})
w.innerHeight=307
w.dispatchEvent(new w.Event('resize'))
assert.deepEqual(shifts,[63])
$('#ans').getBoundingClientRect=()=>({top:20})
w.dispatchEvent(new w.Event('resize'))
assert.deepEqual(shifts,[63],'do not scroll the field out of view')
w.close()
console.log('Grammar levels, search, topic panes, quiz, answer and navigation OK')

// Both subjects include a singular name, but the whole subject is plural.
const beExample=require('./load.cjs')()
for(const [id,subject] of [['be1.14','Tom and I'],['be1.38','You and Anna']]){
 beExample.api.startSession({kind:'extra',q:[id]})
 const item=beExample.api.session.state.it
 assert.equal(item.id,id)
 assert.equal(item.o[item.c],'are')
 beExample.$('.opt[data-i="'+item.c+'"]').click()
 beExample.$('#checkBtn').click()
 const help=beExample.$('#foot .ruleHelp').textContent
 assert(help.includes(subject+' are'),help)
}
beExample.w.close()

// Short messages are private drafts, independent of the unit's original free response.
{
 const h=require('./load.cjs')({free:{requests:{t:'My old dialogue.'}}})
 const {api,$}=h
 api.go('unit','requests')
 $('[data-pane="write"]').click()
 const before=JSON.stringify([api.S.items,api.S.steps,api.dueIds(true)])
 const topic=$('#msgTopic'),input=$('#msgText'),show=$('#msgShow'),review=$('#msgReview')
 for(const [i,text] of ['Six instead?','Just testing','My key is broken.'].entries()){
  topic.selectedIndex=i;topic.onchange()
  assert.equal(input.value,'')
  assert(show.disabled&&!review.textContent)
  input.value=text;input.oninput()
  assert(!review.textContent)
  show.click()
  assert.equal(review.querySelectorAll('li').length,3)
  assert(review.querySelector('[lang=en]'))
  assert.equal(input.value,text)
  input.oninput();assert(!review.textContent)
 }
 const paragraphs=['delivery','journey','lecture']
 assert.deepEqual(Array.from(topic.options,o=>o.value),['meet','order','key',...paragraphs])
 for(const id of paragraphs){
  topic.value=id;topic.onchange()
  assert(show.disabled&&!input.value&&!review.textContent)
  input.value='My own words';input.oninput();show.click()
  const examples=review.querySelectorAll('[lang=en]')
  assert.equal(examples.length,id==='journey'?2:1)
  for(const e of examples)assert([4,5,6].includes(e.textContent.match(/[.?]/g).length))
  assert.equal(review.querySelectorAll('li').length,3)
  input.value+=' '+id;input.oninput();assert(!review.textContent)
 }
 api.saveNow()
 const restored=require('./load.cjs')(JSON.parse(h.w.localStorage.gr1))
 for(const id of paragraphs)assert.equal(restored.api.S.free['message.'+id].t,'My own words '+id)
 assert.equal(restored.api.S.free.requests.t,'My old dialogue.')
 assert.equal(restored.api.S.free['message.order'].t,'Just testing')
 assert.equal(JSON.stringify([api.S.items,api.S.steps,api.dueIds(true)]),before)
 restored.w.close();h.w.close()
}
