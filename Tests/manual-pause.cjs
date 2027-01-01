const assert=require('node:assert/strict'),{host}=require('./host.cjs'),fixture=require('./time-fixture.cjs')
function open(prev){
 const t=fixture()
 const h=host({data:prev?.data,before(w){
  t.install(w)
  if(prev)Object.assign(w.sessionStorage,prev.tab)
 }})
 h.run("view='read';renderView()")
 return {...h,t,state:()=>h.$('#studyClock').dataset.state,elapsed:()=>h.w.LXStudy.elapsed(h.api.today(),'read')}
}
function reload(h){
 h.w.__flushState()
 const saved={data:JSON.parse(h.w.localStorage.lx2),tab:{...h.w.sessionStorage}}
 h.close()
 return open(saved)
}
let h=open()
assert.equal(h.state(),'idle')
h.t.event('pointerdown',h.w);h.t.advance(2500);h.click('#studyClock button')
assert.equal(h.elapsed(),2500)
h=reload(h)
assert.equal(h.state(),'manual')
h.t.event('pointerdown',h.w);h.t.hide(true);h.t.hide(false);h.t.advance(65000)
assert.equal(h.elapsed(),2500)
h.click('#studyClock button');h.t.advance(2000);h.w.LXStudy.flush()
assert.equal(h.elapsed(),4500)
h=reload(h);assert.equal(h.state(),'idle')
h.t.event('pointerdown',h.w);assert.equal(h.state(),'running')
h.close()
console.log('Manual pause, reload, explicit resume and idle recovery OK')
