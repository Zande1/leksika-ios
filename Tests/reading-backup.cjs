const assert=require('node:assert/strict'),{host,tick}=require('./host.cjs')
async function run(){
 const a=host(),b=host({data:{v:3,words:{},lessons:{},prog:{},kn:{},days:{}}})
 await tick()
 a.api.Studio.home()
 a.click('#lx-quickRead')
 a.enter('#lx-draft','первый')
 a.click('#lx-compare')
 a.click('#lx-match')
 a.enter('#lx-draft','второй')
 let blob
 a.w.URL.createObjectURL=o=>{blob=o;return 'blob:backup'}
 a.w.HTMLAnchorElement.prototype.click=()=>{}
 a.run('exportJson()')
 const copy=JSON.parse(await blob.text())
 const key='lx-reading-recall:demo0:demo0'
 const ref=JSON.parse(a.w.localStorage[key])
 assert.equal(ref.value,'второй')
 assert.ok(copy.practice.readingDrafts)
 const load=async drafts=>{
  const raw=JSON.stringify({...copy,practice:{...copy.practice,readingDrafts:drafts, 'lx-theme':'dark'}})
  await b.$('#backupIn').onchange({target:{files:[{arrayBuffer:async()=>new TextEncoder().encode(raw).buffer}]}})
  await b.$('#backupConfirm')?.onclick()
 }
 const rows=copy.practice.readingDrafts
 for(const bad of [null,{},[rows[0],rows[0]],...['qid','question','value','marks','shown','id'].map(k=>[{...rows[0],[k]:k==='value'?'x'.repeat(401):'wrong'}])]){
  await load(bad)
  assert.equal(b.api.S.lessons.size,0)
  assert.equal(b.w.localStorage.getItem(key),null)
  assert.equal(b.w.localStorage.getItem('lx-theme'),null)
 }
 await load(rows)
 assert.deepEqual(JSON.parse(b.w.localStorage[key]),ref)
 b.api.LS.set(key,{...ref,value:'местный'})
 await load(rows);await load(undefined)
 assert.equal(JSON.parse(b.w.localStorage[key]).value,'местный')
 a.close();b.close()
 console.log('Reading draft linkage, damaged fields, legacy and conflicts OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
