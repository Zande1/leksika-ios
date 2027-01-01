const assert=require('node:assert/strict'),{host}=require('./host.cjs')
const at=day=>Date.UTC(2026,4,1+day,12)
const k='black cat'
function open(data,day){
 return host({data,storage:{'lx-autospeak':false,'lx-dir':'en'},before(w){
  w.Date=class extends Date{
   constructor(...a){super(...(a.length?a:[at(day)]))}
   static now(){return at(day)}
  }
 }})
}
const h=open({v:3,words:{[k]:{k,w:k,tr:'чёрный кот',phrase:true,status:4,streak:1,reps:8,lapses:2,last:at(-10),due:at(0)}}},0)
h.api.renderCards()
for(const s of ['#startDue','#reveal','[data-r="1"]','#next','#endS'])h.click(s)
h.api.persistNow()
const saved=JSON.parse(h.w.localStorage.lx2),card=saved.words[k]
assert.deepEqual([card.status,card.interval,card.due,card.reps,card.lapses],[5,60,at(60),9,2])
assert(!card.memory)
const results=[]
for(const day of [59,60,365]){
 const g=open(saved,day)
 g.api.renderCards()
 results.push([day,g.run('dueKeys()').includes(k),!g.$('#startDue').disabled])
 assert.deepEqual(JSON.parse(JSON.stringify(g.api.S.words.get(k))),card)
 if(day===60&&!g.$('#startDue').disabled){
  g.click('#startDue')
  assert.equal(g.api.session.cur.k,k)
  g.click('#reveal');g.click('[data-r="1"]')
  const next=g.api.S.words.get(k)
  assert.deepEqual([next.interval,next.reps,next.lapses,next.due],[120,10,2,at(180)])
 }
 g.close()
}
console.log(results)
assert.deepEqual(results,[[59,false,false],[60,true,true],[365,true,true]])
// A 365-day interval is distinct from being overdue on day 365.
const annual=h.api.grade({...card,kint:240},true,true,at(0)).w
assert.equal(annual.interval,365)
h.close()
for(const day of [364,365]){
 const g=open({v:3,words:{[k]:annual,legacy:{...card,k:'legacy',due:0}}},day)
 assert.deepEqual([...g.run('dueKeys()')],day===365?[k]:[])
 g.close()
}
