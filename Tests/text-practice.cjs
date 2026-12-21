const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
const data={lessons:{demo0:{text:'The train will leave in ten minutes. We buy fresh bread every morning. The sky is blue. I don’t see the train. There is a bell by the door.',title:'Morning'}},words:{train:{k:'train',tr:'поезд',status:1,due:1000},'fresh bread':{k:'fresh bread',tr:'свежий хлеб',phrase:true,status:1}},days:{},prog:{},kn:{}}
let h,click,$,api,enter,spoken=[]
function setup(saved){
 h=host({data:saved||data,before:w=>{
  w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  w.speechSynthesis={cancel(){},speak(u){spoken.push(u)},getVoices(){return []},addEventListener(){}}
 }})
 ;({click,$,api,enter}=h);h.run("view='read';renderView()")
}
const prog=()=>api.S.prog.demo0
const current=()=>prog()?.textPractice
const question=()=>current().queue[current().i]
const snapshot=()=>{h.w.__flushState();return JSON.parse(h.w.localStorage.getItem('lx2'))}
async function test(){
 setup()
 const p=h.run('TextPractice')
 assert.equal(p.simplify("I don’t like IT!"),"i don't like it")
 assert.notEqual(p.simplify('I work здесь'),p.simplify('I work'))
 assert.equal(p.diff('He will work today', 'He will work today!').length,0)
 for(const [a,b,kind] of [['He often says','He says','extra'],['They wait','They can wait','missing'],['The cat','The dog','change']]){
  const list=p.diff(a,b);assert.equal(list.length,1);assert.equal(list[0][0],kind)
 }
 click('#pagePractice');click('#lx-mode-gap')
 assert(h.$('.pr-question').textContent.includes('___'))
 assert.equal(h.$('#lx-studio').querySelectorAll('.pr-progress i').length,current().queue.length)
 const first=question()
 enter('#lx-entry','wr<em>ong')
 const saved=snapshot();h.close()
 setup(saved);click('#pagePractice');click('#lx-continue')
 assert.equal($('#lx-entry').value,'wr<em>ong')
 assert.equal(question().word,first.word)
 const twice=$('#lx-checkText')
 twice.click();twice.click()
 assert.equal(prog().practiceStats.attempts,1)
 assert(!$('.pr-yours em'))
 assert.equal(current().results.length,1)
 const checked=snapshot();h.close();setup(checked)
 click('#pagePractice');click('#lx-continue')
 assert($('#lx-forward'));assert.equal(prog().practiceStats.attempts,1)
 click('#lx-forward')
 click('#lx-clueBtn')
 assert($('#lx-clue').textContent)
 enter('#lx-entry',question().word.toUpperCase()+'.');click('#lx-checkText')
 assert.equal(prog().practiceStats.assisted,1)
 click('#lx-forward')
 let n=10
 while(current()&&--n){
  enter('#lx-entry',question().word)
  click('#lx-checkText');click('#lx-forward')
 }
 assert(n>0)
 const count=prog().practiceStats.attempts
 assert.equal(prog().practiceStats.correct,count-2)
 assert.equal(api.S.words.get('train').due,1000)
 click('#lx-retry');assert.equal(current().queue.length,2)
 enter('#lx-entry',question().word)
 click('#lx-checkText');click('#lx-forward');click('#lx-skip');click('#lx-forward')
 assert.equal(prog().practiceStats.attempts,count)
 click('#lx-toText');assert(!$('#lx-studio'))
 click('#pagePractice');click('#lx-mode-order')
 click('#lx-bank button')
 assert.equal(current().built.length,1);click('#lx-made button')
 assert.equal(current().built.length,0)
 const q=question()
 for(const word of p.tokens(q.line)){
  const choice=[...h.d.querySelectorAll('#lx-bank button:not(:disabled)')].find(b=>b.textContent===word)
  assert(choice,word);choice.click()
 }
 click('#lx-checkText')
 assert(current().results[0].ok)
 click('#lx-back');click('#lx-restart');await tick(0);click('#lx-restart')
 click('#lx-mode-dictate');await tick(80)
 const firstAudio=spoken.at(-1)
 assert.equal(firstAudio.text,question().line)
 assert(!h.$('#lx-studio').textContent.includes(question().line))
 click('#lx-slow');await tick(80)
 assert(spoken.at(-1).rate<firstAudio.rate)
 enter('#lx-entry',question().line.slice(0,question().line.lastIndexOf(' ')))
 click('#lx-checkText');assert($('.pr-fix').textContent.includes('Пропущено'))
 click('#lx-exit');assert(!$('#lx-studio'))
 h.run("view='practice';renderView()")
 click('#lx-textPractice');click('#lx-continue')
 assert($('#lx-forward'))
 assert.deepEqual(h.errors,[])
 h.close()
 console.log('Page practice, saved answers, hints, undoing tiles, dictation speed, per-word feedback and retry scoring OK')
}
test().catch(e=>{console.error(e);process.exit(1)})
