const assert=require('node:assert/strict')
const load=require('./load.cjs')
let w,d,api,$
function boot(state){
 if(w)w.close()
 ;({w,d,api,$}=load(state))
 api.S.sound=false
}
function snapshot(){return JSON.parse(w.localStorage.getItem('gr1'))}
function enter(sel,value){
 const el=$(sel)
 assert(el,sel);el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}))
}
function click(sel){const el=$(sel);assert(el,'Missing '+sel);assert(!el.disabled,sel);el.click()}
function answer(value){
 const st=api.session.state
 if(st.mode==='mc')click('[data-i="'+(value===undefined?st.it.c:st.it.o.indexOf(value))+'"]')
 else enter('#ans',value??st.it.ans[0])
 click('#checkBtn')
}
function step(q){api.startSession({kind:'step',unit:'be1',step:0,q})}
boot()
const {Coach,Writing,ITEMS,courseCheck}=api
const expected=[
 ['be1.0','is','be'],['was.0','were','was'],['ps1.0','work','third'],
 ['ps2.1',"don't",'does'],['ps2.2','works','double'],['ps2.43',"He doesn't works on Mondays.",'double'],
 ['ps3.13','Does she works here?','double'],['past2.2','went','did'],
 ['past2.14','Did you saw my keys?','did'],['can.0','to swim','modal'],
 ['pp1.1','have finished','have'],['pp1.2','saw','perfect'],
 ['art.1','a','sound'],['forsince.0','since','duration'],['forsince.1','for','start'],
 ['if1.0','will rain','future'],['if2.0','would have','would'],
 ['pcps.2','am wanting','state'],['comp.14','more better','compare'],
 ['sentb.12','It was raining, however, we went for a walk.','boundary']
]
for(const [id,input,code] of expected){
 const item=ITEMS.get(id)
 assert.equal(courseCheck(item,input).res,'bad',id)
 assert.equal(Coach.detect(item,input),code,id+' '+input)
}
for(const [code,[,,key]] of Object.entries(Coach.forms)){
 const u=api.UNITS.find(x=>x.id===key.split('.')[0])
 const q=api.clinicQueue([{key,u,h:[]}],5)
 assert.equal(q.length,5,code)
 assert(q.every(id=>api.skillKey(ITEMS.get(id))===key&&!ITEMS.get(id).test))
}
for(const [id,input,result] of [
 ['stillyet.22',"It has still raining, and the bus hasn't come yet.",'bad'],
 ['stillyet.22',"It is still raining, and the bus hasn't come yet.",'ok'],
 ['ellip.52','I had love to.','bad'],['ellip.52','I would love to.','ok'],
 ['sentb.12','It was raining. However, we went for a walk.','ok'],
 ['sentb.12','It was raining; however, we went for a walk.','ok'],
 ['sentb.53','Because he overslept he missed the bus','bad'],
 ['sentb.53','Because he overslept, he missed the bus','ok']
])assert.equal(courseCheck(ITEMS.get(id),input).res,result,input)
for(const it of ITEMS.values()){
 if(it.t==='text'){
  assert.equal(it.parts.length,it.q.split('___').length-1,it.id)
  for(const part of it.parts)for(const ans of part)assert.equal(courseCheck(it,ans,part).res,'ok',it.id)
 }else if(it.t==='errs')assert(it.sents.some(x=>x[1])&&it.sents.some(x=>!x[1]),it.id)
 else if(it.t==='gap')assert.equal(it.q.split('___').length,2,it.id)
 else if(it.t==='build')assert.equal(courseCheck(it,it.ans[0].replace(/[.?!,]/g,'')).res,'ok',it.id)
}
assert.equal(Coach.detect(ITEMS.get('ps2.2'),'purple'),undefined)
assert.equal(Coach.scan("She doesn't work. They didn't go. I have been here since Monday.").length,0)
assert.equal(Coach.scan('It depends on next Monday.').length,0)
assert.equal(Coach.scan('We met on last Friday.')[0].fix,'last Friday')
assert.equal(Coach.scan('I listen music.')[0].fix,'listen to music')
assert.equal(Coach.scan('She don’t work. She doesn’t likes it. I didn’t went.').length,3)
assert.equal(Coach.scan('I have worked here since three years ago.').length,0)
for(const statement of ['She need not have cooked so much.', 'He need only ask.', 'Does she work here?', 'I will do everything I can to help.', 'My brother doesn’t play football.', 'They were late.'])assert.equal(Coach.scan(statement).length,0,statement)
for(const [text,code,fix] of [
 ["My brother don't play football.",'does',"My brother doesn't"],
 ['She live here.','third','She lives'],['I am agree with you.','agree','I agree'],
 ['They was late.','was','They were'],['I have lived here for 2020.','start','have lived here since 2020'],
 ['He can to help.','modal','He can help'],['I need an advice.','mass','a piece of advice'],
 ['She have worked here.','have','She has worked'],['People is friendly.','plural','People are'],
 ['It took a hour.','sound','an hour']
]){
 const found=Coach.scan(text)
 assert(found.some(h=>h.code===code&&h.fix===fix),text+' '+JSON.stringify(found))
}
for(const statement of [
 'I work at an information desk.', 'She runs an advice centre.',
 'We need an information technology policy.', 'She asked an advice columnist.',
 'They built an information-based service.', 'It is an information source.',
 'I have lived here since two years before I met him.', 'Since three days is too short, we need a week.',
 'The reasons for it are clear.', 'My friend and he are here.', 'Did he work here?', 'Does she have a car?', 'She has already left.', 'They have tried it.'
])assert.equal(Coach.scan(statement).length,0,statement)
for(const [statement,code,fix] of [
 ['She have worked here.','have','She has worked'],['My sister have taken the bus.','have','My sister has taken'],
 ['She have a new job.','third','She has'],['I has never tried it.','have','I have never tried'],
 ['She have just one class today.','third','She has'],['He are early.','be','He is'],
 ['Does she works on Sundays?','double','Does she work'],['Did I went too far?','did','Did I go'],
 ["He don't knows me.",'does',"He doesn't know"],['I need an information about flights.','mass','a piece of information'],
 ['We have lived here since two years now.','duration','for two years']
]){
 const found=Coach.scan(statement)
 assert.equal(found.length,1,statement)
 assert.equal(found[0].code,code,statement)
 assert.equal(found[0].fix,fix,statement)
}
assert.deepEqual(Array.from(Coach.scan('She have worked here. He have a dog.'),h=>h.code).sort(),['have','third'])
const sample="TR | 7 | пример\nCC | 7.0 | хорошо\nLR | 6,5 | текст\nGRA | 5.5 | время"
assert.equal(Writing.parse(sample).score,'6.5')
for(const invalid of [sample.replace('7 |','9.5 |'),sample.replace('7 |','7.25 |'),sample.slice(10),sample+'\nTR | 7 | опять','Band 8.0'])assert.equal(Writing.parse(invalid),null)
console.log('Patterns, answer keys, speaking checks and assessment format OK')

step(['be1.0','be1.1'])
answer()
assert.equal(snapshot().curs.be1.i,1)
const old=snapshot()
click('#nextBtn');answer()
assert.equal(snapshot().steps.be1,1)
assert(!snapshot().curs.be1)
click('#quit')
boot(snapshot())
assert.equal(api.S.steps.be1,1)
assert.equal(api.S.days[api.dayKey()].n,2)
old.curs.be1.i=2;old.curs.be1.right=2
boot(old)
click('#resumeTopic')
assert($('#doneBtn'));assert.equal(api.S.steps.be1,1)
boot()
step(['be1.0'])
answer('are')
assert.equal(api.S.steps.be1,undefined)
click('#nextBtn');answer()
assert.equal(api.S.steps.be1,undefined)
click('#nextBtn');assert($('#view').textContent.includes('Шаг не засчитан'))
boot()
api.startSession({kind:'clinic',q:['ps2.43']})
answer("He doesn't works on Mondays.")
assert($('.cause').textContent.includes('Лишнее окончание'))
assert.equal(snapshot().clinic['ps2.c'][0].cause,'double')
click('#mine')
assert(!$('.cause'));assert.equal(snapshot().clinic['ps2.c'].length,0)
assert(!snapshot().clinicRun)
assert.equal(snapshot().items['ps2.43'].w,0)
boot()
api.startSession({kind:'clinic',q:['pcps.7','pcps.8','pcps.18']})
answer('clearly wrong')
const saved=snapshot()
assert.equal(saved.clinicRun.i,1);assert.equal(saved.clinicRun.q.length,4)
click('#quit');assert($('#resumeClinic'))
boot(saved)
click('#resumeClinic')
assert.equal(api.session.i,1)
assert.deepEqual([...api.session.q],saved.clinicRun.q)
assert.equal(api.session.state.base.id,saved.clinicRun.q[1])
for(let i=0;i<3;i++){answer();click('#nextBtn')}
assert($('#clinicWrite'));assert(!snapshot().clinicRun)
assert.equal(api.S.days[api.dayKey()].n,3)
assert.equal(api.session.wrong,1)
assert.equal(api.session.right,2)
boot(saved);click('#endClinic')
assert(!snapshot().clinicRun);assert.equal(snapshot().days[api.dayKey()].n,1)
for(const u of api.UNITS.slice(0,6)){
 const it=u.list.find(api.trackable)
 api.S.clinic[api.skillKey(it)]=[{id:it.id,day:api.dayKey(),result:'miss'}]
}
api.go('stats')
assert.equal(d.querySelectorAll('.otherRules > div').length,0)
$('.otherRules').open=true;$('.otherRules').ontoggle()
assert.equal(d.querySelectorAll('.otherRules > div').length,api.clinicRanks().length-3)
assert.equal(d.querySelectorAll('.clinic div details > div').length,0)
assert($('.clinic > details > summary').textContent.startsWith('Ещё правил'))
boot({...saved,clinicRun:{...saved.clinicRun,q:['removed','invalid']}})
assert(!$('#resumeClinic'))
console.log('Step credit, incorrect answer, override, old data, resuming a shuffled drill and detailed stats OK')

boot()
click('#oralBtn')
enter('#oralText',"She don't go. He doesn't likes tea. I didn't went. <svg onload=alert(1)>")
click('#oralCheck')
assert.equal(d.querySelectorAll('.finding').length,3)
click('input[value="did"]');click('#oralSave')
assert.equal(snapshot().spokenLog.length,1)
assert.deepEqual(snapshot().spokenLog[0].codes,['did'])
assert(!JSON.stringify(snapshot().spokenLog).includes('tea'))
assert(!$('#oralResult svg'));assert(!api.S.days[api.dayKey()]?.n)
boot(snapshot());api.go('stats')
click('.voiceStats [data-drill="did"]')
assert(api.session.q.every(id=>api.skillKey(api.ITEMS.get(id))==='past2.c'))
click('#quit');api.go('course');click('#ieltsBtn');click('#goWrite')
enter('#wText','I work in a team.\n\nI learn often. We have went there twice.')
click('#wInspect')
assert.equal(d.querySelectorAll('.criterion').length,4)
click('[data-review="TR"]');w.leaveCourse();boot(snapshot())
click('#ieltsBtn');click('#goWrite');click('#wInspect')
assert($('[data-review="TR"]').checked)
enter('#wText',$('#wText').value+' Again.')
assert($('#wLocal').hidden)
click('#wCopy');assert(!$('#wManual').hidden);assert($('#wManual').value.includes('Again.'))
enter('#wPaste','no criteria');click('#wImport');assert($('#wError').textContent)
assert(api.S.wcur.text)
enter('#wPaste',sample+'\n<img src=x onerror="bad()">');click('#wImport')
assert.equal(d.querySelectorAll('#wFb .bandGrid b').length,4)
assert(!$('#wFb img'));assert.equal(snapshot().wcur,null)
assert.equal(snapshot().mocks[0].score,'6.5');assert($('#wText').readOnly)
boot(snapshot());click('#ieltsBtn')
assert.equal(d.querySelectorAll('.hist .bandGrid b').length,4)
click('#goWrite');enter('#wText','We agree.');click('#wInspect');click('#saveSelf')
assert.equal(snapshot().mocks.length,2);assert(!snapshot().mocks[0].score)
api.go('settings');click('#reset');click('#reset')
assert(!snapshot().clinicRun&&!snapshot().spokenLog)
w.close()
console.log('Confirmed oral statistics, personal drills, essay drafts, self-assessment, import, history and reset OK')

// On a cold profile, use unused prompts for retries of the same choice rule.
boot()
let seed=731
w.Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const ids=['ps3.0','ps3.1','ps3.15']
api.startSession({kind:'clinic',q:ids})
const prompts=new Set()
for(let i=0;i<6;i++){
 const it=api.session.state.it
 assert.equal(api.skillKey(it),'ps3.a')
 prompts.add(it.q)
 answer(i<3?it.o.find(x=>x!==it.ans[0]):it.ans[0]);click('#nextBtn')
}
assert.equal(prompts.size,5)
assert.equal(api.S.days[api.dayKey()].n,3)
assert.equal(api.clinicRanks('ps3.a')[0].miss,3)
boot()
api.startSession({kind:'clinic',q:['ps3.6','ps3.18','ps3.31']})
for(let i=0;i<2;i++){
 const id=api.session.state.it.id
 click('.ruleHelp summary')
 boot(snapshot())
 w.openWorkshop('clinic')
 assert.equal(api.session.state.it.id,id)
 answer()
 assert.equal(api.S.clinic['ps3.a'].at(-1).result,'help')
 assert.equal(api.S.items[id].b,0)
 click('#nextBtn')
}
assert(!api.session.state.helped)
answer()
assert.equal(api.S.clinic['ps3.a'].at(-1).result,'produce')
w.close()

// A known positive gap on the same tense must not discharge a negative gap.
const negatives=['c.2','b.2','a.3','c.3','b.3','a.4'].map(k=>'clinic.pcps.'+k)
const wrongNeg=["I don't",'I am not eat',"I don't working","She doesn't",'She is not take',"He doesn't riding"]
for(const result of ['miss','help','produce']){
 boot()
 let day=1
 w.Date=class extends Date{constructor(...args){super(...(args.length?args:[2026,2,day,12]))}}
 w.Math.random=()=>.42
 for(const id of ['pcps.10','pcps.6','pcps.7'])api.S.items[id]={r:3,w:0,b:3,d:api.addDays(7)}
 api.startSession({kind:'step',unit:'pcps',step:5,q:negatives})
 for(let i=0;i<6;i++){
  const id=api.session.state.it.id
  if(result==='help')click('.ruleHelp summary')
  answer(result==='miss'?wrongNeg[negatives.indexOf(id)]:undefined)
  assert.equal(api.S.clinic[api.skillKey(api.ITEMS.get(id))].at(-1).result,result)
  if(i<5)click('#nextBtn')
 }
 assert.equal(api.dueIds(true).length,0)
 const rows=api.clinicRanks()
 assert.equal(rows.length,result==='produce'?0:3)
 if(rows.length){
  api.go('course')
  w.openWorkshop('clinic')
  assert.equal(api.session.q.length,5)
  assert(api.session.q.every(id=>negatives.includes(id)))
 }
 day++
 api.go('review');click('#revBtn')
 assert.deepEqual([...api.session.q].sort(),[...negatives].sort())
 for(let i=0;i<6;i++){
  const st=api.session.state
  assert.equal(st.it.id,st.base.id)
  answer()
  if(i<5)click('#nextBtn')
 }
 assert.equal(api.dueIds(true).length,0)
 w.close()
}

// Equal totals, weak attempts first. Success on the other form must not defer practice.
for(const weak of ['questionPair','negativeGap']){
 boot()
 let day=1
 w.Date=class extends Date{constructor(...xs){super(...(xs.length?xs:[2026,4,day,12]))}}
 w.Math.random=()=>.42
 const tasks=[...api.ITEMS.values()].filter(it=>it.questionPair||it.negativeGap)
 const wrong=new Map([
  ['Are you tired? No, I am not.',"Do you tired? No, I’m not."],
  ['Do you work every day? Yes, I do.','Are you work every day? Yes, I do.'],
  ['Is he cooking now? No, he is not.',"Does he cooking now? No, he isn't."],
  ['I am not',"I don't"],['I do not eat','I am not eat'],['I am not working',"I don't working"]
 ])
 const ids=tasks.sort((a,b)=>Number(!!b[weak])-Number(!!a[weak])).map(x=>x.id)
 api.startSession({kind:'step',unit:'pcps',step:5,q:ids})
 for(let i=0;i<ids.length;i++){
  const it=api.session.state.it
  const bad=it[weak]&&wrong.get(it.ans[0])
  if(it[weak]&&!bad)click('.ruleHelp summary')
  answer(bad||undefined)
  if(i+1<ids.length)click('#nextBtn')
 }
 assert.equal(api.session.right,ids.length-3)
 const ranks=api.clinicRanks()
 assert.equal(ranks.length,3)
 assert.ok(ranks.every(x=>!x.wait&&x.it[weak]))
 assert.deepEqual([...ranks].flatMap(x=>x.h.map(a=>a.result)).sort(),[...Array(tasks.filter(it=>it[weak]).length-3).fill('help'),'miss','miss','miss'])
 api.go('course');w.openWorkshop('clinic')
 assert.equal(api.session.q.length,5)
 assert.ok(api.session.q.every(id=>api.ITEMS.get(id)[weak]))
 assert.equal(api.dueIds(true).length,0)
 day++;api.go('review');click('#revBtn')
 assert.deepEqual([...api.session.q].sort(),ids.sort())
 w.close()
}
