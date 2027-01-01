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
 const key='lx-reading-shown:demo0:0'
 const draft='lx-reading-recall:demo0:demo0'
 const q=a.run('StoryShelf.books').find(x=>x.slug==='demo0').questions[0]
 const load=async data=>{
  const bytes=new TextEncoder().encode(JSON.stringify(data))
  await b.$('#backupIn').onchange({target:{files:[{arrayBuffer:async()=>bytes.buffer}]}})
  await b.$('#backupConfirm').onclick()
 }
 await load(copy)
 assert.equal(b.api.LS.get(key),q.line)
 assert.equal(b.api.LS.get(draft).value,'второй')
 b.api.LS.set('lx-theme','dark')
 const old=structuredClone(copy)
 delete old.practice[key]
 await load(old)
 assert.equal(b.api.LS.get(key),q.line)
 assert.equal(b.api.LS.get('lx-theme'),'dark')
 b.api.Studio.practiceText('demo0');b.click('#lx-mode-meaning')
 const prog=()=>b.api.S.prog.demo0
 for(const item of prog().textPractice.queue){
  b.click('#lx-opt'+item.options.indexOf(item.answer));b.click('#lx-forward')
 }
 assert.equal(prog().meaningFirst.answers[q.line],'excluded')
 assert.equal(prog().practiceStats.correct,2)
 assert.equal(prog().practiceStats.assisted,1)
 assert.equal(b.api.LS.get(draft).value,'второй')
 a.close();b.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
