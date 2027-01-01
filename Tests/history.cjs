const assert=require('node:assert/strict')
const {w,api,$,d}=require('./load.cjs')()
const {S,Coach,ITEMS,skillKey,trackable,dayKey,go,dueIds,clinicRanks}=api
let i=0,checked=0
S.clinic={}
for(const it of ITEMS.values()){
 if(it.test)continue
 S.items[it.id]={r:1,w:1,b:1,d:'2025-01-'+String(1+((++i*17)%27)).padStart(2,'0')}
 const key=skillKey(it)
 if(trackable(it)&&!S.clinic[key])S.clinic[key]=[{day:dayKey(),result:'miss',id:it.id}]
}
for(const it of ITEMS.values())for(const answer of it.ans){
 const phrase=['gap','mc'].includes(it.t)&&it.q.includes('___')?it.q.replace('___',answer):answer
 assert.equal(Coach.scan(phrase).length,0,it.id+' '+phrase)
 checked++
}
console.log('Reference answers without false alarms:',checked)
S.items.removed={d:'2020-01-01'}
const originalDue=()=>{
 const seen={}
 return Object.keys(S.items).filter(id=>ITEMS.has(id)&&S.items[id].d<=dayKey()).sort((a,b)=>S.items[a].d<S.items[b].d?-1:1)
 .filter(id=>{const k=skillKey(ITEMS.get(id));return (seen[k]=(seen[k]||0)+1)<=2}).slice(0,45)
}
assert.deepEqual([...dueIds()],originalDue())
const first=dueIds()[0]
S.items[first].d=api.addDays(7)
assert.deepEqual([...dueIds()],originalDue())
assert(!dueIds().includes(first))
const total=clinicRanks().length
assert(total>700)
go('stats')
const other=$('.otherRules')
assert(other);assert.equal(other.querySelectorAll(':scope > div').length,0)
other.open=true;other.ontoggle()
assert.equal(other.querySelectorAll(':scope > div').length,12)
let n=0
while($('#moreRules')&&n++<100)$('#moreRules').click()
assert.equal(other.querySelectorAll(':scope > div').length,total-3)
other.open=false;other.open=true;other.ontoggle()
assert.equal(other.querySelectorAll(':scope > div').length,total-3)
assert.equal(d.querySelectorAll('.clinic div details > div').length,0)
console.log(i,'tracked exercises,',total,'rules. Legacy due ordering, 45-item sample, two per rule and batched stats OK')
go('course');$('#ieltsBtn').click();$('#goWrite').click()
const txt=$('#wText');txt.value='A draft should survive an error.'
txt.dispatchEvent(new w.Event('input'))
$('#wInspect').click()
const store=w.Storage.prototype.setItem
w.Storage.prototype.setItem=()=>{throw new Error('simulated quota error')}
$('#saveSelf').click()
assert(!txt.readOnly);assert.equal(S.wcur.text,txt.value);assert.equal(S.mocks?.length||0,0)
w.Storage.prototype.setItem=store
$('#saveSelf').click()
assert(txt.readOnly);assert.equal(JSON.parse(w.localStorage.getItem('gr1')).mocks[0].text,txt.value)
w.close()
console.log('Quota failure, retained draft and retry OK')

// One fixed review across topics, without early practice or diagnostic padding.
{
 const load=require('./load.cjs')
 const h=load(),a=h.api,t=a.dayKey(),later=a.addDays(7)
 const mixed=['clinic.if1.a.0','clinic.requests.a.0','clinic.indq.c.0']
 const pool=[...mixed,...[...a.ITEMS.values()].filter(x=>!x.test&&x.t!=='dict'&&!mixed.includes(x.id)).map(x=>x.id)]
 for(const n of [0,1,3,10,16,46]){
  delete a.S.reviewRun
  a.S.items=Object.fromEntries(pool.slice(0,n+12).map((id,i)=>[id,{b:1,r:1,w:0,d:i<n?t:later}]))
  a.go('review')
  if(!n){
   assert(!h.$('#revBtn'));assert(h.$('#extraBtn'));h.$('#extraBtn').click()
   assert.equal(a.session.kind,'extra');assert(!a.S.reviewRun);continue
  }
  h.$('#revBtn').click()
  assert.deepEqual([...a.session.q].sort(),pool.slice(0,n).sort())
 }
 a.S.items=Object.fromEntries(mixed.map(id=>[id,{r:1,w:0,b:1,d:t}]))
 delete a.S.reviewRun
 a.go('review');h.$('#revBtn').click()
 function answer(h,bad=false){
  h.$('#ans').value=bad?'wrong':h.api.session.state.it.ans[0]
  h.$('#ans').dispatchEvent(new h.w.Event('input'))
  h.$('#checkBtn').click();h.$('#nextBtn').click()
 }
 answer(h,true)
 const saved=JSON.parse(h.w.localStorage.gr1),next=a.session.q[1]
 h.w.close()
 const r=load(saved);r.api.go('review');r.$('#revBtn').click()
 assert.equal(r.api.session.state.it.id,next)
 assert.equal(r.api.session.q.length,4)
 r.$('.ruleHelp summary').click();answer(r);answer(r);answer(r)
 assert.equal(r.api.S.items[next].b,1)
 assert(!r.api.S.reviewRun);assert(r.$('#doneBtn'))
 assert.match(r.$('#view').textContent,/Обязательная очередь завершена/)
 r.w.close()
 const z=load(saved);z.api.S.reviewRun.day=z.api.addDays(-1)
 z.api.go('review');z.$('#revBtn').click()
 assert.equal(z.api.session.q.length,2)
 z.w.close()
 console.log('Unified grammar review sizes, retries, hints, saved order and day expiry OK')
}

// Crossing 04:00 cannot credit unseen items on the same rule.
{
 const h=require('./load.cjs')(),a=h.api
 let hour=3
 h.w.Date=class extends Date{
  constructor(...args){super(...(args.length?args:[2026,0,2,hour,hour===3?59:0]))}
 }
 const ids=['be1.0','be1.1']
 assert.equal(a.skillKey(a.ITEMS.get(ids[0])),a.skillKey(a.ITEMS.get(ids[1])))
 ids.forEach((id,i)=>a.S.items[id]={r:1,w:0,b:1,d:a.addDays(i)})
 a.go('review');h.$('#revBtn').click()
 assert.deepEqual([...a.session.q],[ids[0]])
 hour=4
 const st=a.session.state
 if(st.mode==='mc')h.$('.opt[data-i="'+st.it.c+'"]').click()
 else{
  h.$('#ans').value=st.it.ans[0]
  h.$('#ans').dispatchEvent(new h.w.Event('input'))
 }
 h.$('#checkBtn').click();assert.equal(st.r.res,'ok');h.$('#nextBtn').click()
 assert.deepEqual([...a.dueIds(true)],[ids[1]])
 assert.match(h.$('#view').textContent,/Наступил срок новых заданий: 1/)
 h.w.close()
}
