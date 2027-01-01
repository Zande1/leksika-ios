const assert=require('node:assert/strict'),{host,tick}=require('./host.cjs')
const bank={k:'bank',w:'bank',lemma:'bank',tr:'банка',ctx:'I work at a bank.',status:5,interval:60,reps:8,last:123456,due:2100000000000,note:'PRIVATE'}
const light={k:'light',w:'light',tr:'свет',status:2,reps:1}
const data={v:3,words:{bank,light},kn:{},prog:{a:{pos:42}},lessons:{a:{title:'SECRET',text:'BOOK CONTENT'}},days:{}}
const file=d=>({arrayBuffer:async()=>new TextEncoder().encode(typeof d==='string'?d:JSON.stringify(d)).buffer})
async function run(){
 const h=host({data,storage:{'lx-studio':{key:'API_SECRET'}}})
 await tick()
 h.api.jump('settings')
 await tick()
 const {$,click,api}=h
 let blob
 h.w.URL.createObjectURL=b=>{blob=b;return 'blob:test'}
 h.w.HTMLAnchorElement.prototype.click=()=>{}
 click('#wordExport')
 const raw=await blob.text(),pack=JSON.parse(raw)
 assert.doesNotMatch(raw,/SECRET|PRIVATE|BOOK CONTENT|status|interval|reps|due|lessons/)
 assert.equal(pack.entries.length,2)
 const x=pack.entries.find(e=>e.id==='bank')
 assert.equal(x.context,bank.ctx)
 assert.equal(pack.entries.find(e=>e.id==='light').context,null)
 x.correction={translation:'банк',example:'The bank opens at nine.'}
 x.additional=[{translation:'берег',example:'We sat on the river bank.'},{translation:'ряд',example:'A bank of switches lit up.'}]
 const load=async d=>{
  const input=$('#wordFile')
  Object.defineProperty(input,'files',{value:[file(d)],configurable:true})
  await input.onchange()
  return $('#vocabReview')
 }
 const before=JSON.stringify([...api.S.words])
 for(const bad of ['{',{...pack,v:5},{...pack,entries:[x,x]},...[
  {id:'missing'},{current:'изменён'},{additional:[{translation:'берег',example:'<img src=x onerror=alert(1)>'}]},{correction:{translation:'тест',example:'Example',status:5}},{id:'__proto__'}
 ].map(p=>({...pack,entries:[{...x,...p}]}))]){
  assert(!await load(bad))
  assert.equal(JSON.stringify([...api.S.words]),before)
 }
 assert(await load(pack))
 assert($('#wordApply').disabled)
 assert.match($('#wordRows').textContent,/банка.*банк.*берег/)
 click('#wordCancel')
 assert.equal(JSON.stringify([...api.S.words]),before)
 await load(pack)
 const choices=h.d.querySelectorAll('#wordRows input')
 choices[0].click();choices[1].click()
 await $('#wordApply').onclick()
 assert.equal(api.S.words.size,3)
 const result=JSON.parse(h.w.localStorage.lx2)
 assert.deepEqual(result.words.bank,{...bank,tr:'банк',example:x.correction.example})
 const added=Object.values(result.words).find(w=>w.senseOf==='bank')
 assert.equal(added.ctx,x.additional[0].example)
 assert.equal(added.tr,'берег')
 assert.deepEqual([added.status,added.interval,added.reps],[1,0,0])
 assert.equal(await load(pack),null)
 assert.equal(api.S.words.size,3)
 h.run('exportJson()')
 const backup=JSON.parse(await blob.text())
 const b=host({data:{v:3,words:{},kn:{},prog:{},lessons:{},days:{}}})
 await tick()
 await b.$('#backupIn').onchange({target:{files:[file(backup)]}})
 await b.$('#backupConfirm').onclick()
 assert.deepEqual(JSON.parse(JSON.stringify(Object.fromEntries(b.api.S.words))),result.words)
 assert.equal(b.api.S.prog.a.pos,42)
 // Additions alone must also be idempotent: the source remains unchanged.
 const lightOnly=structuredClone(pack)
 lightOnly.entries=lightOnly.entries.filter(e=>e.id==='light')
 lightOnly.entries[0].additional=[{translation:'лёгкий',example:'This bag is light.'}]
 assert(await load(lightOnly))
 click('#wordRows input')
 await $('#wordApply').onclick()
 assert.equal(await load(lightOnly),null)
 assert.equal(h.run("senses('light').length"),2)
 // A file made before another edit must not replace that edit, even mid-preview.
 const stale=structuredClone(pack)
 const row=stale.entries.find(e=>e.id==='bank')
 Object.assign(row,{current:'банк',example:x.correction.example,additional:[],correction:{translation:'банк города',example:'The bank is closed.'}})
 assert(await load(stale))
 click('#wordRows input')
 api.saveWord({...api.S.words.get('bank'),tr:'местный банк'})
 await $('#wordApply').onclick()
 assert.equal(api.S.words.get('bank').tr,'местный банк')
 assert.deepEqual([...h.errors,...b.errors],[])
 b.close();h.close()
 // Simulate WKWebView messages, not the system share sheet or iOS file picker.
 const calls=[]
 const n=host({before(w){
  w.webkit={messageHandlers:{native:{postMessage({id,type,data:body}){
   calls.push({type,body})
   if(id)w.__nb(id,true,({load:{data,lessons:data.lessons,grammar:{}},voices:[],lemmas:[],serviceInfo:{keys:[],usage:[0,0]}})[type]??true)
  }}}}
 }})
 await tick()
 n.api.jump('settings')
 await tick()
 n.click('#wordExport')
 const share=calls.find(c=>c.type==='share').body
 assert.equal(JSON.parse(share.data).entries.length,2)
 assert(share.filename.endsWith('.json'))
 const input=n.$('#wordFile')
 Object.defineProperty(input,'files',{value:[file(pack)]})
 await input.onchange()
 n.d.querySelectorAll('#wordRows input').forEach(c=>c.click())
 await n.$('#wordApply').onclick()
 const saved=JSON.parse(calls.filter(c=>c.type==='save').at(-1).body)
 assert.equal(saved.words.bank.reps,8)
 assert.equal(Object.values(saved.words).filter(w=>w.senseOf==='bank').length,2)
 assert.deepEqual(n.errors,[])
 n.close()
 const many=Object.fromEntries(Array.from({length:31},(_,i)=>['item'+i,{k:'item'+i,w:'item'+i,tr:'слово'}]))
 const m=host({data:{...data,words:many}})
 await tick()
 m.api.jump('settings')
 await tick()
 m.w.URL.createObjectURL=b=>{blob=b;return 'blob:batch'}
 m.w.HTMLAnchorElement.prototype.click=()=>{}
 m.click('#wordExport')
 const first=JSON.parse(await blob.text()).entries
 assert.equal(first.length,30)
 m.$('#wordBatch').selectedIndex=1
 m.click('#wordExport')
 const last=JSON.parse(await blob.text()).entries
 assert.equal(last.length,1)
 assert.equal(new Set([...first,...last].map(e=>e.id)).size,31)
 m.close()
 console.log('Word review, backup, stale preview and mock native share/save OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
