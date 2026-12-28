// Stable ids, additional practice only. Existing steps and saved sessions keep their ids.
const clinicDrills={
 'ps1.d':[
 ['The workshop ___ at eight every weekday. (open)','opens'],
 ['Our buses ___ every ten minutes. (leave)','leave'],
 ['A mechanic check the brakes every Friday.','A mechanic checks the brakes every Friday.','fix']],
 'pron.d':[["The robot stopped because ___ battery was flat. (its / it's)",'its']],
 'was.c':[['Where ___ your tools yesterday? (be)','were']],
 'irr.c':[['What did you ___ at the market? (buy)','buy']],
 'will.d':[
 ['We have a plan. We ___ repaint the kitchen. (be going to)','are going to'],
 ['Maya has decided. She ___ study nursing. (be going to)','is going to'],
 ['I have saved enough. I ___ buy a bike. (be going to)','am going to'],
 ['They is going to move next spring.','They are going to move next spring.','fix']],
 'some.c':[['We need ___ information about the route. (a / some)','some']],
 'one.d':[['Would you like ___ rice? (one / some)','some']],
 'prep.b':[['We met on last Tuesday.','We met last Tuesday.','fix']],
 'soneither.d':[['“I can’t swim.” — “But I ___!” (can / can’t)','can']],
 'inf.d':[['You must to wear safety glasses.','You must wear safety glasses.','fix']],
 'pass.c':[['The mural was painted ___ a local artist.','by'],['The results were checked ___ two independent labs. (by / with)','by']],
 'pass.d':[['The bridge ___ in 1998. (build, Past Simple Passive)','was built'],['All orders ___ before shipping. (check, Present Simple Passive)','are checked']],
 'pastperf.d':[['She locked the door, then ___ the bus. (catch, Past Simple)','caught']],
 'usedto.d':[['These days he usually ___ to work. (cycle)','cycles'],['Now my parents usually ___ at home. (eat)','eat']],
 'if2.d':[['If our train ___ on time, we’ll catch the ferry. (arrive)','arrives'],['We will call you if we ___ help. (need)','need'],['If Lena ___ the exam, she will apply for the job. (pass)','passes']],
 'reported.c':[['“I lost my keys.” → Mia said she had lost ___ keys.','her'],['“We sold our flat.” → The twins said they had sold ___ flat.','their'],['“I cut myself.” → Leo said he had cut ___.','himself']],
 'if3.d':[['If I lived closer, I ___ there every day. (walk, would)','would walk']],
 'causative.c':[['I ___ the shelf myself yesterday. (build)','built']],
 'phr.c':[['Please turn the radio ___. I need silence. (off / up)','off']],
 'mixcond.c':[['If she ___ the map yesterday, she wouldn’t be lost now. (read)','had read'],['If I ___ Italian, I would have understood the guide yesterday. (speak, Past Simple)','spoke']],
 'mixcond.d':[['If I had taken that train, I ___ on time yesterday. (arrive, would)','would have arrived'],['If he were here now, he ___ us. (help, would)','would help']],
 'ndrel.d':[['The jacket ___ I bought fits perfectly. (that / what)','that'],['The colleague ___ helped me works upstairs. (who / which)','who'],['The drill ___ broke was brand new. (which / who)','which'],['The photo ___ you sent is beautiful. (that / whose)','that']],
 'punct.d':[['We study english on Fridays.','We study English on Fridays.','fix'],['Last monday I met Anna.','Last Monday I met Anna.|Last Monday, I met Anna.','fix']],
 'tags.d':[["Let’s check the figures, ___?",'shall we'],["I'm next, ___?","aren't I|am I not"]],
 'pcps.a':[['I normally work at home, but this week I ___ a desk in town. (rent, temporary arrangement)','am renting']],
 'pcps.c':[['Now I ___ why the motor stopped. (understand)','understand']],
 'pcps.b':[['The last train ___ at nine tonight. (leave, timetable, Present Simple)','leaves']]
}
for(const [key,rows] of Object.entries(clinicDrills)){
 const [u,rule]=key.split('.'),unit=UNIT(u)
 rows.forEach(([q,a,t='gap'],i)=>{
  const id='clinic.'+key+'.'+i,it={id,u,t,q,ans:a.split('|'),strict:true,rule,extra:[]}
  if(!unit.rules[rule]||ITEMS.has(id))throw Error(key)
  ITEMS.set(id,it);unit.list.push(it);unit.steps.at(-1).push(id);NPRACT++
 })
}
function refine(key,ru,en){
 const [id,r]=key.split('.')
 Object.assign(UNIT(id).rules[r],{ru,en})
}
refine('be1.b','В полном предложении о состоянии или месте по-английски нужен глагол. Она дома → She is at home.','Use be to link the subject to a state or location. She is at home.')
refine('pron.d',"Its показывает принадлежность. It’s может означать it is или it has.","Its shows possession. It’s can mean it is or it has.")
refine('pcps.a','Действие в процессе или временная ситуация → Continuous. Одного слова today мало.','Use the continuous for an action in progress or a temporary situation. Today alone is not enough.')
refine('pcps.b','Для привычки или расписания обычно нужен Simple. Сначала определи смысл.','Use the simple form for routines and timetables. Check the meaning first.')
refine('pcps.c','Состояния обычно выражаем через Simple. I think так передаёт мнение, а I’m thinking about it — процесс.','States normally take the simple form. Compare I think with I’m thinking about it.')
refine('will.d','Для намерения, которое уже сформировалось, подходит be going to. Для договорённости также возможен Present Continuous.','Use be going to for a prior intention. An arrangement can also take the present continuous.')
refine('ndrel.d','В определительной части без запятых можно использовать that. Пропустить относительное местоимение можно, если оно служит дополнением, а не подлежащим.','In defining relative clauses that is possible. Only an object relative pronoun can be omitted here.')
refine('mixcond.c','В этих гипотетических условиях после if нужна прошедшая форма. Would относится к результату.','In these hypothetical conditions use a past form after if. Would belongs in the result.')
const beTheory=UNIT('be1').th
beTheory.ru=beTheory.ru.replace('Перед профессией и вообще перед одним человеком или предметом ставим','Когда называем профессию или впервые упоминаем один неопределённый исчисляемый предмет, ставим')
beTheory.en=beTheory.en.replace('before one person or thing, e.g. a job','before a singular indefinite count noun, for example when naming a profession')
const contrasts={
 prep:['Meet me at the station. / I’m in the station.','В первом предложении назван ориентир для встречи. Во втором важно, что я уже внутри здания. Если предмет прикреплён к стене, скажи on the wall.','Договорись о встрече. Назови место, день и точное время.'],
 prepmov:['The keys are in my bag. / I put the keys into my bag.','В первом случае ключи уже в сумке. Во втором они переместились внутрь. С put возможен и in, а into подчёркивает движение через границу.','Опиши два предмета на столе, а затем скажи, куда ты их переложил.'],
 timeprep:['Send the file by five. / Stay here until five.','Файл можно отправить раньше пяти. Во втором случае человек остаётся на месте всё время до пяти. Сравни действие с результатом и состояние, которое длится.','Дай коллеге две инструкции. Укажи крайний срок и скажи, до какого момента нужно подождать.'],
 forsince:['I’ve lived here for a year. / I’ve lived here since May.','For измеряет длину отрезка, since отмечает его начало. После since можно добавить событие, например since I changed jobs.','Скажи, как давно ты учишь английский. Затем назови месяц или событие, с которого всё началось.'],
 vprep:['We discussed the plan. / We talked about the plan.','Обе фразы передают одну мысль. У discuss объект следует сразу, у talk тема присоединяется через about. Запоминай вместе глагол, предлог и короткое дополнение.','Расскажи о недавнем разговоре. Повтори мысль с discuss и talk about.'],
 prepby:['She came by bus. / She called me on the bus.','В первом случае назван способ передвижения без артикля. Во втором известно, где она была в момент звонка. Для такси говорят by taxi и in a taxi.','Скажи, как добираешься до работы и что обычно делаешь в дороге.'],
 adjprep:['She is good at swimming. / Swimming is good for her.','Первое предложение описывает умение. Во втором речь о пользе для человека. Переводить good отдельно от предлога здесь недостаточно.','Назови занятие, которое у тебя хорошо получается, и объясни, чем оно тебе полезно.'],
 nounprep:['The solution to the problem was simple. / We solved the problem quickly.','После существительного solution вопрос или проблема присоединяются через to. Глагол solve сразу принимает объект.','Опиши небольшую проблему и дважды расскажи о её решении.'],
 cprep:['Despite the rain, we played. / Although it was raining, we played.','После despite идёт существительное или форма на -ing. После although нужна часть предложения с подлежащим и сказуемым. У in spite of есть of, у despite его нет.','Расскажи о плане, который удалось выполнить вопреки трудностям. Перефразируй с although.'],
 prepc1:['I hope to see you. / I look forward to seeing you.','В первом предложении to вводит инфинитив. Проверь вторую конструкцию заменой на существительное. Можно сказать I look forward to the trip, поэтому перед действием нужна форма на -ing.','Закончи деловое письмо и напиши, какой встречи ждёшь.'],
 indq:['Where does he work? / Do you know where he works?','В прямом вопросе есть does. Во второй фразе вопрос уже выражен через Do you know, поэтому дальше идёт обычный порядок слов. Окончание -s возвращается к works.','Узнай у прохожего, где находится банк и во сколько он открывается. Начни с Could you tell me.'],
 pastperf:['When we arrived, the film started. / When we arrived, the film had started.','В первом случае фильм начался в момент прихода. Во втором начало уже осталось позади. Сначала найди точку отсчёта в прошлом, затем выбери событие, которое было раньше.','Опиши два события вчерашнего вечера сначала по порядку, затем со второго события.'],
 ppc:['I’ve read three chapters. / I’ve been reading for an hour.','В первом случае важен объём выполненной работы. Во втором — процесс за последний час. Само по себе for не обязывает использовать Continuous.','Расскажи, сколько времени ты занимаешься и сколько упражнений успел сделать.'],
 if3:['If I left now, I’d catch the train. / If I had left earlier, I’d have caught the train.','В первом случае я ещё могу успеть. Во втором поезд ушёл и я мысленно меняю прошлое. В части с if используй had left, в результате — would have caught.','Придумай, как можно изменить завтрашний план, а потом порассуждай о вчерашнем решении.'],
 invers:['I had never seen such a storm. / Never had I seen such a storm.','Во второй фразе never вынесено вперёд для усиления. За ним идёт had, затем I. Если вспомогательного глагола нет, его добавляют, например Rarely do we agree.','Усиль короткую фразу о редком событии через Never или Rarely.'],
 subj:['He goes home early. / I suggest that he go home early.','В первом предложении сообщается факт. Во втором звучит рекомендация, поэтому в формальном стиле возможна базовая форма go даже после he. Часто встречается и should go.','Напиши рекомендацию руководителю и передай её ещё раз с should.'],
 idstruct:['The room was almost empty. / The room was as good as empty.','Обе конструкции передают близость к результату. Во второй говорящий считает, что разница уже несущественна. Good здесь не оценивает качество комнаты.','Сообщи коллеге, что работа практически закончена, и уточни, что ещё осталось сделать.'],
 pcps:['I work nights. / I’m working nights this week.','В первом случае это обычный график. Во втором — временная смена. Слова now недостаточно. В Now I understand речь о состоянии.','Опиши обычный рабочий день и одно отличие на этой неделе.'],
 ps2:['She works. / She doesn’t work.','Окончание третьего лица переходит к does. В основном глаголе второе -s уже не нужно.','Расскажи о привычке друга и о том, чего он никогда не делает.'],
 pc2:['Is she working? / Does she work here?','Спроси про действие прямо сейчас через is + -ing. Для постоянного места работы используй does и начальную форму.','Спроси коллегу про его обычный график и текущую задачу.'],
 art:['I saw a dog. / The dog followed me.','Слушатель впервые узнаёт о собаке. Во второй фразе уже понятно, о какой собаке речь.','Введи в рассказ один предмет и упомяни его снова.'],
 pp1:['I lost my key yesterday. / I’ve lost my key.','Yesterday помещает событие в законченное прошлое. Во второй фразе важен результат сейчас — ключа нет.','Скажи, что изменилось, затем уточни, когда это произошло.'],
 if2:['If I get the job, I’ll move. / If I got the job, I’d move.','В первом случае я считаю вариант реальным. Во втором я представляю ситуацию с большей дистанцией. Got здесь не сообщает о прошлом.','Дай два ответа о переезде с разной степенью уверенности.'],
 ndrel:['My sister who lives in Perth called. / My sister, who lives in Perth, called.','Без запятых мы уточняем, какая сестра. С запятыми она уже известна, а город — добавочная деталь.','Представь двух коллег и уточни, о ком из них говоришь.'],
 graphs:['Sales rose by 20 units. / Sales rose to 20 units.','By показывает размер изменения, to — конечное значение. При росте с 30 до 50 верны by 20 и to 50.','Опиши рост с 45 до 60 двумя способами. Проверь числа.'],
 essay:['Although fares fell, traffic increased. / Fares fell, but traffic increased.','Оба предложения выражают контраст. В этой конструкции не ставь but сразу после придаточного с although.','Сформулируй своё мнение о транспорте и добавь уступку. Проверь, где главное предложение.'],
 sppart3:['People drive because buses are slow. / If buses were faster, fewer people might drive.','Первая фраза объясняет причину. Вторая предлагает возможное следствие и оставляет место для сомнения.','Запиши устный ответ о своём городе, прослушай и переформулируй одно слишком категоричное утверждение.']
}
for(const [id,[pair,why,task]] of Object.entries(contrasts)){
 const u=UNIT(id)
 u.th.ru+='<p><b>Сравни смысл</b></p><p>'+pair+'</p><p>'+why+'</p><p><b>Твоя очередь</b> · '+task+'</p>'
 u.fw.ru+=' '+task
}

// Classify performance on the tagged rule, never infer a psychological cause.
const skillKey=it=>it.u+'.'+it.rule
const trackable=it=>it&&!['sppron','spstress','spsound'].includes(it.u)&&!!UNIT(it.u)?.rules[it.rule]&&!['dict','text','errs'].includes(it.t)
function clinicHistory(){
 if(!S.clinic){
  S.clinic={}
  for(const row of S.log||[]){
   const it=ITEMS.get(row.id)
   if(!trackable(it)||!S.items[it.id]?.w||S.items[it.id].r>S.items[it.id].w)continue
   const key=skillKey(it)
   S.clinic[key]=[{id:it.id,day:row.at,result:'prior'}]
  }
 }
 return S.clinic
}
function noteAttempt(s,r){
 const st=s.state,it=st.it
 if(!trackable(it)||s.tried.has(st.base.id)||r.res==='typo')return
 const db=clinicHistory(),key=skillKey(it),hist=db[key]||[],day=dayKey()
 if(hist.some(x=>x.day===day&&x.id===it.id&&x.result!=='prior'))return
 st.clinicUndo={key,hist}
 const result=st.helped?'help':r.res==='bad'?'miss':st.mode==='mc'?'pick':'produce'
 db[key]=[...hist.filter(x=>x.result!=='prior'),{id:it.id,day,result,cause:result==='miss'?st.cause:undefined}].slice(-10)
}
function undoClinic(st){
 if(st.clinicUndo){const {key,hist}=st.clinicUndo;clinicHistory()[key]=hist;delete st.clinicUndo}
}
function clinicRanks(only){
 const out=[],today=dayKey(),db=clinicHistory()
 for(const [key,hist] of (only?[[only,db[only]||[]]]:Object.entries(db))){
  if(!Array.isArray(hist))continue
  const h=hist.filter(x=>x&&typeof x.day==='string'&&ITEMS.has(x.id)&&skillKey(ITEMS.get(x.id))===key)
  const last=h.findLastIndex(x=>['miss','help','prior'].includes(x.result))
  if(last<0)continue
  const tail=h.slice(last+1),recent=h.slice(-8),miss=recent.filter(x=>x.result==='miss')
  const ids=new Set(miss.map(x=>x.id)),separate=new Set(tail.map(x=>x.id)).size>=2
  const delayed=tail.some(x=>x.day>h[last].day&&x.result==='produce')
  if(separate&&delayed)continue
  const weak=ids.size>=2&&miss.length/recent.filter(x=>x.result!=='help').length>=.25
  const label=h[last].result==='prior'?'Из прежних ошибок':separate?'Проверить без вариантов':weak?'Повторяющиеся ошибки':h[last].result==='help'?'После подсказки':'Проверить ещё раз'
  const it=ITEMS.get(h[last].id),u=UNIT(it.u)
  const wait=separate&&h.at(-1).day===today
  const cause=h[last].cause
  out.push({key,u,it,label,wait,weak,h,cause,miss:miss.length,n:recent.filter(x=>!['prior','help'].includes(x.result)).length,
    score:(wait?-20:0)+(weak?5:0)+miss.length*2-tail.length+(h.at(-1).day<today?2:0)})
 }
 return out.sort((a,b)=>b.score-a.score||b.h.at(-1).day.localeCompare(a.h.at(-1).day))
}
function clinicQueue(rows,limit=8){
 const pools=rows.slice(0,3).map(row=>{
  const pool=shuffle(row.u.list.filter(it=>skillKey(it)===row.key&&trackable(it)&&!it.test))
  const rank=it=>(row.h.some(x=>x.id===it.id)?10:0)+(S.items[it.id]?2:0)+(it.t==='mc'?3:0)
  return pool.sort((a,b)=>rank(a)-rank(b))
 })
 const q=[]
 while(q.length<limit&&pools.some(p=>p.length)){
  for(const p of pools)if(p.length&&q.length<limit){
   const j=p.findIndex(it=>!q.some(x=>x.t===it.t&&x.u===it.u&&x.rule===it.rule)&&!S.items[it.id]&&it.t!=='mc')
   q.push(p.splice(Math.max(0,j),1)[0])
  }
 }
 return q.map(it=>it.id)
}
function clinicCheckpoint(){
 const c=S.clinicRun
 if(!c||!Array.isArray(c.q)||!Number.isInteger(c.i)||c.i<1||c.i>=c.q.length)return null
 if(!Number.isInteger(c.total)||c.total<1||c.total>c.q.length||!Number.isInteger(c.right)||!Number.isInteger(c.wrong)||c.right+c.wrong>c.total)return null
 if(!Array.isArray(c.tried)||!Array.isArray(c.shownIds)||!c.again||typeof c.again!=='object')return null
 if(!c.q.every(id=>{const it=ITEMS.get(id);return trackable(it)&&!it.test}))return null
 return c
}
function showClinic(){
 if(!['course','stats','review'].includes(view.name))return
 const rows=clinicRanks(),home=view.name==='course',stats=view.name==='stats',run=clinicCheckpoint()
 if(home&&!rows.length&&!run)return
 const box=document.createElement('section')
 box.className='panel clinic'
 const top=rows[0],ready=rows.filter(x=>!x.wait),q=run?[]:clinicQueue(ready)
 box.innerHTML='<div class="clinicTag">Моя грамматика</div>'
 if(run){
  const resume=document.createElement('div')
  const left=run.q.length-run.i
  resume.innerHTML='<b>Тренировка по ошибкам</b><div class="small muted">Осталось '+left+' '+plural(left,'задание','задания','заданий')+' с учётом повторов</div>'+
   '<button class="btn primary big" id="resumeClinic">Продолжить тренировку</button>'+
   '<button class="linkbtn" id="endClinic">Завершить досрочно</button>'
  resume.querySelector('#resumeClinic').onclick=()=>startSession({kind:'clinic',q:run.q,resume:run})
  resume.querySelector('#endClinic').onclick=()=>{delete S.clinicRun;saveNow();render();tip('Ответы учтены. Можно начать новую тренировку.')}
  box.append(resume)
 }
 if(!top&&!run)box.innerHTML+='<b>Пока нет правил для разбора</b><div class="muted small">Решай задания курса. Здесь появятся ошибки и ответы с подсказкой.</div>'
 if(top){
  function ruleView(row){
   const wrap=document.createElement('div')
   const info=row.wait?'Вернись завтра для проверки по памяти':row.label
   wrap.innerHTML='<div class="small muted">'+info+(row.n?' · ошибок '+row.miss+' из '+row.n:'')+'</div><b>'+esc(row.u.en)+'</b><div>'+esc(row.u.rules[row.it.rule][S.lang]||row.u.rules[row.it.rule].ru)+'</div>'
   if(row.cause&&Object.hasOwn(Coach.forms,row.cause)){
    const count=row.h.slice(-8).filter(x=>x.result==='miss'&&x.cause===row.cause).length
    const detail=document.createElement('details')
    detail.className='cause'
    detail.innerHTML='<summary>'+esc(Coach.forms[row.cause][0])+(count>1?' · '+count+' '+plural(count,'раз','раза','раз'):'')+'</summary>'+esc(Coach.forms[row.cause][1])
    wrap.append(detail)
   }
   if(!home&&row.it.q&&!row.it.test){
    const sample=document.createElement('details')
    sample.className='small'
    sample.innerHTML='<summary>Пример по этому правилу</summary>'+esc(row.it.q)+'<br><b>'+esc(row.it.ans[0])+'</b>'
    wrap.append(sample)
   }
   const btn=document.createElement('button')
   btn.className='linkbtn';btn.textContent='Разобрать правило'
   btn.onclick=()=>{unitPane='rule';go('unit',row.u.id)}
   wrap.append(btn)
   if(!home&&!run){
    const train=document.createElement('button')
    train.className='linkbtn';train.textContent='Тренировать отдельно'
    train.onclick=()=>startSession({kind:'clinic',q:clinicQueue([row],5)})
    wrap.append(train)
   }
   return wrap
  }
  for(const row of rows.slice(0,home?1:3))box.append(ruleView(row))
  if(stats&&rows.length>3){
   // A long history can contain hundreds of rules. Construct the extra
   // controls only when the learner expands them, in groups of 12.
   const more=document.createElement('details'),next=document.createElement('button')
   more.className='otherRules'
   more.innerHTML='<summary>Ещё правил · '+(rows.length-3)+'</summary>'
   next.className='btn';next.id='moreRules'
   let cursor=3
   function appendBatch(){
    const end=Math.min(cursor+12,rows.length)
    while(cursor<end)more.insertBefore(ruleView(rows[cursor++]),next)
    if(cursor===rows.length)next.remove()
    else next.textContent='Показать ещё '+Math.min(rows.length-cursor,12)
   }
   more.ontoggle=()=>{if(more.open&&cursor===3)appendBatch()}
   next.onclick=appendBatch;next.textContent='Показать правила'
   more.append(next);box.append(more)
  }
  if(q.length){
   const b=document.createElement('button');b.className='btn primary big';b.id='trainClinic'
   b.textContent='Моя тренировка · '+q.length
   b.onclick=()=>startSession({kind:'clinic',q})
   box.append(b)
  }
  if(home||!stats&&rows.length>3){
   const b=document.createElement('button');b.className='linkbtn';b.textContent='Весь разбор · '+rows.length;b.onclick=()=>go('stats');box.append(b)
  }
 }
 if(!home)box.insertAdjacentHTML('beforeend','<details class="small muted"><summary>Как это считается?</summary>Учитываем первую попытку за день для каждого задания. Две ошибки в разных заданиях при доле от 25% за последние 8 попыток — сигнал для повторения. Подсказки учитываем отдельно. Распознанные опечатки, упражнения на произношение, диктанты и задания на несколько ошибок не влияют. Чтобы убрать правило из списка, ответь верно в двух разных заданиях после ошибки, хотя бы раз — в другой день без вариантов. Старые ошибки служат только поводом для проверки.</details>')
 if(home)$('.courseTools').after(box);else $('#view').prepend(box)
}
function clinicTransfer(s){
 if(s.kind!=='clinic'||!s.q.length)return
 const sample=s.q.map(id=>ITEMS.get(id)).find(it=>s.again[it.id])||ITEMS.get(s.q[0])
 const u=UNIT(sample.u),box=document.createElement('section')
 box.className='panel clinic'
 box.innerHTML='<div class="clinicTag">Примени в своей речи</div><b>'+esc(u.en)+'</b><div>'+esc(u.rules[sample.rule][S.lang]||u.rules[sample.rule].ru)+'</div><div>Придумай свой пример. Измени одно условие и объясни, что изменилось в смысле. Затем проверь форму глагола, порядок слов и пунктуацию.</div><button class="btn" id="clinicWrite">Написать свой ответ</button>'
 $('#doneBtn').before(box)
 $('#clinicWrite').onclick=()=>{unitPane='write';go('unit',u.id)}
}
