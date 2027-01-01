const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 for(const [kind,bad,story,right,long,phrase] of [
  ['Главный смысл',['key','shirt'],'demo0','Вместе заменили сломанный инструмент',0,'после инструктажа'],
  ['Намерение',['juice','party'],'demo2','Получить подсказку',1,'Дойти до рынка'],
  ['Деталь',['time','bus'],'demo1','Снова выглянуло',null,null]
 ]){
  let last
  const h=host({before(w){
   w.SpeechSynthesisUtterance=class{}
   w.speechSynthesis={getVoices:()=>[],speak:u=>last=u,cancel(){}}
  }})
  await tick()
  const {api,click,$}=h
  const key=id=>'lx-listen-first-'+id
  const note=()=>h.run('TextPractice.listeningNote()')
  function answer(text,correct=true){
   click('#lx-playClip')
   for(let i=0;i<8&&$('#lx-choices').hidden;i++)last.onend()
   assert(!$('#lx-choices').hidden)
   const buttons=[...h.d.querySelectorAll('#lx-choices button')]
   assert.equal(buttons.filter(b=>b.textContent.includes(text)).length,1,text)
   buttons.find(b=>b.textContent.includes(text)===correct).click()
  }
  const open=()=>{api.Studio.practiceText(story);click('#lx-listenClip')}
  if(kind==='Деталь'){
   api.Studio.practiceText(story);click('#lx-messages')
   const targets=['Зайти в отель','позже, к библиотеке','только если замена','размер больше','№ 15 у почты','сразу сделали тише','после инструктажа','Дойти до рынка','14 у окна','пятницу в 16:30']
   for(const [i,text] of targets.entries()){
    if(i)click('#lx-nextClip')
    answer(text,i!==1&&i!==4)
    if(i===8){
     assert(note().includes(kind))
     click('#lx-againClip');answer(text)
     assert(note().includes(kind))
    }
   }
   assert(!note().includes(kind))
   for(const id of ['locker','bike'])assert.deepEqual([...api.LS.get(key(id)).after],bad)
   api.Studio.close();open();answer(right,false)
   assert(note().includes(kind))
   assert.match(note(),/Проследи порядок событий/)
   h.close();continue
  }
  for(const id of bad)api.LS.set(key(id),{result:'wrong',replay:false})
  assert(note().includes(kind))
  if(long!==null){
   api.Studio.practiceText(story);click('#lx-messages');click('#lx-longClips')
   if(long){answer('после инструктажа');click('#lx-nextClip')}
   answer(phrase)
   click('#lx-againClip');answer(phrase)
   assert(note().includes(kind))
   api.Studio.close()
  }
  open();answer(right)
  assert(!note().includes(kind),note())
  const id=['tool','rain','route'][+story.at(-1)]
  const result=api.LS.get(key(id))
  assert.deepEqual([...result.after],bad)
  api.LS.set(key(id),{...result,replay:true})
  assert(note().includes(kind))
  api.LS.set(key(id),{result:'right',replay:false})
  assert(note().includes(kind),'legacy order unknown')
  if(long!==null){
   // Separate 1 miss + 2 successes + late miss, with no fifth clip.
   h.w.localStorage.removeItem(key(bad[1]))
   for(const k of [id,long?'crossing':'tour'])api.LS.set(key(k),{result:'right',replay:false,after:[bad[0]]})
   assert(!note().includes(kind))
   api.LS.set(key(bad[1]),{result:'wrong',replay:false,after:[bad[0]]})
   assert(note().includes(kind))
  }
  h.close()
 }
}
run().catch(e=>{console.error(e);process.exit(1)})
