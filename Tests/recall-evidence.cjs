const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 const h=host(),{api,$,click,enter}=h
 await tick()
 const id='demo0',q=h.run('StoryShelf.books').find(b=>b.slug===id).questions[0]
 const open=()=>api.Studio.practiceText(id)
 const home=()=>{click('#lx-exit');api.Studio.home();assert(!$('#lx-readingNote'))}
 const progress=()=>api.S.prog[id]
 open();click('#lx-recall')
 enter('#lx-draft','Мой ответ')
 home();open();click('#lx-recall')
 assert.equal($('#lx-draft').value,'Мой ответ')
 click('#lx-compare')
 home();open();click('#lx-recall')
 assert($('.pr-yours').textContent.includes('Мой ответ'))
 assert($('.pr-result').textContent.includes(q.answer))
 assert($('.pr-result').textContent.includes(q.evidence))
 click('#lx-match');home()
 assert(!progress()?.practiceStats&&!progress()?.meaningFirst)
 open();click('#lx-mode-meaning')
 for(const item of progress().textPractice.queue){
  click('#lx-opt'+item.options.indexOf(item.answer));click('#lx-forward')
 }
 home();open()
 assert.equal(progress().meaningFirst.answers[q.line],'excluded')
 assert.equal(progress().practiceStats.correct,2)
 assert.equal(progress().practiceStats.assisted,1)
 assert(!progress().practiceErrors?.length)
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
