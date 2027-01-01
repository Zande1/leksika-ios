const assert=require('node:assert/strict'),load=require('./load.cjs'),{host}=require('./host.cjs')
const g=load(),h=host(),{S,Prepositions:P,dayKey}=g.api
const key='when.0',card=P.bank.get(key)
const stamp=n=>new Date(2026,0,10+n,12).getTime()
const date=n=>dayKey(new Date(stamp(n)))
let day=0
g.w.Date=class extends Date{constructor(...args){super(...(args.length?args:[stamp(day)]))}}
const plan=h.run('StudyInsights')
S.preps={stats:{},runs:{}}
h.w.__NATIVE_GRAMMAR={preps:S.preps}
const signal=n=>plan.focus({due:0},stamp(n))?.key
const stat=()=>S.preps.stats[key]
function reply(n,ok,manual=false){
 day=n
 if(manual){
  S.preps.runs.when={q:[key],i:0,answers:[]}
  S.preps.last='when';g.api.go('preps','drill')
 }else P.review()
 const run=S.preps.runs[S.preps.last]
 assert.equal(run.q[run.i],key)
 const btn=[...g.d.querySelectorAll('[data-pp-opt]')].find(b=>(b.textContent===card.answer)===ok)
 btn.click();btn.click();g.$('#ppNext').click()
}
try{
 reply(0,true,true)
 for(const n of [1,3,7,20])assert.equal(signal(n),'preps')
 reply(1,true)
 assert.equal(stat().due,date(4))
 reply(3,true,true)
 assert.equal(stat().due,date(4),'early practice must preserve the due date')
 assert.equal(stat().streak,2)
 reply(4,true)
 assert.equal(stat().due,date(11))
 assert.notEqual(signal(7),'preps')
 assert.equal(signal(11),'preps')
 reply(11,true)
 assert.equal(stat().due,date(25))
 reply(20,false,true)
 assert.equal(stat().streak,0)
 assert.equal(stat().due,date(21))
 reply(20,false)
 reply(20,true)
 assert.equal(S.days[date(20)].n,1);assert.equal(S.days[date(20)].ok,0)
 assert.notEqual(signal(20),'preps')
 assert.equal(signal(21),'preps')
 S.preps.runs.mix={q:['where.0'],i:0,answers:[]}
 S.preps.last='mix'
 reply(21,false)
 assert.equal(S.preps.runs.mix.i,0)
 reply(22,true)
 assert.equal(stat().due,date(23))
 assert.deepEqual(h.errors,[])
 reply(30,true)
 assert.equal(stat().due,date(33))
 day=33;P.review();g.$('#ppHint').click()
 const reload=load(JSON.parse(g.w.localStorage.getItem('gr1')))
 try{
  const at=m=>new Date(2026,0,10+34,3,m).getTime()
  let time=at(59)
  reload.w.Date=class extends Date{constructor(...args){super(...(args.length?args:[time]))}}
  reload.api.go('preps','drill')
  assert(!reload.$('#ppHint'))
  const b=[...reload.d.querySelectorAll('[data-pp-opt]')].find(x=>x.textContent===card.answer)
  b.click();b.click()
  const saved=reload.api.S
  assert.equal(saved.days[date(33)].n,1)
  assert.equal(saved.days[date(33)].ok,0)
  assert.equal(saved.preps.stats[key].due,date(34))
  assert.equal(saved.preps.stats[key].streak,0)
  reload.$('#ppNext').click()
  reload.api.go('preps')
  assert(!reload.$('#ppDue'))
  time=at(60);reload.api.render()
  assert(reload.$('#ppDue'))
 }finally{reload.w.close()}
 console.log('Days 1/3/7/20, early practice, 1→3→7 intervals, forgetting, retries and unrelated checkpoint OK')
}finally{g.w.close();h.close()}
