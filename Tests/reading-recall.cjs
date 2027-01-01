const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 const h=host({storage:{'lx-autospeak':false}})
 const {click,api,$,enter}=h
 const books=h.run('StoryShelf.books')
 assert.equal(books.length,15)
 for(const book of books){
  const id=book.slug,qs=book.recall||book.questions
  assert.equal(qs.length,['lx-parcel','lx-screening','lx-trays','lx-picnic','lx-draft'].includes(id)?2:3)
  if(!api.S.lessons.has(id)){
   h.w.location.hash='library';await tick(50)
   click('[data-story="'+id+'"]')
  }else api.openLesson(id)
  await tick(50)
  const stats={attempts:11,correct:7,assisted:1}
  const practiceErrors=[{line:book.questions[0].line,k:'',kind:'meaning',open:true,step:0,due:api.today()}]
  api.S.prog[id]={...api.S.prog[id],pos:0,practiceStats:stats,practiceErrors}
  const due=()=>h.run('TextPractice').dueCount(api.S.prog[id])
  assert.equal(due(),1)
  const key='lx-reading-recall:'+id+':'+id
  const before=JSON.stringify(api.S.prog[id])
  click('#pagePractice');click('#lx-recall')
  for(const [i,q] of qs.entries()){
   const body=()=>$('#lx-studio').textContent
   assert(body().includes(q.line))
   const quotes=q.quotes||[q.evidence]
   assert(quotes.length&&!$('.pr-options'))
   for(const line of quotes)assert(book.lines.some(([en,ru])=>en===line&&ru))
   for(const s of [q.answer,...(q.options||[]),...quotes,q.why])assert(!body().includes(s))
   const draft=i===0?'Совсем другой ответ <b>':i===1?q.answer:''
   if(draft)enter('#lx-draft',draft)
   assert.equal(api.LS.get(key).qid,id+':'+i)
   assert.equal(api.LS.get(key).value,draft)
   if(!i){
    click('#lx-exit');h.w.sessionStorage.removeItem(key)
    click('#pagePractice');click('#lx-recall')
    assert.equal($('#lx-draft').value,draft)
   }
   click(draft?'#lx-compare':'#lx-unknown')
   for(const s of [draft,q.answer,...quotes,q.why])assert(body().includes(s))
   assert.equal(h.d.querySelectorAll('.pr-result .pr-translation').length,quotes.length)
   assert(!body().includes('Засчитано'))
   if(!i){click('#lx-back');click('#lx-recall');assert(body().includes(q.why))}
   click(i===1?'#lx-match':'#lx-missed')
  }
  assert.equal(h.d.querySelectorAll('.pr-review').length,qs.length-1)
  assert.equal(h.w.localStorage.getItem(key),null)
  click('#lx-toMenu')
  click('#lx-recall');enter('#lx-draft','Сброс');click('#lx-back')
  h.w.confirm=()=>false;click('#lx-discardRecall');await tick()
  assert.equal(api.LS.get(key).value,'Сброс')
  h.w.confirm=()=>true;click('#lx-discardRecall')
  assert.equal(h.w.localStorage.getItem(key),null)
  assert.equal(JSON.stringify(api.S.prog[id]),before)
  assert.equal(due(),1)
  assert($('#lx-fix-meaning'))
  click('#lx-recall');enter('#lx-draft','Начало')
  // Simulate completion or reset in a second tab.
  h.w.localStorage.removeItem(key)
  enter('#lx-draft','Устаревший ответ')
  assert.equal(h.w.localStorage.getItem(key),null)
  click('#lx-exit');click('#pagePractice')
  click('#lx-mode-meaning')
  assert.equal(h.d.querySelectorAll('.pr-options button').length,3)
  assert.equal(api.S.prog[id].textPractice.queue.length,book.questions.length)
  const p=JSON.stringify(api.S.prog[id].textPractice)
  click('#lx-back');assert($('#lx-recall').disabled)
  click('#lx-continue');assert.equal(JSON.stringify(api.S.prog[id].textPractice),p)
  click('#lx-exit')
 }
 assert.deepEqual(h.errors,[])
 h.close()
 console.log('40 recall prompts, draft, reveal, self-assessment, unchanged scores and regular session OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
