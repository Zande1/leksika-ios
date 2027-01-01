// Speech events only. No external voice or service.
const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 const utterances=[]
 const h=host({storage:{'lx-rate':0.8},before(w){
  w.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  w.speechSynthesis={getVoices:()=>[],speak:u=>utterances.push(u),cancel(){}}
 }})
 const {api,$,click,enter}=h
 await tick()
 const latest=()=>utterances.at(-1)
 const watch=()=>JSON.stringify([api.S.prog,[...api.S.words]])
 const open=id=>{api.Studio.practiceText(id);click('#lx-listenClip')}
 const play=()=>click('#lx-playClip')
 for(const [id,start,n] of [['demo0',5,4],['demo1',4,3],['demo2',3,4]]){
  const book=h.run('StoryShelf.books').find(b=>b.slug===id)
  const lines=book.lines.slice(start,start+n)
  api.S.prog[id]={pos:1,practiceStats:{attempts:10,correct:7},practiceErrors:[{kind:'meaning',line:book.questions[0].line,open:true}]}
  const old=watch()
  open(id)
  assert($('#lx-skipClip').disabled)
  play()
  const stale=latest()
  play();stale.onend()
  assert.equal(latest(),stale)
  assert.match($('#lx-hearState').textContent,/Пауза/)
  play();assert.equal(latest().text,stale.text)
  latest().onerror({error:'not-allowed'})
  latest().onend()
  assert.match($('#lx-hearState').textContent,/Не удалось/)
  assert($('#lx-skipClip').disabled)
  for(let pass=0;pass<2;pass++){
   play()
   for(const [en,ru] of lines){
    assert($('#lx-skipClip').disabled)
    assert.equal(latest().rate,0.8)
    assert.equal(latest().text,en)
    for(const text of [en,ru])assert(!$('#lx-studio').textContent.includes(text))
    latest().onend()
   }
   assert(!$('#lx-skipClip').disabled)
   if(!pass)enter('#lx-hearDraft','Любая формулировка')
  }
  click('#lx-revealClip')
  assert($('.pr-yours').textContent.includes('Любая формулировка'))
  for(const pair of lines)for(const text of pair)assert($('.pr-result').textContent.includes(text))
  assert.equal(watch(),old)
  click('#lx-againClip');play()
  const previous=latest()
  click('#lx-back');previous.onend()
  assert.equal(latest(),previous)
  api.Studio.close()
 }
 const saved=watch()
 const library=h.run('StoryShelf.books').map(b=>b.text).join(' ')
 api.Studio.practiceText('demo0');click('#lx-messages')
 for(const [i,n] of [3,4,4,5,4,4,5,6,4,5,4,4,4].entries()){
  assert(!$('.pr-line')&&!$('.pr-translation')&&!$('.pr-result'))
  const spoken=[]
  play()
  for(let j=0;j<n;j++){
   const sentence=latest().text
   assert(!library.includes(sentence))
   assert(!$('#lx-studio').textContent.includes(sentence))
   assert($('#lx-skipClip').disabled)
   spoken.push(sentence)
   latest().onend()
  }
  if(i>=3){
   assert($('#lx-revealClip').disabled)
   assert(!$('.pr-line')&&!$('.pr-result'))
   play()
   for(const text of spoken){assert.equal(latest().text,text);latest().onend()}
  }
  enter('#lx-hearDraft','Ответ по смыслу')
  click('#lx-revealClip')
  assert.deepEqual([...h.d.querySelectorAll('.pr-line')].map(e=>e.textContent),spoken)
  assert.equal(h.d.querySelectorAll('.pr-translation').length,n)
  assert($('.pr-result').textContent.includes(['регистрации','18:30','апельсиновый','рубашку','номер 15','убавить музыку','цех','паром','14 у окна','16:30','С сыром','Красную сумку','выгуляет собаку'][i]))
  assert.equal(watch(),saved)
  if(i<12)click('#lx-nextClip')
 }
 assert(!$('#lx-nextClip'))
 for(const id of ['tool','rain','route','key','time','juice','shirt','bus','party','tour','crossing','locker','bike','lunch','swimBag','dogWalk'])assert.equal(api.LS.get('lx-listen-first-'+id).result,'text')
 // A second profile starts with no transcript exposure.
 for(const key of h.run('TextPractice.listeningKeys'))h.w.localStorage.removeItem(key)
 for(const [i,n] of [4,3,4].entries()){
  open('demo'+i)
  const key='lx-listen-first-'+['tool','rain','route'][i]
  play();latest().onerror({error:'synthesis-failed'})
  assert($('#lx-choices').hidden&&!api.LS.get(key))
  const correct=['Вместе заменили сломанный инструмент','Снова выглянуло солнце','Получить подсказку'][i]
  const options=[...h.d.querySelectorAll('#lx-choices button')].map(b=>b.textContent)
  assert.equal(new Set(options).size,3)
  assert.equal(options.filter(x=>x.includes(correct)).length,1)
  let first
  for(const [j,text] of options.entries()){
   if(j)click('#lx-againClip')
   play()
   for(let k=0;k<n;k++){assert($('#lx-choices').hidden);latest().onend()}
   assert(!$('#lx-choices').hidden&&!$('.pr-result'))
   ;[...h.d.querySelectorAll('#lx-choices button')].find(b=>b.textContent===text).click()
   assert.equal($('.pr-yours').textContent.startsWith('Верно'),text.includes(correct))
   if(!j)first=text.includes(correct)?'right':'wrong'
   assert.equal(api.LS.get(key).result,first)
  }
  api.Studio.close()
 }
 api.Studio.practiceText('demo0');click('#lx-messages')
 for(const [i,n] of [3,4,4,5,4,4,5,6,4,5,4,4,4].entries()){
  if(i)click('#lx-nextClip')
  const done=()=>{play();for(let j=0;j<n;j++)latest().onend()}
  const key='lx-listen-first-'+['key','time','juice','shirt','bus','party','tour','crossing','locker','bike','lunch','swimBag','dogWalk'][i]
  const right=['Зайти в отель','позже, к библиотеке','только если замена','размер больше','№ 15 у почты','сразу сделали тише','после инструктажа','Дойти до рынка','14 у окна','пятницу в 16:30','С сыром, без','Красную сумку на стуле','выгуляет собаку'][i]
  assert($('#lx-choices').hidden)
  done()
  // A partial replay counts once speech starts, even if the line fails.
  if(i===3){
   play();latest().onstart()
   const failed=latest()
   failed.onerror({error:'synthesis-failed'})
   failed.onend()
   assert.match($('#lx-hearState').textContent,/Не удалось/)
  }
  if(i===4)done()
  if(i===5){play();latest().onerror({error:'not-allowed'})}
  if(i===5){click('#lx-skipClip');click('#lx-againClip');done()}
  const options=[...h.d.querySelectorAll('#lx-choices button')].map(b=>b.textContent)
  assert.equal(new Set(options).size,3)
  assert.equal(options.filter(t=>t.includes(right)).length,1)
  options.sort((a,b)=>Number(a.includes(right))-Number(b.includes(right)))
  if(i===4)options.reverse()
  for(const [j,text] of options.entries()){
   if(j){click('#lx-againClip');done()}
   assert(!$('#lx-choices').hidden&&!$('.pr-line'))
   ;[...h.d.querySelectorAll('#lx-choices button')].find(b=>b.textContent===text).click()
   assert.equal($('.pr-yours').textContent.startsWith('Верно'),text.includes(right))
   assert.equal(api.LS.get(key).result,['wrong','wrong','wrong','wrong','right','skip','wrong','wrong','wrong','wrong','wrong','wrong','wrong'][i])
   assert.equal(api.LS.get(key).replay,i===3||i===4)
   assert.equal(watch(),saved)
  }
 }
 api.Studio.close()
 api.LS.set('lx-studio',{gap:0.1})
 open('demo0');play();latest().onend()
 const last=latest()
 api.Studio.close();await tick(150);assert.equal(latest(),last)
 h.w.speechSynthesis=undefined
 open('demo1');play()
 assert.match($('#lx-hearState').textContent,/недоступна/)
 assert($('#lx-skipClip').disabled)
 assert.deepEqual(h.errors,[])
 h.close()
 console.log('3 story clips + 3 messages + 8 dialogues + 2 linked situations: evidence, replay, pause, failure, navigation, saved data OK')
}
async function hearing(){
 for(const hits of [2,6]){
  const h=host({data:{lessons:{demo0:{title:'A',text:'I work here. We go home. They like tea. I play chess. We have lunch. I like rain.'}},words:{},days:{},prog:{},kn:{}},before(w){
   w.SpeechSynthesisUtterance=class{}
   w.speechSynthesis={getVoices:()=>[],cancel(){},speak(u){u.onstart?.();u.onend?.()}}
  }})
  h.api.jump('practice');await tick()
  h.click('#lx-plan2')
  for(let i=0;i<6+(6-hits);i++){
   h.click('#lx-next');h.click('#lx-next');h.click(i<hits||i>=6?'#lx-yes':'#lx-no')
  }
  assert.deepEqual([...h.api.dayRec().checks.hear],[hits,6])
  assert.equal(h.api.dayRec().checks.text,undefined)
  if(hits===2)assert.match(h.$('#lx-focus').textContent,/Самооценка.*2 из 6/)
  else assert(!h.$('#lx-focus'))
  h.close()
 }
}
async function dialoguePlan(){
 for(const [bad,kind] of [['shirt','Главный смысл'],['bus','Деталь']]){
  const h=host({data:{lessons:{demo0:{text:'I work here.',title:'A'}},words:{},days:{},kn:{},prog:{}}})
  h.api.dayRec().checks={hear:[2,6]}
  const plan=()=>[...h.run('StudyPlan.summary().plan')]
  h.api.jump("practice");await h.tick()
  const before=plan()
  for(const id of ['shirt','bus','party'])h.api.LS.set('lx-listen-first-'+id,{result:id===bad?'wrong':'right',replay:false})
  h.api.Studio.home()
  assert.match(h.$('#lx-focus').textContent,/Самооценка.*2 из 6/)
  assert(h.$('#lx-listeningNote').textContent.includes('2 из 3 · '+kind))
  for(const [id,result] of [['shirt','right'],['bus','skip'],['party','text']])
   h.api.LS.set('lx-listen-first-'+id,{result,replay:id==='shirt'})
  h.api.Studio.home()
  assert(!h.$('#lx-listeningNote'))
  assert.deepEqual(plan(),before)
  assert.equal(h.run('dueKeys().length'),0)
  h.close()
 }
}
run().then(hearing).then(dialoguePlan).catch(e=>{console.error(e);process.exit(1)})
