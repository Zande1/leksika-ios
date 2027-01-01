// Plan order retains the existing training shortcuts. Only one screen earns time.
const StudyPlan=(()=>{
 const keys=['cards','read','listen','exercises','dialogue','mistakes','grammar']
 const labels=['Карточки','Чтение','Аудирование','Упражнения','Диалог','Разбор ошибок','Грамматика']
 const order=[6,0,1,2,3,4,5]
 const {time}=StudyActivity
 const number=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?Math.floor(n):0
 const duration=()=>Math.min(360,Math.max(10,Math.round(Number(Studio.settings().minutes)||90)))
 const dayAt=stamp=>today(new Date(stamp))
 let clock,course,unhook,alarm,strip,viewData,cache,hostActive=true
 function profile(list){
  const words=list||[...S.words.values()].filter(w=>w.k&&w.status!==-1)
  const hasLesson=[...S.lessons.values()].some(l=>l.text),queue=dueKeys()
  const due=queue.filter(k=>S.words.get(k)?.last).length
  const usable=words.filter(w=>ReaderWords.usable(w.tr))
  const mistakes=usable.some(w=>w.lapses||Object.values(w.skills||{}).some(p=>Array.isArray(p)&&p[0]<p[1]))
  const focus=StudyInsights.focus({hasLesson,usable:usable.length,due,mistakes,hasWords:words.length})
  const weights=[queue.length||session?2:0,hasLesson?3:0,hasLesson?2:0,usable.length||hasLesson?2:0,NATIVE&&canAsk()?2:0,mistakes?1:0,3]
  const boost=focus&&focus.score>=.3&&weights[focus.goal]?focus.goal:1
  if(weights[boost])weights[boost]+=2
  return {weights,focus}
 }
 function valid(s){
  return s&&Array.isArray(s.weights)&&s.weights.length===keys.length&&
   s.weights.every(w=>Number.isInteger(w)&&w>=0&&w<=10)&&s.weights[6]>0&&
   Number.isInteger(s.minutes)&&s.minutes>=10&&s.minutes<=360
 }
 function split(w,minutes){
  const total=w.reduce((a,b)=>a+b,0)
  const plan=w.map(v=>Math.floor(minutes*v/total))
  plan[6]+=minutes-plan.reduce((a,b)=>a+b,0)
  // Even a ten-minute plan must offer every selected activity at least a minute.
  w.forEach((v,i)=>{
   if(v>0&&!plan[i]){
    const donor=plan.indexOf(Math.max(...plan))
    if(plan[donor]>1){plan[donor]--;plan[i]++}
   }
  })
  return plan
 }
 const row=d=>S.days[d]||(d===today()?dayRec():(S.days[d]={}))
 function targets(d,resize=false,proposed){
  const r=row(d)
  if(cache?.source===r.study&&r.study&&cache.date===d&&!resize)return cache.plan
  let s=r.study
  if(!valid(s)){
   s=r.study={minutes:duration(),weights:(proposed||profile()).weights,ms:{}}
   saveDay()
  }else if(resize&&s.minutes!==duration()){
   s.minutes=duration();s.changedAt=Date.now();saveDay()
  }
  if(!s.ms||typeof s.ms!=='object'||Array.isArray(s.ms))s.ms={}
  const plan=split(s.weights,s.minutes)
  cache={date:d,source:s,plan}
  return plan
 }
 function elapsed(d,k){
  if(k==='grammar'){
   const g=course?course.day(d):gramDays()[d]
   return Math.max(number(g?.act)*1000,number(g?.activeMs))
  }
  const r=S.days[d]
  return Math.max(number(r?.study?.ms?.[k]),k==='read'?number(r?.rsec)*1000:0)
 }
 function summary(d=today()){
  const amounts=keys.map(k=>Math.floor(elapsed(d,k)/1000))
  const actual=amounts.reduce((x,v)=>x+v,0)
  const s=S.days[d]?.study
  const minutes=valid(s)?s.minutes:duration()
  const plan=valid(s)?split(s.weights,minutes):null
  const credited=plan?amounts.reduce((x,v,i)=>x+Math.min(v,plan[i]*60),0):Math.min(actual,minutes*60)
  return {minutes,actual,credited,left:minutes*60-credited,amounts,plan}
 }
 function caption(){
  const {minutes,credited,left}=summary()
  return left?'План на день · '+time(credited*1000)+' из '+minutes+' мин':'План на день выполнен'
 }
 function credit(d,k,ms){
  const plan=targets(d),goal=plan[keys.indexOf(k)]*60000,was=elapsed(d,k)
  if(k==='grammar')course?.credit(d,ms)
  else{
   const r=row(d)
   r.study.ms[k]=was+ms
   if(k==='read'){
    r.rsec=Math.floor((was+ms)/1000)
    pageMs+=ms
   }
  }
  if(goal&&was<goal&&was+ms>=goal&&d===today()){
   const complete=summary(d).left===0
   toast(complete?'План на день выполнен!':labels[keys.indexOf(k)]+' · цель на сегодня выполнена',null,null,4500)
  }
 }
 function write(k){
  if(k==='grammar')course?.save()
  if(db)saveDay()
  else persistNow()
 }
 const pct=(value,total)=>total?Math.min(100,100*value/total):0
 const glyphs={
  cards:'M5 8h14v12H5zM7 4h10M9 12h6M9 16h3',
  listen:'M4 13v-2a8 8 0 1 1 16 0v2M4 13h4v7H6a2 2 0 0 1-2-2zM20 13h-4v7h2a2 2 0 0 0 2-2z',
  exercises:'M5 19l1-4L17 4l3 3L9 18zM14 7l3 3M13 20h7',
  dialogue:'M5 5h14v11H9l-4 4zM9 10h6',mistakes:'M4 5v5h5M4 10a8 8 0 1 1 2 8M9 13l2 2 4-5',
  done:'M5 12l5 5L20 7',pause:'M8 5v14M16 5v14',play:'M7 5l11 7-11 7z',
  watch:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8v5l3 2M10 1h4'
 }
 function icon(k){
  if(k==='read'||k==='grammar')return glyph(k==='read'?'library':'grammar')
  return '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>'
 }
 function meter(percent){
  return '<span class="study-track" aria-hidden="true"><i style="width:'+percent+'%"></i></span>'
 }
 function board(list){
  clock.select()
  const guide=profile(list),d=today(),plan=targets(d,false,guide)
  const focus=guide.focus,advice=StudyInsights.pace(duration())
  const storyButton=(book,label)=>book?'<button type="button" class="btn" data-reading-book="'+esc(book.slug)+'">'+label+' · '+book.level+' · '+esc(book.title)+'</button>':''
  const reading=TextPractice.readingNote(),routes=[],listening=TextPractice.listeningNote(routes)
  const audioButton=(id,label,reason)=>'<button type="button" class="btn" aria-describedby="listenReason-'+reason+'" data-listen="'+esc(id)+'">'+esc(label)+'</button>'
  const listenActions=routes.map(({kind,review,next,single})=>
   '<div class="small" id="listenReason-'+review+'">'+esc(kind)+' · по желанию. '+(single?'В первом ответе ошибка. Одной попытки мало для вывода. ':'')+(next?.stepUp?'Новые диалоги A1 на этот навык закончились. Можно попробовать другой уровень или разобрать ошибку.':next?'Проверь тот же навык в другой ситуации.':' · Новых фрагментов для независимого подтверждения пока нет.')+'</div>'+
   '<div class="pr-actions">'+(next?audioButton(next.id,next.label+' · '+next.level,review):'')+
   audioButton(review,'Разобрать ошибку',review)+'</div>').join('')
  const {amounts,minutes,actual,credited,left}=summary(d)
  const extra=actual-credited
  function item(i){
   const goal=plan[i],seconds=amounts[i],remaining=goal*60-seconds
   const complete=!!goal&&remaining<=0
   const desc=!goal?'Вне плана':complete?('Готово'+(remaining?' · +'+time(-remaining*1000):'')):'Осталось '+time(remaining*1000)
   return '<button class="study-row'+(complete?' goal-met':'')+'" id="lx-plan'+i+'" type="button">'+
    '<span class="study-icon">'+icon(complete?'done':keys[i])+'</span>'+
    '<span class="study-body"><span class="study-title"><b>'+labels[i]+'</b><span><strong>'+time(seconds*1000)+'</strong>'+(goal?' из '+goal+' мин':'')+'</span></span>'+
    '<span class="study-status">'+(goal?meter(pct(seconds,goal*60)):'')+'<small>'+desc+'</small></span></span>'+glyph('arrow')+'</button>'
  }
  const planned=order.filter(i=>plan[i]),others=order.filter(i=>!plan[i]&&(amounts[i]||(i===0&&guide.weights[0])))
  const percent=100*credited/(minutes*60)
  return '<section id="lx-plan" aria-labelledby="studyTitle">'+
   '<div class="study-top"><h2 id="studyTitle">План на день</h2><button class="study-edit" type="button" aria-label="Изменить время занятий, сейчас '+minutes+' мин" id="lx-duration" aria-expanded="false" aria-controls="lx-planEdit">'+minutes+' мин'+icon('exercises')+'</button></div>'+
   '<div class="study-presets" role="group" aria-label="Цель на день в минутах">'+
   [15,30,60,90].map(n=>'<button type="button" class="btn" data-goal="'+n+'" aria-label="Цель на день — '+n+' минут" aria-pressed="'+(minutes===n)+'">'+n+' мин</button>').join('')+'</div>'+
   '<p class="small">Выбери удобное время. Цель не меняет число повторений и их сроки.</p>'+
   '<form id="lx-planEdit" hidden><label>Минут в день<input id="lx-goalMinutes" type="number" inputmode="numeric" min="10" max="360" step="1" required value="'+minutes+'"></label><button class="btn primary" type="submit">Применить</button></form>'+
   '<div class="study-summary'+(left?'':' goal-met')+'"><div class="study-total"><span>'+icon('watch')+(left?'По плану':'План выполнен')+'</span><b>'+Math.floor(percent)+'%</b></div>'+
   '<div class="study-value"><strong>'+time(credited*1000)+'</strong> из '+minutes+' мин</div>'+meter(percent)+
   '<div class="study-total"><span>'+(left?'Осталось '+time(left*1000):'Все цели достигнуты')+'</span><span>'+planned.filter(i=>amounts[i]>=plan[i]*60).length+' из '+planned.length+' целей</span></div>'+
   (extra?'<div class="study-extra">Всего за день '+time(actual*1000)+' · дополнительно '+time(extra*1000)+'</div>':'')+'</div>'+
   (focus?'<button type="button" class="study-suggest" id="lx-focus" data-key="'+focus.key+'"><span><small>Стоит потренировать</small><b>'+esc(focus.title)+'</b><small>'+esc(focus.note)+'</small></span>'+glyph('arrow')+'</button>':'')+
   (reading?'<div id="lx-readingNote"><p class="small">'+esc(reading.text)+'</p><div class="pr-actions">'+
    storyButton(reading.next,'Новый текст')+storyButton(reading.review,'Разобрать ошибку')+'</div></div>':'')+
   (listening?'<p class="small" id="lx-listeningNote">'+esc(listening)+'</p>'+listenActions:'')+
   '<div class="study-list">'+planned.map(item).join('')+others.map(item).join('')+'</div>'+
   (advice?'<div class="study-pace"><span>Обычная длительность занятия за последние две недели · <b>'+advice.median+' мин</b></span><small>Медиана за '+advice.n+' учебн. дн., без сегодняшнего дня</small><button id="lx-usePace" type="button" class="btn" data-minutes="'+advice.recommended+'">Предложить цель · '+advice.recommended+' мин</button></div>':'')+
   '<details class="study-help"><summary>Как считается время</summary><p>Таймер идёт во время занятия. Меню и выбор заданий не считаются. В другой вкладке, при потере фокуса или блокировке экрана он сразу ставится на паузу.</p>'+
   '<p>Через минуту без действий таймер остановится. Коснись экрана, пролистай текст или продолжи ввод, чтобы запустить его. Во время озвучки текста можно просто слушать. После окончания озвучки коснись текста или прокрути его, чтобы продолжить отсчёт. После ручной паузы нажми «Продолжить».</p>'+
   '<p>План на день учитывает доступные занятия, результаты за 14 дней и ошибки в предлогах. Цели по разделам сохраняются до 04:00. Рекомендация может меняться по ходу дня.</p>'+
   '<p>Время показано в минутах и секундах, после часа добавляются часы. Каждая цель заполняется отдельно. Дополнительное время сохраняется в итоге за день. Новый план начинается в 04:00 по местному времени.</p></details></section>'
 }
 function bindBoard(home){
  for(const button of document.querySelectorAll('#lx-readingNote [data-reading-book]')){
   button.onclick=()=>{
    const book=StoryShelf.books.find(b=>b.slug===button.dataset.readingBook)
    if(book){Studio.close();StoryShelf.openBook(book)}
   }
  }
  const btn=$('#lx-duration'),form=$('#lx-planEdit'),input=$('#lx-goalMinutes')
  btn.onclick=()=>{
   form.hidden=!form.hidden;btn.setAttribute('aria-expanded',String(!form.hidden))
   if(!form.hidden){input.focus();input.select()}
  }
  const suggested=$('#lx-usePace')
  if(suggested)suggested.onclick=()=>{
   if(form.hidden)btn.click()
   input.value=suggested.dataset.minutes;input.focus();input.select()
   form.scrollIntoView?.({block:'center'})
  }
  for(const preset of document.querySelectorAll('#lx-plan [data-goal]')){
   preset.onclick=()=>saveGoal(Number(preset.dataset.goal))
  }
  form.onsubmit=e=>{
   e.preventDefault()
   saveGoal(Number(input.value))
  }
  function saveGoal(minutes){
   if(!Number.isInteger(minutes)||minutes<10||minutes>360){toast('Укажи от 10 до 360 минут');return}
   if(!LS.set('lx-studio',{...LS.get('lx-studio',{}),minutes})){toast('Не удалось сохранить цель');return}
   targets(today(),true);persistNow();home();
   ($('#lx-plan [data-goal="'+minutes+'"]')||$('#lx-duration')).focus({preventScroll:true})
   toast('Цель обновлена. Время занятий сохранено.')
  }
 }

 function paint(k,state,d,force){
  if(!k){
   if(strip?.parentElement)strip.remove()
   viewData=null
   return
  }
  const studio=$('#lx-studio')
  const container=studio?studio.querySelector('header'):k==='grammar'?$('#gramLayer'):$('header.top')
  if(!container)return
  const i=keys.indexOf(k),ms=elapsed(d,k),seconds=Math.floor(ms/1000)
  const goal=targets(d)[i],complete=goal>0&&seconds>=goal*60
  const paused=state!=='running'
  if(!strip){
   strip=document.createElement('div')
   strip.id='studyClock'
   strip.innerHTML='<div class="study-live"><span class="study-heading"><span class="study-name"></span><small></small></span><span class="study-counter" role="timer" aria-live="off"><strong></strong><span></span></span><button type="button" class="study-toggle"></button>'+meter(0)+'</div>'
   strip.querySelector('button').onclick=()=>clock.toggle()
  }
  if(strip.parentElement!==container){
   if(k==='grammar')container.prepend(strip)
   else container.append(strip)
   force=true
  }
  const sk=k+'/'+d+'/'+state+'/'+goal+'/'+complete
  if(sk!==viewData?.key||force){
   strip.dataset.state=state;strip.dataset.activity=k
   strip.classList.toggle('goal-met',complete)
   $('.study-name',strip).textContent=labels[i]
   $('.study-heading small',strip).textContent=state==='manual'?'На паузе':paused?'Автопауза':''
   $('.study-counter span',strip).textContent=goal?' / '+goal+' мин'+(complete?' ✓':''):''
   $('.study-track',strip).hidden=!goal
   const toggle=$('button',strip)
   toggle.setAttribute('aria-label',(paused?'Продолжить отсчёт':'Приостановить отсчёт')+' · '+labels[i])
   toggle.innerHTML=icon(paused?'play':'pause')+(paused?'Продолжить':'Пауза')
   toggle.title=state==='manual'?'На паузе до нажатия «Продолжить»':paused?'Таймер запустится при следующем действии':'Приостановить отсчёт'
  }
  if(force||sk!==viewData?.key||viewData?.seconds!==seconds){
   $('.study-counter strong',strip).textContent=time(ms)
   $('.study-counter',strip).setAttribute('aria-label',labels[i]+' · '+(paused?'пауза':'идёт отсчёт')+' · '+time(ms)+(goal?' из '+goal+' мин':'')+(complete?' · цель достигнута':''))
   $('.study-track i',strip).style.width=pct(seconds,goal*60)+'%'
   viewData={key:sk,seconds}
  }
 }
 function current(){
  if(mode==='loading')return ''
  const panel=$('#lx-studio')
  if(panel)return panel.dataset.activity||''
  if(view==='grammar'&&!$('#gramLayer')?.hidden&&course?.active())return 'grammar'
  if(view==='read'&&!reading?.paused&&spans.length&&S.lessons.has(curLesson)&&!finishedVisit)return 'read'
  if(view==='cards'&&session&&session.i<session.q.length)return 'cards'
  return ''
 }
 function sync(){clock.select(current())}
 function connect(adapter){
  if(adapter.frame!==$('#gramLayer iframe'))return null
  unhook?.()
  course=adapter
  unhook=clock.inputs(adapter.win)
  sync()
  return {sync,flush:clock.flush,playback:clock.playback}
 }
 function refresh(){
  if(mode==='loading')return
  if($('#lx-plan')){
   if($('#lx-planEdit')&&!$('#lx-planEdit').hidden)return
   const select=$('#lx-lesson'),lesson=select?.value,top=$('#lx-studio').scrollTop
   Studio.home()
   if(lesson&&$('#lx-lesson')&&S.lessons.has(lesson)){
    $('#lx-lesson').value=lesson
    $('#lx-lesson').onchange?.()
   }
   $('#lx-studio').scrollTop=top
  }else if(view==='today'&&!$('#lx-studio'))dashboard()
  else if(view==='progress')renderProgress()
  else sync()
 }
 function dayCheck(){
  clearTimeout(alarm)
  const next=new Date()
  next.setHours(4,0,0,0)
  if(next.getTime()<=Date.now())next.setDate(next.getDate()+1)
  alarm=setTimeout(()=>{clock.check();dayCheck()},Math.max(1,next.getTime()-Date.now()+10))
 }
 // The same study record may arrive from a suspended tab or an imported
 // backup. These are cumulative counters. Adding them would count a day twice.
 function merge(d,other,importing=false){
  if(!other||typeof other!=='object'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false
  const r=row(d),local=r.study,remote=other.study
  const take=!!valid(remote)&&(!valid(local)||(!importing&&number(remote.changedAt)>number(local.changedAt)))
  let changed=StudyInsights.merge(r,other)||take
  if(valid(local)||take){
   const base=take?remote:local,ms={}
   for(const k of keys){
    if(k==='grammar')continue
    const a=number(local?.ms?.[k]),b=number(remote?.ms?.[k])
    if(a||b)ms[k]=Math.max(a,b)
    if(b>a)changed=true
   }
   if(changed){
    r.study={minutes:base.minutes,weights:base.weights.slice(),ms,changedAt:number(base.changedAt)}
    cache=null
   }
  }
  const seconds=Math.max(number(other.rsec),Math.floor(number(r.study?.ms?.read)/1000))
  if(seconds>number(r.rsec)){r.rsec=seconds;changed=true}
  return changed
 }
 function receive(key,record){
  if(!record?.days||mode!=='local'||NATIVE)return false
  const d=today()
  if(key==='lx2')return merge(d,record.days[d])
  const incoming=record.days[d]
  if(!incoming)return false
  if(course)return course.merge(d,incoming)
  return true
 }
 function onChange(e){
  if(!['lx2','gr1'].includes(e.key)||!e.newValue)return
  let record
  try{record=JSON.parse(e.newValue)}catch{return}
  if(receive(e.key,record)&&!document.hidden)refresh()
 }
 function resumeTab(){
  if(mode!=='local'||NATIVE||document.hidden)return
  const main=receive('lx2',LS.get('lx2',null))
  const grammar=receive('gr1',LS.get('gr1',null))
  if(main||grammar||$('#lx-plan')||view==='today')refresh()
 }
 function setHostActive(active){
  hostActive=active===true
  if(!hostActive)clock.hold()
 }
 function start(){
  clock=StudyActivity.create({day:dayAt,credit,write,paint,probe:k=>{
   if(k==='read')probeReaderAudio()
  },visible:()=>hostActive,roll:()=>queueMicrotask(()=>{
   // An idle cards screen still has yesterday's queue and start handler.
   if(mode!=='loading')refreshRetries()
   refresh()
  })})
  clock.watch();dayCheck()
  window.addEventListener('storage',onChange)
  window.addEventListener('pageshow',e=>{dayCheck();if(e.persisted)resumeTab()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){dayCheck();resumeTab()}})
 }
 return {start,sync,connect,board,bindBoard,caption,summary,elapsed,merge,setHostActive,
  leave:()=>clock.select(),flush:()=>clock.flush(),playback:()=>clock.playback(),
  clipStarted:()=>{if(clock.kind==='listen')clock.touch()},
  playbackEnded:()=>{if(clock.kind==='read'&&clock.state==='running')clock.hold()},
  foreground:()=>hostActive&&!document.hidden&&(!document.hasFocus||document.hasFocus()),
  resize:()=>{targets(today(),true)},get state(){return clock.state},get activity(){return clock.kind}}
})()
