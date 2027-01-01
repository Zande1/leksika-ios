const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 let last
 const h=host({before(w){
  w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  w.speechSynthesis={getVoices:()=>[],speak:u=>last=u,cancel(){}}
 }})
 const {api,$,click}=h
 await tick()
 const key=id=>'lx-listen-first-'+id
 const seed=(id,result='wrong',replay=false)=>api.LS.set(key(id),{result,replay})
 const offered=()=>[...h.d.querySelectorAll('[data-listen]')].map(b=>b.dataset.listen)
 const route=id=>{
  click('[data-listen="'+id+'"]')
  assert($('#lx-choices').hidden&&!$('.pr-result'))
  click('#lx-playClip')
  for(let i=0;i<8&&$('#lx-choices').hidden;i++){
   assert(!$('#lx-studio').textContent.includes(last.text))
   last.onend()
  }
  assert(!$('#lx-choices').hidden)
 }
 const answer=text=>{
  ;[...h.d.querySelectorAll('#lx-choices button')].find(b=>b.textContent.includes(text)).click()
  click('#lx-toMenu')
 }
 const before=JSON.stringify([api.S.prog,[...api.S.words],api.LS.get('gr1')])
 api.Studio.home()
 assert.equal(h.d.activeElement,$('#lx-heading'))
 assert.equal($('#lx-heading').getAttribute('role'),'heading')
 click('#lx-quickHear')
 assert.equal(h.d.activeElement,$('.pr-question'))
 assert.match($('.pr-question').textContent,/шкафчик/)
 assert($('#lx-choices').hidden)
 const ss=h.w.speechSynthesis
 ss.getVoices=()=>[{lang:'ru-RU'}]
 click('#lx-playClip')
 assert.equal(last,undefined)
 assert(!$('#lx-readInstead').hidden)
 assert.match($('#lx-hearState').textContent,/английского голоса/)
 ss.getVoices=()=>[]
 click('#lx-playClip')
 last.onerror({error:'not-allowed'})
 assert(!$('#lx-readInstead').hidden)
 click('#lx-playClip')
 const pending=last
 const hide=value=>{
  Object.defineProperty(h.d,'hidden',{configurable:true,value})
  h.d.dispatchEvent(new h.w.Event('visibilitychange'))
 }
 hide(true);pending.onend();hide(false)
 assert.equal(last,pending)
 assert.equal($('#lx-playClip').textContent,'Продолжить')
 assert($('#lx-choices').hidden&&!$('.pr-result'))
 assert(!api.LS.get(key('locker')))
 click('#lx-playClip')
 assert.notEqual(last,pending)
 assert.equal(last.text,pending.text)
 for(let i=0;i<4;i++)last.onend()
 ;[...h.d.querySelectorAll('#lx-choices button')].find(b=>b.textContent.includes('40 у окна')).click()
 assert.equal(h.d.activeElement,$('#lx-heading'))
 assert.equal($('#lxNotice').getAttribute('aria-live'),'polite')
 assert.match($('#lxNotice').textContent,/Неверно/)
 assert.doesNotMatch($('#lxNotice').textContent,/14|fourteen/)
 click('#lx-toMenu')
 assert.match($('#lx-plan').textContent,/Одной попытки мало/)
 assert.deepEqual(offered(),['lunch','locker'])
 assert.equal(h.d.activeElement.dataset.listen,'lunch')
 assert.match(h.d.getElementById(h.d.activeElement.getAttribute('aria-describedby')).textContent,/Одной попытки мало/)
 const first=api.LS.get(key('locker'))
 click('[data-listen="locker"]');click('#lx-playClip')
 const stale=last
 click('#lx-back')
 click('#lx-quickHear')
 click('#lx-playClip')
 const active=last
 stale.onend();stale.onerror({error:'canceled'})
 assert.equal(last,active)
 assert.equal($('#lx-hearState').textContent,'Фраза 1 из 4')
 assert.deepEqual(api.LS.get(key('locker')),first)
 assert(!api.LS.get(key('lunch')))
 assert.equal($('#lxNotice').textContent,'')
 assert.match($('.pr-question').textContent,/сэндвич/)
 assert($('#lx-choices').hidden)
 click('#lx-exit')
 h.w.localStorage.removeItem(key('locker'))
 seed('rain')
 api.Studio.home()
 assert.deepEqual(offered(),['locker','rain'])
 h.w.localStorage.removeItem(key('rain'))
 seed('juice')
 api.Studio.home()
 assert.deepEqual(offered(),['party','juice'])
 route('juice');answer('только если замена')
 assert.equal(api.LS.get(key('juice')).result,'wrong')
 route('party');answer('сразу сделали тише')
 assert.deepEqual(offered(),['crossing','juice'])
 route('crossing');answer('Дойти до рынка')
 assert.deepEqual(offered(),[])
 seed('time');seed('bus');seed('bike','right',true);seed('locker','skip');seed('lunch','skip');seed('swimBag','text')
 api.Studio.home()
 assert.deepEqual(offered(),['rain','time'])
 route('rain')
 click('#lx-hearDraft')
 h.enter('#lx-hearDraft','Мой ответ');click('#lx-revealClip');click('#lx-toMenu')
 assert.equal(api.LS.get(key('rain')).result,'text')
 assert.deepEqual(offered(),['time'])
 assert.match($('#lx-plan').textContent,/Новых фрагментов/)
 assert.equal(JSON.stringify([api.S.prog,[...api.S.words],api.LS.get('gr1')]),before)
 seed('key');seed('shirt');seed('tour','text')
 api.S.prog.demo0={pos:5}
 api.Studio.home()
 assert(!offered().includes('tool'))
 assert.deepEqual(h.errors,[])
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
