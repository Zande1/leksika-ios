const {host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 const a=host(),b=host()
 await tick()
 const books=a.run('StoryShelf.books')
 function seed(h,id,choices,date){
  const book=books.find(x=>x.slug===id)
  const answers=Object.fromEntries(book.questions.flatMap(({line},i)=>choices[i]?[[line,choices[i]]]:[]))
  h.api.S.prog[id]={pos:date,practiceStats:{attempts:Object.keys(answers).length},meaningFirst:{slug:id,answers},
   practiceErrors:[{kind:'meaning',line:book.questions[0].line,last:'2026-01-0'+date,open:false}]}
 }
 async function copy(h){
  let blob
  h.w.URL.createObjectURL=o=>{blob=o;return 'blob:backup'}
  h.w.HTMLAnchorElement.prototype.click=()=>{}
  h.run('exportJson()')
  return JSON.parse(await blob.text())
 }
 async function load(h,data){
  const file={arrayBuffer:async()=>new TextEncoder().encode(JSON.stringify(data)).buffer}
  await h.$('#backupIn').onchange({target:{files:[file]}})
  await h.$('#backupConfirm')?.onclick()
 }
 const c=host()
 await tick()
 const audio=(h,id,result,after)=>h.api.LS.set('lx-listen-first-'+id,{result,replay:false,after})
 for(const [i,h] of [a,b,c].entries()){
  const conflict=i===1?'right':'wrong'
  seed(h,'demo0',[conflict,i===0?'right':null,i===1?'excluded':null],i+1)
  seed(h,'demo1',['wrong'],i+1)
  audio(h,'time',conflict)
  audio(h,'bus','wrong')
  audio(h,['key','shirt','tour'][i],'right')
 }
 for(const slug of ['lx-platform','lx-map']){
  const book=books.find(x=>x.slug===slug)
  a.api.S.lessons.set(slug,{text:book.text,title:book.title})
  seed(a,slug,slug==='lx-map'?['right']:[null,'right'],1)
  a.api.S.prog[slug].meaningFirst.after={f:['demo0','demo1']}
 }
 for(const id of ['bike','locker'])audio(a,id,'right',['time','bus'])
 const plan=h=>{
  h.api.Studio.home()
  return [!!h.$('#lx-readingNote'),h.$('#lx-listeningNote').textContent.includes('Деталь')]
 }
 for(const [src,dst,expected] of [[a,b,false],[b,c,true],[c,a,false],[a,c,true],[c,b,false],[b,a,false]]){
  const data=await copy(src)
  const own=dst.api.S.prog.demo0.meaningFirst.answers[books[0].questions[0].line]
  let snapshot
  for(let i=0;i<2;i++){
   await load(dst,data)
   assert.equal(dst.api.S.prog.demo0.meaningFirst.answers[books[0].questions[0].line],own)
   assert.equal(dst.api.LS.get('lx-listen-first-time').result,own)
   assert.deepEqual(plan(dst),[expected,expected||dst===b])
   const current=JSON.stringify([dst.api.S.prog,dst.run('portablePractice()')])
   if(i)assert.equal(current,snapshot)
   snapshot=current
  }
 }
 for(const h of [a,b,c]){
  for(const id of ['key','shirt','tour'])assert.equal(h.api.LS.get('lx-listen-first-'+id).result,'right')
  assert.equal(Object.keys(h.api.S.prog.demo0.meaningFirst.answers).length,3)
 }
 // Aggregate scores and unknown questions do not verify the sender's snapshot.
 const damaged=await copy(a)
 damaged.prog.demo0.meaningFirst.answers={unknown:'wrong'}
 delete damaged.practice['lx-listen-first-time']
 const d=host()
 await tick()
 seed(d,'demo0',['wrong'],9)
 audio(d,'time','wrong')
 await load(d,damaged)
 assert.deepEqual(plan(d),[true,true])
 for(const h of [a,b,c,d])h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
