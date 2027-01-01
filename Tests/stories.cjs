const {host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 const h=host({storage:{'lx-autospeak':false}})
 const {click,$,w,d,api,run:evalJS}=h
 const {StoryShelf,ReaderWords,ReaderText}=evalJS('({StoryShelf,ReaderWords,ReaderText})')
 assert.equal(StoryShelf.books.length,15)
 assert.equal(api.S.lessons.size,3)
 h.run("view='library';renderView()")
 assert($('#stories'));assert.equal(d.querySelectorAll('.storyLink').length,15)
 assert.equal(new Set(StoryShelf.books.map(b=>b.slug)).size,15)
 assert.deepEqual([...StoryShelf.books].map(b=>b.level),['A1','A1','A2','A2','A2','A2','B1','B1','B1','B2','A2','B1','A2','A2','B1'])
 assert.match($('#stories summary').textContent,/15 историй/)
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
 assert.equal(questions,47)
 for(const [slug,count] of [['lx-coat',3],['lx-map',3],['lx-recording',4],['lx-bakery',4]]){
  const book=StoryShelf.books.find(b=>b.slug===slug)
  assert.equal(book.questions.length,count)
  assert.equal(StoryShelf.forText(book.text),book)
 }
 for(const [k,tr] of [['mine','моё'],['turn left','налево'],['drop of water','капля воды'],['in all','всего']])
  assert(ReaderWords.get(k).tr.includes(tr),k)
 const third=slug=>StoryShelf.books.find(b=>b.slug===slug).questions[2]
 const tool=third('demo0'),confidence=third('demo2')
 assert(tool.evidence.includes('broken tool')&&tool.why.includes('We replace it together'))
 assert(confidence.options.every(x=>/уверен|устал|волнова/.test(x)))
 assert.match(confidence.why,/tired/)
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
 let missed
 const state=()=>api.S.prog['lx-platform'].textPractice
 for(let i=0;i<3;i++){
  const q=state().queue[i]
  if(!i)missed=q
  assert(!$('.pr-result')&&!$('.pr-line')&&!$('#lx-studio').textContent.includes(q.why))
  const right=q.options.indexOf(q.answer)
  click('#lx-opt'+(i===0?(right+1)%3:right))
  assert.equal($('.pr-prompt').textContent,q.line)
  assert.equal($('.pr-line').textContent,q.evidence)
  assert($('.pr-result').textContent.includes(q.why))
  assert.equal($('.pr-translation').textContent,StoryShelf.translation(q.evidence))
  click('#lx-forward')
 }
 assert($('.pr-total').textContent.includes('2 из 3'))
 assert.equal(d.querySelectorAll('.pr-review').length,1)
 assert(!$('.pr-review').open)
 assert.equal($('.pr-review summary').textContent,missed.line)
 click('.pr-review summary')
 assert($('.pr-review').open)
 assert($('.pr-review').textContent.includes(missed.why))
 assert.equal($('.pr-review .pr-line').textContent,missed.evidence)
 assert.equal(api.S.prog['lx-platform'].practiceStats.attempts,3)
 click('#lx-toText')
 h.click('[data-go="library"]');await tick(50)
 click('[data-story="lx-platform"]');await tick(50)
 assert.equal(api.S.lessons.size,4)
 assert.equal(StoryShelf.translation('My own unpublished chapter.'),'')
 assert.deepEqual(h.errors,[]);h.close()
 console.log('15 graded readings, '+lines+' aligned translations, '+questions+' comprehension questions, parallel layout controls and first-attempt scores OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
