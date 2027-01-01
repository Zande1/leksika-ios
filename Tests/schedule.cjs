const assert=require('node:assert/strict'),{host}=require('./host.cjs'),fixture=require('./time-fixture.cjs')
const day=n=>+new Date(2026,4,1+n,12)
const word=(k,extra={})=>({k,w:k,tr:'пример',status:1,...extra})
function open(time,words,fsrs=false,saved){
 const t=fixture(time)
 const h=host({before:t.install,data:saved||{v:3,words:Object.fromEntries(words.map(w=>[w.k,w])),days:{},lessons:{demo0:{title:'A1',text:'I work at home.'}},kn:{},prog:{}},
  storage:{'lx-autospeak':false,'lx-dir':'en','lx-studio':{fsrs}}})
 h.run("view='cards';renderView()")
 return {...h,t,due:()=>[...h.run('dueKeys()')]}
}
async function boundary(){
 const four=+new Date(2026,4,2,4)
 const h=open(four-1000,[word('home',{status:3,last:day(-6),due:four})])
 assert(h.$('#startDue').disabled)
 h.t.advance(1100);await Promise.resolve()
 assert.deepEqual(h.due(),['home'])

 assert(!h.$('#startDue').disabled&&!h.$('#dueBadge').hidden)
 h.click('#startDue');assert.equal(h.api.session.cur.k,'home')
 h.close()
}
function list(){
 const h=open(day(0),[word('cat',{status:5,last:day(-60),due:day(0)}),word('work'),word('works'),word('dog',{last:day(-1),due:day(1)})])
 h.run("view='words';renderView()");h.click('[data-f=due]')
 const shown=()=>[...h.d.querySelectorAll('#wl .wrow')].map(x=>x.dataset.k).sort()

 assert.deepEqual(shown(),h.due().sort())
 h.api.dayRec().nw=20;h.run('renderWordList()')
 assert.deepEqual(shown(),['cat'])
 h.close()
}
function journey(fsrs){
 const words=[word('home',{status:3,last:day(-8),due:day(-1)}),word('cat',{status:5,last:day(-60),due:day(0)}),word('work'),word('works')]
 let saved,events=0,errors=0
 for(const n of [0,1,2,3,7,37]){
  const h=open(day(n),words,fsrs,saved)
  const {api,click,$}=h,keys=h.due()
  if(saved)for(const w of Object.values(saved.words)){
   if(w.due<=day(n)&&['cat','home'].includes(w.k))assert(keys.includes(w.k),w.k+' missing on day '+n)
  }
  if(n===37)assert(keys.includes('home'))
  assert.equal(new Set(keys).size,keys.length)
  assert(!(keys.includes('work')&&keys.includes('works')))
  assert.equal($('#startDue').disabled,!keys.length)
  if(keys.length)assert.equal(+$('#dueBadge').textContent,keys.length)
  assert.equal(+$('#view .big-num').textContent,keys.length)
  api.Studio.home()
  assert.equal(!!$('#lx-plan0'),!!keys.length,'cards plan day '+n)
  if(keys.length){
   click('#lx-plan0')
   click('#startDue')
   assert.deepEqual([...api.session.q].sort(),keys.sort())
   for(const _ of keys){
    const k=api.session.cur.k,old=api.S.words.get(k)
    const ok=!(k==='home'&&n===0||k==='home'&&n===37)
    const f=h.w.FSRS
    const expected=fsrs&&f.fsrs({request_retention:.9,enable_short_term:false}).next(old.memory||f.createEmptyCard(new h.w.Date()),new h.w.Date(),ok?3:1).card
    const c=api.session.cur
    if(c.mode==='choice')click('[data-o="'+c.opts.findIndex(o=>!!o.ok===ok)+'"]')
    else{click('#reveal');click('[data-r="'+Number(ok)+'"]')}
    const card=api.S.words.get(k)
    assert(Number.isFinite(card.interval)&&card.interval>=0&&Number.isFinite(card.due)&&card.due>day(n))
    assert.equal(card.last,day(n))
    if(fsrs){
     assert.equal(card.memory.reps,(old.memory?.reps||0)+1)
     if(ok)assert.equal(card.due,+expected.due)
    }
    if(!ok){errors++;assert.equal(card.due,day(n)+600000)}
    else if(!fsrs&&old.status===5)assert.equal(card.due,day(n)+120*86400000)
    else if(!fsrs)assert.equal(card.due,+new Date(2026,4,1+n+[0,1,3,7,14][card.status],4))
    click('#next');events++
   }
   click('#endS')
   assert.equal(api.dayRec().reviews,keys.length)
  }
  h.w.__flushState()
  saved=JSON.parse(h.w.localStorage.lx2)
  const reload=open(day(n),[],fsrs,saved)
  assert.deepEqual(reload.due(),h.due())
  for(const [k,w] of api.S.words){
   const restored=reload.api.S.words.get(k)
   assert.equal(restored.due,w.due)
   assert.equal(restored.memory?.reps,w.memory?.reps)
  }
  reload.close();h.close()
 }
 console.log({fsrs,events,errors})
}
async function run(){await boundary();list();journey(false);journey(true)}
run().catch(e=>{console.error(e);process.exit(1)})
