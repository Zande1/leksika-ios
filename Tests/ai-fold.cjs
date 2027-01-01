// Run locally with node tests/ai-fold.cjs. No provider or keys.
const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
const load=require('./load.cjs')
const long='<b>Только текст</b>\n'+'Объяснение. '.repeat(180).trim()
function toggle(el){
 assert(el&&!el.open)
 assert(el.textContent.includes(long))
 assert(![...el.querySelectorAll('.ai-body b')].some(b=>b.textContent.includes('Только текст')))
 const summary=el.querySelector('summary')
 for(let i=0;i<2;i++){
  summary.click();assert(el.open)
  summary.click();assert(!el.open)
 }
}
async function run(){
 const h=host({storage:{'lx-autospeak':false}})
 const {api,$,click,w}=h;await tick()
 let calls=0
 w.mock=async()=>{calls++;return {text:long}}
 h.run('sample=window.mock')
 const ctx='We work together.'
 const word={w:'work',k:'work',tr:'работать',status:3,lapses:7,ctx,note:long,hint:long,ex:[{en:long,ru:'Пример'}]}
 api.saveWord(word)
 const open=(line=ctx)=>api.openSheet('work','work',line,null,false)
 open();assert.equal($('#trInput').value,word.tr)
 toggle($('#shDyn .ai-fold'))
 click('[data-act=explain]');await tick()
 assert.equal(calls,1);calls=0
 assert($('#shDyn .ai-fold[open]'))
 api.closeSheet();open('It is hard work.')
 assert.equal(h.d.querySelectorAll('#shDyn .ai-fold').length,1)
 api.closeSheet();open()
 assert.equal(h.d.querySelectorAll('#shDyn .ai-fold').length,2)
 toggle($('#shDyn .ai-fold:last-of-type'))
 assert.equal(calls,0)
 click('[data-act=qopen]');h.enter('#shQ','Как перевести?');click('[data-act=askq]');await tick()
 assert.equal(calls,1);calls=0
 api.closeSheet();open()
 assert.equal(h.d.querySelectorAll('#shDyn .ai-fold').length,3)
 toggle($('#shDyn .ai-fold:last-of-type'))
 assert.equal(calls,0)
 api.closeSheet()
 api.openLesson('demo0');await tick()
 api.LS.set(h.run('pageKey()'),long);api.LS.set(h.run('quizKey()'),{items:['Who?'],fb:long})
 h.run('renderPageAI();renderQuiz()')
 for(const id of ['pageAI','quizBox'])toggle($('#'+id+' .ai-fold'))
 assert.equal(calls,0)
 for(const reply of [async()=>({text:'  '}),async()=>{throw Error('offline')}]){
  w.mock=()=>{calls++;return reply()};h.run('sample=window.mock')
  click('#pxAgain');await tick()
  assert.equal(calls,1);calls=0
  assert.equal(h.run('LS.get(pageKey())'),long)
  toggle($('#pageAI .ai-fold'))
 }
 h.run('sample=null;renderQuiz()')
 toggle($('#quizBox .ai-fold'));assert(!$('#qzCheck'))
 w.localStorage.setItem(h.run("pageKey()"),JSON.stringify(" "));h.run("renderPageAI()")
 assert(!$('#pageAI summary'))
 h.run("view='words'");api.startSession(['work']);click('#reveal')
 toggle($('.card .ai-fold'));toggle($('.leech .ai-fold'))
 assert.equal(calls,0)
 assert.deepEqual(h.errors,[])
 h.close()
 const g=load(),{S,go}=g.api
 S.thq={be1:[{q:'Почему?',a:long},{q:'Пусто',a:'  '}]}
 S.bookex={be1:long};S.free.be1={t:'I am here.',fb:long};S.say={be1:{t:'I am here.',fb:long}}
 go('unit','be1')
 assert(g.$('.theory').textContent.length>50)
 for(const id of ['thA','bkExA','fwFb','sayFb'])toggle(g.$('#'+id+' .ai-fold'))
 g.$('#thA summary').click()
 go('unit',g.api.UNITS[1].id);assert(!g.$('#thA .ai-fold'))
 go('unit','be1');toggle(g.$('#thA .ai-fold'))
 assert.equal(S.thq.be1.length,2)
 g.w.close()
 console.log('AI disclosure: word, cards, page, quiz, failed refresh, grammar history and topic switch OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
