const assert=require('node:assert/strict')
const {host}=require('./host.cjs')
const paragraph='A morning train arrives at our small station. We walk together and talk about the weather. My friend usually takes the bike to work. The evening train leaves after the sun sets.'
const chapters=Array.from({length:18},(_,i)=>i===17?'The beacon marks the final stretch. We have finally reached the harbour.':paragraph)
chapters[0]=paragraph.replace('station','depot')
const text=chapters.join('\n\n')
function open(data,storage={},before){
 const h=host({data:data||{lessons:{demo0:{title:'Harbour',text}},words:{},prog:{},kn:{},days:{}},storage:{'lx-autospeak':false,'lx-autoknown':false,...storage},before})
 h.w.HTMLElement.prototype.getBoundingClientRect=()=>({top:95,bottom:125})
 h.run("view='read';renderView()")
 return h
}
function save(h){h.w.__flushState();return JSON.parse(h.w.localStorage.getItem('lx2'))}
const toNative=x=>JSON.parse(JSON.stringify(x))
async function run(){
 let h=open(),{api,$,click,enter}=h
 const pages=api.pages,total=api.lessonInfo('demo0').total
 assert(pages.length>3)
 assert.equal(total,api.parsed.total)
 assert.equal(h.d.querySelectorAll('.pg').length,1)
 assert.equal(h.d.querySelectorAll('#text .w').length,pages[0].to)
 assert.equal(pages.filter(p=>p.el).length,1)
 // No word loss, even if a long unbroken sentence exceeds the soft page limit.
 for(const source of [text,Array(970).fill('I’m').join(' '),'<unsafe> **\nMr. Black won the race. Dr. Kay smiled.',paragraph.repeat(29),'\n***\n\nHi!\n 42. \n***\nA bird flies.','']){
  h.w.source=source
  const out=h.run(`(()=>{
   const idx=ReaderText.index(source),result=[]
   for(const pg of idx.pages){
    const list=ReaderText.mount(idx,pg)
    if(list.length!==pg.to-pg.from||list.length>224)throw Error('page layout')
    result.push(...list.map(el=>el.textContent))
   }
   return [result.join('|'),(source.match(WORD_RE)||[]).join('|')]
  })()`)
  assert.equal(out[0],out[1])
  assert(!$('#text unsafe'))
 }
 api.renderReader()
 $('#readingNav').open=true
 enter('#readingQuery','BEACON')
 assert.equal(h.d.querySelectorAll('.reader-result').length,1)
 click('.reader-result')
 assert.equal(api.page,api.pages.length-1)
 assert($('#text .jumped').textContent.includes('beacon'))
 assert.equal(api.readWords('demo0'),0)
 assert.equal(api.dayRec().read,undefined)
 click('#text [data-k="beacon"]')
 await h.tick(5)
 assert.equal(api.sheet.ctx,'The beacon marks the final stretch.')
 click('[data-act="bookmark"]');click('[data-act="close"]')
 assert($('#text .bookmarked'))
 const data=save(h),spot=data.prog.demo0.pos
 assert.equal(data.prog.demo0.bookmarks[0],spot)
 h.close()
 h=open(data);api=h.api;$=h.$;click=h.click
 assert.equal(api.page,api.pages.length-1)
 assert($('#text .bookmarked'))
 // One stop even on a restored page. Selecting a word must not credit the page.
 const entry=()=>h.d.querySelectorAll('#text .w[tabindex="0"]')
 const press=key=>h.d.activeElement.dispatchEvent(new h.w.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
 assert.equal(entry().length,1)
 const firstWord=entry()[0]
 firstWord.focus()
 press('ArrowRight')
 const selected=h.d.activeElement
 assert.equal(+selected.dataset.n,+firstWord.dataset.n+1)
 assert.equal(entry().length,1)
 for(const key of ['Enter',' ']){
  press(key)
  assert.equal(api.sheet.k,selected.dataset.k)
  assert.equal($('#sheet').getAttribute('aria-modal'),'true')
  assert.equal(h.d.activeElement.dataset.act,'close')
  if(key==='Enter')press('Escape')
  else click('[data-act="close"]')
  assert.equal(h.d.activeElement,selected)
  assert.equal(api.page,api.pages.length-1)
  assert.equal(api.readWords('demo0'),0)
 }
 press('ArrowLeft')
 assert.equal(h.d.activeElement,firstWord)
 assert.equal(save(h).prog.demo0.bookmarks[0],spot)
 click('#finish')
 assert.equal(api.page,0)
 const end=api.pages.at(-1)
 assert.equal(api.readWords('demo0'),end.to-end.from)
 assert.equal(api.dayRec().read,end.to-end.from)
 assert(!api.S.prog.demo0.done)
 assert.equal(api.S.kn.size,0)
 const first=api.pages[0]
 click('#pgNext')
 assert.equal(api.readWords('demo0'),end.to-end.from+first.to)
 click('#pgPrev');click('#pgNext')
 assert.equal(api.dayRec().read,end.to-end.from+first.to)
 let max=20
 while(!api.S.prog.demo0.done&&--max)click('#pgNext')
 assert(max>0);assert.equal(api.dayRec().read,total);assert.equal(api.dayRec().lessons,1)
 assert.equal(api.readWords('demo0'),total)
 assert.equal(api.pages.filter(x=>x.el).length,1)
 click('#toast button')
 assert(!api.S.prog.demo0.done);assert.equal(api.dayRec().lessons,0)
 click('#pgNext')
 assert.equal(api.dayRec().read,total)
 click('#finish')
 assert.equal(api.page,0)
 $('#readingNav').open=true;h.run('ReaderText.sync()')
 await h.tick(15)
 click('.reader-result');click('#text [data-k="beacon"]');click('[data-act="bookmark"]')
 assert.equal(api.S.prog.demo0.bookmarks.length,0)
 assert.deepEqual(h.errors,[]);h.close()
 const opts={'lx-onesent':true}
 h=open(null,opts);api=h.api;$=h.$;click=h.click
 // A phone swipe in sentence mode must never advance the entire page.
 function swipe(){
  const node=$('#text .cur .w')
  for(const type of ['touchstart','touchend']){
   const ev=new h.w.Event(type,{bubbles:true,cancelable:true})
   Object.defineProperty(ev,'touches',{value:type==='touchstart'?[{clientX:265,clientY:330}]:[]})
   Object.defineProperty(ev,'changedTouches',{value:[{clientX:50,clientY:329}]})
   node.dispatchEvent(ev)
  }
 }
 swipe()
 assert.equal(api.page,0)
 assert.equal(api.dayRec().read,8)
 click('#oNext')
 assert($('#text .cur').textContent.includes('My friend'))
 assert($('#text .cur .w[tabindex="0"]'))
 assert.equal(entry().length,1)
 click('[data-rs="lx-onesent"]');assert($('#text .jumped'))
 click('[data-rs="lx-onesent"]');assert($('#text .cur').textContent.includes('My friend'))
 const one=save(h)
 assert.equal(one.prog.demo0.pos,16)
 assert.equal(one.prog.demo0.rd,16)
 h.close()
 h=open(one,opts);api=h.api;$=h.$;click=h.click
 assert($('#text .cur').textContent.includes('My friend'))
 assert.equal(h.run('oneIdx'),2)
 click('#oPrev');click('#oNext')
 assert.equal(api.dayRec().read,16)
 assert.equal(api.S.prog.demo0.pos,16)
 h.close()
 // Entering another page without reading it must never mark its unknown words.
 h=open(null,{'lx-autoknown':true});h.run('ReaderText.goTo(parsed.total-1)');h.click('#finish')
 assert(h.api.S.kn.has('harbour'));assert(!h.api.S.kn.has('depot'))
 h.click('#toast button')
 assert.equal(h.api.S.kn.size,0);assert.equal(h.api.dayRec().read,0)
 assert.deepEqual(h.errors,[]);h.close()
 // Restore a pre-1.7 bookmark without creating any extra reading credit.
 h=open({lessons:{demo0:{title:'Book',text}},words:{},prog:{demo0:{pos:186,rd:150}},kn:{},days:{}})
 assert.equal(h.api.page,1);assert.equal(h.api.readWords('demo0'),150)
 const r=h.run("ReaderText.ranges({rd:30,portions:[[45,55],[70,80],[90,95],[3,7],null]},90,[30,70])")
 assert.deepEqual(toNative(r),{size:80,rd:80,portions:[]})
 h.close()
 const spoken=[]
 h=open(null,opts,w=>{
  w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  w.speechSynthesis={cancel(){},speak(u){spoken.push(u)},getVoices(){return []},addEventListener(){}}
 })
 h.run('showPage(1)')
 h.click('#pbPlay');await h.tick(70)
 assert.equal(spoken[0].text.trim(),h.api.parsed.sentences[h.api.pages[1].first])
 spoken[0].onend();await h.tick(70)
 assert.equal(spoken.length,2)
 assert.equal(h.$('#text .cur').textContent,spoken[1].text)
 h.click('#pbPlay')
 spoken[1].onend();await h.tick(70)
 assert.equal(spoken.length,2)
 assert.deepEqual(h.errors,[]);h.close()
 console.log('Reader pagination, bookmarks, search, discontinuous reading, undo, sentence mode, audio and old saves OK')
}
run().catch(err=>{console.error(err);process.exit(1)})
