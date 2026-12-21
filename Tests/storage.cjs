const assert=require('node:assert/strict'),{host,tick}=require('./host.cjs')
async function run(){
 const h=host({storage:{'lx-autospeak':false}})
 const {api,w,run,$,click}=h
 const saved=()=>JSON.parse(w.localStorage.getItem('lx2'))
 async function compare(){
  assert.equal(await api.persistNow(),true)
  const expected=run("JSON.stringify({v:3,words:Object.fromEntries(S.words),kn:Object.fromEntries(S.kn),lessons:Object.fromEntries(S.lessons),prog:S.prog,days:S.days,reviewSession:sessionData()})")
  assert.deepEqual(saved(),JSON.parse(expected))
 }
 await compare()
 api.saveWord({k:'sydney',tr:'Сидней, Большой Сидней, Австралия, город',status:2})
 const word={k:'<line>"\\\n',tr:'Образец "слова" \u2028 🌿',status:1,ctx:"A test\nsecond line",skills:{hear:[1,2]},memory:{due:new Date(123456789)}}
 api.saveWord(word)
 w.word=word
 api.setKn(['a"b','__proto__','constructor','one two'],1)
 await compare()
 await run("putLesson('demo2',{title:'New name',text:'An edited text.'})")
 await run("putLesson('second',{title:'Second',text:'Text\\n\\nText again.'})")
 await compare()
 run("dropLesson('demo0');removeWord(word.k);setProg('second',{pos:1,bookmarks:[1]});")
 await compare()
 for(let i=0;i<100;i++){
  const k='w'+(i%14);w.id=k
  if(i%5===0)run('removeWord(id)')
  else api.saveWord({k,tr:'вариант '+i,w:k,status:1,ctx:'A word with / \n \\ '+i})
  api.setKn(['term'+(i%9)],i%3)
  if(i%4===1)await compare()
 }
 await compare()
 run("view='cards';renderView()")
 api.startSession(['team','tool'],false)
 await compare()
 const prior=w.localStorage.getItem('lx2')
 const real=w.Storage.prototype.setItem
 w.Storage.prototype.setItem=function(k,v){if(k==='lx2')throw new w.DOMException('Full','QuotaExceededError');return real.call(this,k,v)}
 api.saveWord({...word,tr:'Последняя версия'})
 await run("putLesson('new',{title:'Новая глава',text:'A chapter waiting to be saved.'})")
 assert.equal(await api.persistNow(),false)
 assert.equal(w.localStorage.getItem('lx2'),prior)
 assert($('#saveAlert'));assert($('#safeExport'))
 assert.equal(await api.persistNow(),false)
 assert.equal(h.d.querySelectorAll('#saveAlert').length,1)
 let blob
 w.URL.createObjectURL=o=>{blob=o;return 'blob:export'}
 w.HTMLAnchorElement.prototype.click=()=>{}
 click('#safeExport')
 const emergency=JSON.parse(await blob.text())
 assert.equal(emergency.words[word.k].tr,'Последняя версия')
 assert.equal(emergency.lessons.new.title,'Новая глава')
 w.Storage.prototype.setItem=real
 click('#saveRetry');await tick()
 assert(!$('#saveAlert'))
 await compare()
 const after=saved()
 assert.equal(after.words[word.k].tr,'Последняя версия')
 assert.equal(after.lessons.new.text,'A chapter waiting to be saved.')
 assert.deepEqual(h.errors,[])
 h.close()
 const next=host({data:after})
 assert.equal(next.api.S.words.get(word.k).tr,'Последняя версия')
 assert.deepEqual([...next.api.session.q],after.reviewSession.q)
 assert.equal(next.api.S.prog.second.pos,1)
 assert.equal(next.api.S.words.get('sydney').tr,'Сидней, Большой Сидней, Австралия, город')
 assert.equal(next.api.S.lessons.get('new').title,'Новая глава')
 next.close()
 console.log('Compatible browser records, mixed edits, quota recovery, emergency download and active cards OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
