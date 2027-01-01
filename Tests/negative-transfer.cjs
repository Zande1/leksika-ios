const assert=require('node:assert/strict')
const load=require('./load.cjs')
const processId='clinic.pcps.a.3',stateId='pcps.43'
const ids=[processId,stateId]
for(const weak of ids){
 const {api:a,w,$}=load()
 a.S.sound=false
 w.Math.random=()=>.42
 let day=3
 w.Date=class extends Date{constructor(...args){super(...(args.length?args:[2026,4,day,12]))}}
 const code=weak===processId?'negProcess':'negState'
 const step=q=>a.startSession({kind:'step',unit:'pcps',step:5,q})
 function answer(value){
  const i=a.session.state.it
  $('#ans').value=value||i.ans[0]
  $('#ans').dispatchEvent(new w.Event('input',{bubbles:true}))
  $('#checkBtn').click()
 }
 step(ids.slice())
 for(let n=0;n<2;n++){
  const id=a.session.state.it.id
  answer(id!==weak?undefined:id===processId?"I don't working":"am not understand")
  if(!n)$('#nextBtn').click()
 }
 assert.equal(a.session.right,1)
 const due=a.S.items[weak].d
 const row=a.clinicRanks()[0]
 assert.equal(row.cause,code)
 assert.equal(row.miss,1)
 assert.equal(a.dueIds(true).length,0)
 const pool=a.clinicQueue([row],8)
 assert(pool.includes(weak)&&pool.length>=2)
 assert(pool.every(id=>w.negativeFocus(id)===code))
 a.go('course');w.openWorkshop('clinic')
 const newId=a.session.state.it.id
 assert.notEqual(newId,weak)
 assert.equal(w.negativeFocus(newId),code)
 answer()
 assert.equal(a.S.items[weak].d,due)
 assert(a.clinicRanks().some(x=>x.cause===code&&!x.wait))
 day++
 assert(a.dueIds(true).includes(weak))
 a.S.items['pcps.10']={r:1,w:0,b:1,d:a.addDays(5)}
 a.startSession({kind:'review',q:[weak]})
 assert.equal(a.session.state.it.id,weak)
 $('.ruleHelp summary').click();answer()
 const key=a.skillKey(a.ITEMS.get(weak))
 assert.equal(a.S.clinic[key].at(-1).result,'help')
 assert(a.clinicRanks().some(x=>x.id===weak))
 assert.equal(a.S.items[weak].b,0)
 day++
 step(['pcps.10']);answer()
 assert(a.dueIds(true).includes(weak))
 assert(a.clinicRanks().some(x=>x.id===weak&&!x.wait))
 a.startSession({kind:'review',q:[weak]});answer()
 assert(!a.dueIds(true).includes(weak))
 if(weak===processId){step([newId]);answer()}
 assert(!a.clinicRanks().some(x=>x.id===weak))
 assert.equal(a.Coach.detect(a.ITEMS.get(stateId),'understands'),undefined)
 const hits=a.Coach.scan("I don't working right now. I am not believe you.")
 assert.deepEqual(Array.from(hits,x=>x.fix),["I'm not working","I don't believe"])
 assert.equal(a.Coach.scan("I'm not like him. I'm not using the machine. I don't believe you.").length,0)
 w.close()
}
for(const code of ['negState','negProcess']){
 const {api:a,w}=load()
 a.Coach.train(code)
 assert(a.session.q.length&&a.session.q.every(id=>w.negativeFocus(id)===code))
 w.close()
}
