const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs'),load=require('./load.cjs')
async function verify(){
 const h=host(),g=load()
 try{
  const I=h.run('StudyInsights'),d=h.api.today(),days=h.api.S.days
  const gr=h.w.__NATIVE_GRAMMAR={days:{},clinic:{}}
  const p={usable:5,hasWords:true,hasLesson:true,due:0}
  const f=(extra={})=>I.focus({...p,...extra})?.key
  const ago=n=>h.run('today(new Date(dayStart(Date.now(),-'+n+')))')
  for(const k of Object.keys(days))delete days[k]
  assert.equal(f(),'level')
  days[d]={checks:{write:[0,2]}}
  assert.equal(f(),undefined)
  days[d].checks={read:[98,100],write:[3,12]}
  assert.equal(f(),'write')
  days[d].checks={read:[950,1000],hear:[200,1000]}
  assert.equal(f(),'hear')
  days[ago(8)]={checks:{write:[1,50]}}
  days[d].checks={write:[10,10],read:[3,9]}
  assert.equal(f(),'read')
  delete days[ago(8)]
  days[d].checks={}
  days[ago(20)]={checks:{write:[1,12]}}
  assert.equal(f(),'recall');assert.equal(f({due:3}),'cards')
  assert.notEqual(f({usable:0}),'recall')
  delete days[ago(20)]
  const ids=['ps1.0','ps1.1']
  const hist=gr.clinic['ps1.a']=ids.map(id=>({id,day:d,result:'miss'}))
  h.api.S.words.clear()
  h.api.LS.set('lx-newcap',0)
  for(let i=0;i<1000;i++){
   const k='example'+i
   h.api.S.words.set(k,{k,tr:'пример',status:1,solo:true})
  }
  assert.equal(h.run('dueKeys().length'),1000)
  const before=JSON.stringify(gr)
  assert.equal(f(),'clinic')
  h.api.jump('practice');await tick()
  assert.equal(h.$('#lx-focus').dataset.key,'clinic')
  h.click('#lx-focus');await tick()
  const frame=h.$('#gramLayer iframe')
  let route
  frame.contentWindow.openWorkshop=k=>route=k
  frame.dispatchEvent(new h.w.Event('load'))
  assert.equal(route,'clinic')
  assert.equal(JSON.stringify(gr),before)
  const a=g.api
  a.S.clinic=JSON.parse(JSON.stringify(gr.clinic))
  g.w.openWorkshop(route)
  assert(a.session.q.length>0&&a.session.q.length<=5)
  for(const id of a.session.q){
   assert(!ids.includes(id));assert.equal(a.skillKey(a.ITEMS.get(id)),'ps1.a')
   assert.notEqual(a.ITEMS.get(id).t,'mc')
  }
  hist.push({id:'ps1.2',day:d,result:'produce'},{id:'ps1.3',day:d,result:'pick'})
  gr.days[d]={n:10,ok:2}
  assert.equal(f(),undefined)
  for(const r of hist)r.day=ago(1)
  assert.equal(f(),'clinic')
  hist.push({id:'ps1.4',day:d,result:'produce'})
  delete gr.days[d];assert.notEqual(f(),'clinic')
  a.go('course')
  g.$('#placementBtn').click();g.$('#levelStart').click()
  for(let i=0;i<5;i++)g.$('#levelSkip').click()
  assert(g.$('#view').textContent.includes('Данных для оценки пока нет'))
  const result=a.S.placement.result,prior=result.answers.map(r=>r.id)
  const keys=prior.map(id=>a.skillKey(a.ITEMS.get(id)))
  g.$('#levelPractice').click()
  assert.equal(a.session.kind,'clinic')
  assert(a.session.q.length>0&&a.session.q.length<=5)
  for(const id of a.session.q){
   const it=a.ITEMS.get(id)
   assert(!it.test&&!prior.includes(id)&&keys.includes(a.skillKey(it)))
  }
  assert.equal(a.S.placement.result,result)
  const saved=a.session.q.slice()
  a.S.clinicRun={q:saved,i:1,total:saved.length,right:1,wrong:0,typos:0,tried:[saved[0]],shownIds:[saved[0]],again:{}}
  a.go('course');g.w.openWorkshop('clinic')
  assert.equal(a.session.i,1)
  assert.deepEqual(a.session.q,saved)
  delete a.S.clinicRun
  a.go('level','result')
  g.$('#levelBack').click();g.$('#levelStart').click()
  const run=a.S.placement.run
  for(let i=0;i<5;i++){
   const it=a.ITEMS.get(run.q[i])
   if(it.t==='mc')g.$('[data-check-choice="'+it.c+'"]').click()
   else{
    g.$('#levelText').value=it.ans[0]
    g.$('#levelForm').dispatchEvent(new g.w.Event('submit',{cancelable:true}))
   }
  }
  for(let i=0;i<5;i++)g.$('#levelSkip').click()
  const a2=a.S.placement.result.answers.slice(5).map(row=>a.skillKey(a.ITEMS.get(row.id)))
  assert.equal(a2.length,5)
  g.$('#levelPractice').click()
  assert(a.session.q.every(id=>a2.includes(a.skillKey(a.ITEMS.get(id)))))

  assert.deepEqual(h.errors,[])
  console.log('Focus: sample sizes, recent recovery, break, due cards, clinic route, delayed retrieval and new A1 exercises OK')
 }finally{h.close();g.w.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
