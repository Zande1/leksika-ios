const {host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 const a=host(),b=host()
 await tick()
 const id='demo0'
 async function quiz(h,bad){
  h.api.Studio.practiceText(id);h.click('#lx-mode-meaning')
  const p=h.api.S.prog[id].textPractice
  for(const q of p.queue){
   h.click('#lx-opt'+(q.options.indexOf(q.answer)+Number(q.line===bad))%3)
   h.click('#lx-forward')
  }
 }
 const line=a.run('StoryShelf.books[0].questions[0].line')
 await quiz(a,line)
 let blob
 a.w.URL.createObjectURL=o=>{blob=o;return 'blob:backup'}
 a.w.HTMLAnchorElement.prototype.click=()=>{}
 a.run('exportJson()')
 const copy=JSON.parse(await blob.text())
 const first=copy.prog[id].meaningFirst
 assert.equal(first.answers[line],'wrong')
 delete first.answers[line]
 first.answers['unknown question']='wrong'
 const file={arrayBuffer:async()=>new TextEncoder().encode(JSON.stringify(copy)).buffer}
 await b.$('#backupIn').onchange({target:{files:[file]}})
 await b.$('#backupConfirm')?.onclick()
 assert(b.api.S.prog[id].practiceErrors.some(e=>e.line===line))
 await quiz(b,null)
 assert.equal(b.api.S.prog[id].meaningFirst.answers[line],'excluded','repeat replaced missing first choice')
 a.close();b.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
