const assert=require('node:assert/strict')
const load=require('./load.cjs'),{host,tick}=require('./host.cjs')
let h=load(),errors=[]
function watch(){h.w.addEventListener('error',e=>errors.push(String(e.error)))}
const $=q=>h.$(q),click=q=>{const b=$(q);assert(b&&!b.disabled,'Expected '+q);b.click()}
const model=()=>h.api.S.placement
const current=()=>h.api.ITEMS.get(model().run.q[model().run.answers.length])
function answer(correct=true){
 const it=current()
 if(it.t==='gap'){
  $('#levelText').value=correct?it.ans[0]:'<img src=x onerror=alert()>'
  $('#levelText').dispatchEvent(new h.w.Event('input'))
  $('#levelForm').dispatchEvent(new h.w.Event('submit',{cancelable:true}))
 }else{
  const c=correct?it.c:(it.c+1)%it.o.length
  const b=$('[data-check-choice="'+c+'"]');b.click();b.click()
 }
}
function reload(){
 h.api.saveNow()
 const saved=JSON.parse(h.w.localStorage.getItem('gr1'))
 h.w.close();h=load(saved);watch()
}
function exam(){
 watch()
 const ids=h.api.Placement.outline.flat(2)
 assert.equal(ids.length,60);assert.equal(new Set(ids).size,60)
 for(const id of ids){
  const it=h.api.ITEMS.get(id)
  assert(it&&['gap','mc'].includes(it.t),id)
  assert.equal(it.q.match(/___/g)?.length,1,id)
  assert(h.api.UNITS.find(u=>u.id===it.u)?.rules[it.rule]?.ru,id)
  if(it.t==='gap')for(const a of it.ans)assert.equal(h.api.courseCheck(it,a).res,'ok',id)
  if(it.t==='mc')assert.equal(new Set(it.o).size,it.o.length)
 }
 click('#placementBtn');assert($('#courseBar').hidden);click('#levelStart')
 assert(h.api.Placement.active())
 const level=h.api.S.lv
 let guard=0
 while(current().t==='mc'&&++guard<5)answer()
 assert($('#levelText'))
 $('#levelText').value='partial'
 $('#levelText').dispatchEvent(new h.w.Event('input'))
 const id=current().id
 reload()
 assert($('#placementBtn').textContent.includes('Продолжить'))
 click('#placementBtn');click('#levelStart')
 assert.equal(current().id,id);assert.equal($('#levelText').value,'partial')
 answer(false)
 while(model().run&&model().run.answers.length<5)answer()
 assert.equal(model().run.answers.length,5)
 assert(h.$('.ppLegend').textContent.includes('A2'))
 for(let i=0;i<5;i++)click('#levelSkip')
 assert(!model().run);assert.equal(model().result.level,'A1')
 assert.equal(model().result.answers.length,10)
 assert.equal(h.d.querySelectorAll('.levelAnswer').length,6)
 assert.equal(h.d.querySelectorAll('.levelAnswer img').length,0)
 assert(h.$('#view').textContent.includes('<img src=x'))
 assert.equal(h.api.S.lv,level)
 assert(!h.api.Placement.active())
 assert.equal(Object.keys(h.api.S.items).length,0)
 assert.equal(Object.keys(h.api.S.steps).length,0)
 click('#backBtn');click('#levelStart')
 for(let i=0;i<5;i++)click('#levelSkip')
 assert.equal(model().result.level,'')
 assert($('#view').textContent.includes('Начни с основ A1'))
 let seen=new Set()
 for(let n=0;n<2;n++){
  click('#levelBack');click('#levelStart')
  const q=model().run.q
  for(let i=0;i<30;i++){
   assert.equal(current().id,q[i]);assert(!seen.has(q[i]));seen.add(q[i]);answer()
  }
  assert.equal(model().result.level,'C2')
  assert.equal(h.d.querySelectorAll('.levelGrid .passed').length,6)
  assert(!$('.levelAnswer'))
 }
 assert.equal(seen.size,60)
 assert.equal(h.api.S.lv,level)
 click('#levelCourse');assert.equal(h.api.S.lv,'e')
 assert.equal(Object.keys(h.api.S.tests).length,0)
 reload();click('#placementBtn');assert($('#levelCourse'))
 h.api.go('settings');click('#reset');click('#reset')
 assert(!model());assert.deepEqual(errors,[])
}
async function hostCheck(){
 const app=host({storage:{gr1:{items:{},steps:{},placement:{result:{level:'B2'}}}}})
 try{
  app.api.jump('progress');await tick()
  assert(app.$('#grammarLevel').textContent.includes('Блок B2'))
  app.click('#grammarLevel');await tick()
  assert.equal(app.api.view,'grammar')
  const f=app.$('#gramLayer iframe')
  let target;f.contentWindow.openWorkshop=t=>target=t;f.dispatchEvent(new app.w.Event('load'))
  assert.equal(target,'level');assert.deepEqual(app.errors,[])
 }finally{app.close()}
}
try{exam()}finally{h.w.close()}
hostCheck().then(()=>console.log('Grammar placement A1–C2: 60 exercises, block thresholds, stopping, drafts, retry forms, safe review, course and progress links and isolation OK')).catch(e=>{console.error(e);process.exit(1)})
