const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 const a=host(),b=host(),c=host({storage:{'lx-studio':{minutes:90,gap:0,profiles:{private:'keep'}}}})
 await tick()
 const prefs=h=>h.api.LS.get('lx-studio',{})
 async function copy(h){
  let blob
  h.w.URL.createObjectURL=x=>{blob=x;return 'blob:test'}
  h.w.HTMLAnchorElement.prototype.click=()=>{}
  h.run('exportJson()')
  return JSON.parse(await blob.text())
 }
 async function preview(h,data){
  const file={arrayBuffer:async()=>new TextEncoder().encode(JSON.stringify(data)).buffer}
  await h.$('#backupIn').onchange({target:{files:[file]}})
  return h.$('#backupPreview')
 }
 const snapshot=h=>JSON.stringify([h.w.localStorage,h.api.S.days,h.api.S.prog,[...h.api.S.words]])
 a.api.Studio.home()
 b.api.Studio.home()
 assert.equal((await copy(a)).practice.minutes,undefined)
 const day=a.api.S.days[a.api.today()]
 day.study.ms.read=66000
 const actual=a.w.LXStudy.summary().actual
 const due=a.run('dueKeys().join()')
 a.click('[data-goal="15"]')
 assert.equal(a.w.LXStudy.summary().minutes,15)
 assert.equal(a.w.LXStudy.summary().actual,actual)
 assert.equal(a.run('dueKeys().join()'),due)
 assert.equal(a.d.activeElement.dataset.goal,'15')
 assert.equal(prefs(a).gap,undefined)
 a.api.LS.set('lx-studio',{...prefs(a),gap:1.25,profiles:{key:'secret-test'},ai:'secret-test'})
 const d=await copy(a)
 assert(!JSON.stringify(d).includes('secret-test'))
 assert.deepEqual([d.practice.minutes,d.practice.gap],[15,1.25])
 const before=snapshot(b)
 for(const bad of [{minutes:0},{minutes:361},{minutes:1.5},{minutes:'15'},{gap:null},{gap:-1},{gap:5.1},{gap:'0'}]){
  assert(!await preview(b,{...d,practice:{...d.practice,...bad}}))
  assert.equal(snapshot(b),before)
 }
 const dialog=await preview(b,d)
 assert.match(dialog.textContent,/15 мин/)
 assert.match(dialog.textContent,/1.25 с/)
 b.click('#backupCancel')
 assert.equal(snapshot(b),before)
 for(const h of [b,c]){
  await preview(h,d);await h.$('#backupConfirm').onclick()
 }
 assert.deepEqual([b.w.LXStudy.summary().minutes,prefs(b).gap],[15,1.25])
 assert.deepEqual([c.w.LXStudy.summary().minutes,prefs(c).gap,prefs(c).profiles.private],[90,0,'keep'])
 assert.equal((await copy(c)).practice.gap,0)
 const reader=host()
 await tick()
 reader.api.openLesson('demo0')
 await tick()
 reader.click('[data-phrase-gap="1"]')
 assert.equal(prefs(reader).minutes,undefined)
 assert.equal(prefs(reader).gap,1)
 await preview(reader,d);await reader.$('#backupConfirm').onclick()
 assert.deepEqual([prefs(reader).minutes,prefs(reader).gap],[15,1])
 assert.deepEqual(reader.errors,[])
 reader.close()
 delete d.practice
 await preview(b,d);await b.$('#backupConfirm').onclick()
 assert.deepEqual([prefs(b).minutes,prefs(b).gap],[15,1.25])
 for(const h of [a,b,c]){assert.deepEqual(h.errors,[]);h.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
