const {host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 const h=host({storage:{'lx-autospeak':false}})
 const {click,$,w,d,api,run:evalJS}=h
 const {StoryShelf,ReaderWords,ReaderText}=evalJS('({StoryShelf,ReaderWords,ReaderText})')
 assert.equal(StoryShelf.books.length,6)
 assert.equal(api.S.lessons.size,3)
 h.run("view='library';renderView()")
 assert($('#stories'));assert.equal(d.querySelectorAll('.storyLink').length,6)
 let lines=0,questions=0
 for(const book of StoryShelf.books){
  const index=ReaderText.index(book.text)
  assert.equal(index.pages.length,1)
  assert.equal(index.sentences.length,book.lines.length)
  for(const [i,line] of index.sentences.entries()){
   lines++
   const tr=StoryShelf.translation(line)
   assert.equal(book.lines[i][0],line)
   assert(tr&&/[а-я]/i.test(tr))
   assert.equal(book.lines[i][1],tr)
  }
  for(const word of ReaderWords.terms(book.text))assert(ReaderWords.get(word.key).tr,word.key)
  for(const q of book.questions){
   assert.equal(new Set(q.options).size,3)
   assert(q.options.includes(q.answer))
   assert(book.text.includes(q.evidence))
   assert(StoryShelf.translation(q.evidence));assert(q.why)
   questions++
  }
 }
 click('[data-story="lx-platform"]');await tick(50)
 assert.equal(api.S.lessons.size,4)
 assert.equal(api.view,'read')
 assert.equal(d.querySelectorAll('#text .sent-ru').length,10)
 assert(!$('#text').classList.contains('parallel'))
 click('#readBilingual');assert($('#text').classList.contains('parallel'))
 assert.equal($('#text .sent-ru').lang,'ru')
 assert.equal($('#text .sent').textContent.trim(),StoryShelf.books[3].lines[0][0])
 const end=$('#text .sent').querySelectorAll('.w').length
 const range=evalJS('rangeInfo('+(end-1)+','+end+')')
 assert(!/[а-я]/i.test(range.disp))
 click('#text [data-k="station"]')
 await tick()
 click('[data-act="senttr"]');await tick()
 assert($('#shDyn').textContent.includes('На станции я увидел'))
 click('[data-act="close"]')
 click('#readBilingual');click('[data-rs="lx-onesent"]')
 click('#oTr');assert($('#oTrText').textContent.includes('Мельбурне'))
 click('#oNext');assert.equal($('#oTrText').textContent,'')
 click('[data-rs="lx-listen1st"]')
 assert($('#readBilingual').disabled)
 assert(!$('#text').classList.contains('parallel'))
 click('#hideShow');assert(!$('#readBilingual').disabled)
 click('[data-rs="lx-onesent"]')
 click('#pagePractice');click('#lx-mode-meaning')
 const state=()=>api.S.prog['lx-platform'].textPractice
 for(let i=0;i<3;i++){
  const q=state().queue[i]
  const right=q.options.indexOf(q.answer)
  click('#lx-opt'+(i===0?(right+1)%3:right))
  assert.equal($('.pr-line').textContent,q.evidence)
  assert($('.pr-result').textContent.includes(q.why))
  assert.equal($('.pr-translation').textContent,StoryShelf.translation(q.evidence))
  click('#lx-forward')
 }
 assert($('.pr-total').textContent.includes('2 из 3'))
 click('#lx-toText')
 h.click('[data-go="library"]');await tick(50)
 click('[data-story="lx-platform"]');await tick(50)
 assert.equal(api.S.lessons.size,4)
 assert.equal(StoryShelf.translation('My own unpublished chapter.'),'')
 assert.deepEqual(h.errors,[]);h.close()
 console.log('6 graded readings, '+lines+' aligned translations, '+questions+' comprehension questions, parallel layout controls and first-attempt scores OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
