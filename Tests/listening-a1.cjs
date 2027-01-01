const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 let last
 const h=host({before(w){
  w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  w.speechSynthesis={getVoices:()=>[],speak:u=>last=u,cancel(){}}
 }})
 await tick()
 const {api,$,click}=h
 const key=id=>'lx-listen-first-'+id
 const before=JSON.stringify([api.S.prog,[...api.S.words],api.LS.get('gr1'),h.run('dueKeys()')])
 function answer(option){
  assert.match($('.pr-position').textContent,/A1 · Деталь/)
  assert($('#lx-choices').hidden&&!$('.pr-result'))
  click('#lx-playClip')
  for(let i=0;i<4;i++){
   assert($('#lx-choices').hidden&&!$('#lx-studio').textContent.includes(last.text))
   last.onend()
  }
  const buttons=[...h.d.querySelectorAll('#lx-choices button')]
  assert.equal(buttons.filter(b=>b.textContent===option).length,1)
  buttons.find(b=>b.textContent===option).click()
 }
 api.Studio.home()
 click('#lx-quickHear')
 answer('Шкафчик 40 у окна')
 click('#lx-againClip')
 answer('Шкафчик 14 у окна')
 assert.equal(api.LS.get(key('locker')).result,'wrong')
 assert.match($('#lx-nextClip').textContent,/A1/)
 click('#lx-nextClip')
 answer('С сыром, без помидоров')
 click('#lx-toMenu')
 assert.match($('#lx-listeningNote').textContent,/Деталь/)
 click('[data-listen="swimBag"]')
 answer('Красную сумку на стуле')
 click('#lx-toMenu')
 assert(!h.d.querySelector('[data-listen]'))
 for(const id of ['lunch','swimBag'])assert.deepEqual([...api.LS.get(key(id)).after],['locker'])
 api.LS.set(key('swimBag'),{result:'right',replay:true})
 api.Studio.home()
 assert.match($('#lx-plan').textContent,/диалоги A1 на этот навык закончились/)
 assert.match($('[data-listen="bus"]').textContent,/A2/)
 assert($('[data-listen="locker"]'))
 for(const k of h.run('TextPractice.listeningKeys'))h.w.localStorage.removeItem(k)
 api.LS.set(key('bus'),{result:'wrong',replay:false})
 api.Studio.home()
 click('#lx-quickHear')
 assert.match($('.pr-position').textContent,/A2 · Деталь/)
 assert.match($('.pr-question').textContent,/велосипед/)
 assert.equal(JSON.stringify([api.S.prog,[...api.S.words],api.LS.get('gr1'),h.run('dueKeys()')]),before)
 assert.deepEqual(h.errors,[])
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
