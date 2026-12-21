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
console.log(i,'tracked exercises,',total,'rules. Stable due order, 45 per day, two per rule and batched stats OK')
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
