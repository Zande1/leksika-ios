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
 seed(a,'demo0',['wrong','right'],1)
 seed(b,'demo0',['right',null,'right'],7)
 seed(a,'demo1',['wrong'],1)
 seed(b,'demo2',['right'],7)
 a.api.S.prog.demo2={pos:9}
 const A=await copy(a),B=await copy(b)
 for(const [h,other,local] of [[a,B,A],[b,A,B]]){
  await load(h,other)
  const p=h.api.S.prog
  const answers=p.demo0.meaningFirst.answers
  assert.equal(Object.keys(answers).length,3)
  assert.equal(answers[books[0].questions[0].line],h===a?'wrong':'right')
  assert.equal(p.demo0.pos,local.prog.demo0.pos)
  assert.equal(p.demo0.practiceStats.attempts,2)
  assert(p.demo1.meaningFirst&&p.demo2.meaningFirst)
  h.api.Studio.home()
  assert.equal(!!h.$('#lx-readingNote'),h===a)
  if(h===a)assert.match(h.$('#lx-readingNote').textContent,/Детали/)
  const snap=JSON.stringify(p)
  await load(h,other)
  assert.equal(JSON.stringify(p),snap)
  const bad=structuredClone(other)
  bad.prog.demo2.meaningFirst={slug:'demo2',answers:{unknown:'wrong',[books[2].questions[1].line]:'maybe'}}
  await load(h,bad)
  assert.equal(JSON.stringify(p),snap)
  if(h===a){
   // An imported clean text can confirm progress only with its own prior error set.
   for(const slug of ['lx-platform','lx-map']){
    const book=books.find(b=>b.slug===slug)
    const line=book.questions[slug==='lx-map'?0:1].line
    const data=structuredClone(A)
    data.lessons[slug]={text:book.text,title:book.title}
    data.prog[slug]={meaningFirst:{slug,answers:{[line]:'right'},after:{f:['demo0','demo1']}}}
    p[slug]={pos:5}
    await load(h,data);await load(h,data)
    assert.equal(p[slug].pos,5)
    h.api.Studio.home()
    assert.equal(!!h.$('#lx-readingNote'),slug==='lx-platform')
   }
  }
  h.close()
 }
}
run().catch(e=>{console.error(e);process.exit(1)})
