const {host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 for(const [kind,books,idx,transfer] of [
  ['Детали',['demo0','demo1'],0,['lx-platform','lx-map','lx-shift',0]],
  ['Намерение',['lx-parcel','lx-screening'],1,['lx-trays','lx-picnic','lx-draft',0]],
  ['Намерение',['lx-parcel','lx-screening'],1,['demo2','lx-bakery','lx-commute',2]],
  ['Связь событий',['lx-recording','lx-bakery'],2,['lx-platform','lx-map','lx-coat',0]],
  ['',['demo0','demo1'],-1]
 ]){
  const h=host(),{api,click,$}=h
  await tick()
  const note=()=>{api.Studio.home();return $('#lx-readingNote')?.textContent||''}
  assert.equal(note(),'')
  if(!kind){
   api.Studio.practiceText('demo0')
   click('#lx-recall');click('#lx-unknown');click('#lx-missed')
   assert(!api.S.prog.demo0?.meaningFirst)
   click('#lx-exit')
  }
  async function quiz(id,bad){
   api.Studio.close()
   if(!api.S.lessons.has(id)){h.run("view='library';renderView()");click('[data-story="'+id+'"]');await tick(60)}
   api.Studio.practiceText(id);click('#lx-mode-meaning')
   const b=h.run('StoryShelf.books').find(b=>b.slug===id)
   const p=api.S.prog[id].textPractice
   for(const q of p.queue){
    click('#lx-opt'+(q.options.indexOf(q.answer)+Number(q.line===b.questions[bad]?.line))%3)
    click('#lx-forward')
   }
  }
  await quiz(books[0],idx)
  assert.equal(note(),'')
  await quiz(books[1],idx)
  const scores=books.map(id=>api.S.prog[id].practiceStats.correct)
  assert.deepEqual(scores,!kind?[2,3]:idx!==2?[2,2]:[3,3])
  console.log(kind||"strong",scores)
  {
   assert.equal(!!note(),!!kind)
   assert(note().includes(kind))
   const offered=()=>[...h.d.querySelectorAll('#lx-readingNote button')].map(b=>b.dataset.readingBook)
   if(kind){
    const [fresh,review]=offered()
    assert(fresh&&!books.includes(fresh)&&books.includes(review))
    if(idx===0)assert.equal(fresh,'lx-platform')
    if(idx===1)assert.equal(fresh,'demo2')
    if(idx===0){
     click('#lx-readingNote button');await tick(80)
     assert.equal(h.run('curLesson'),fresh)
     click('#pagePractice');assert($('#lx-mode-meaning:enabled'))
     click('#lx-exit')
    }
   }
   const snap=JSON.stringify(api.S.prog[books[0]].meaningFirst)
   await quiz(books[0],-1)
   assert.equal(JSON.stringify(api.S.prog[books[0]].meaningFirst),snap)
   assert.equal(!!note(),!!kind)
   if(kind){
    const [x,y,z,bad]=transfer
    const grammar=h.run("JSON.stringify(LS.get('gr1',null))")
    const state=[!!note()]
    await quiz(x,-1);state.push(!!note())
    assert(![...books,x].includes(offered()[0]))
    await quiz(y,-1);state.push(!!note())
    const record=api.S.prog[y].meaningFirst,after=record.after
    record.after={f:"invalid",c:"invalid",i:"invalid"}
    assert(note().includes(kind))
    record.after=after
    await quiz(z,bad);state.push(!!note())
    assert.deepEqual(state,[true,true,false,true])
    if(idx===0){
     // Old aggregate-only records cannot prove a new first attempt.
     for(const b of h.run('StoryShelf.books')){
      if(api.S.prog[b.slug]?.meaningFirst)continue
      api.S.lessons.set(b.slug,{text:b.text,title:b.title})
      api.S.prog[b.slug]={practiceStats:{attempts:3,correct:3}}
     }
     assert(note().includes('Новых текстов для независимого подтверждения пока нет'))
     assert.deepEqual(offered(),[books[0]])
     click('#lx-readingNote button');await tick(80)
     assert.equal(h.run('curLesson'),books[0])
    }
    assert.equal(h.run("JSON.stringify(LS.get('gr1',null))"),grammar)
    assert(note().includes(kind))
   }

  }
  if(!kind){
   for(const id of books)await quiz(id,0)
   assert.equal(note(),'')
   api.Studio.practiceText('demo2');click('#lx-mode-meaning')
   const q=api.S.prog.demo2.textPractice.queue[0]
   click('#lx-skip')
   assert.equal(api.S.prog.demo2.meaningFirst.answers[q.line],'excluded')
  }
  h.close()
 }
}
run().catch(e=>{console.error(e);process.exit(1)})
