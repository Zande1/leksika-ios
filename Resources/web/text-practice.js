// Exercises use the learner's own sentences. The reference is the text, not an
// automated judgement of whether another sentence would be grammatical.
const TextPractice=(()=>{
 // Only the mounted clip can receive lifecycle events. Never resume on focus.
 function suspendClip(){
  if(!NATIVE)document.getElementById('lx-playClip')?.dispatchEvent(new Event('cliphide'))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendClip()})
 window.addEventListener('pagehide',suspendClip)
 // Audio-only situations. Keep transcripts out of the reading library.
 const storyChecks={
  demo0:{id:'tool',kind:'Главный смысл',question:'Как в итоге решили проблему?',
   options:['Вместе заменили сломанный инструмент','Вместе заменили неисправный станок','Оставили инструмент до прихода мастера'],
   why:'В We replace it together слово it относится к инструменту. Станок только остановили.'},
  demo1:{id:'rain',kind:'Деталь',question:'Что произошло через десять минут?',
   options:['Снова выглянуло солнце','Друзья зашли в магазин','По дороге начался дождь'],
   why:'Ten minutes later относится к появлению солнца. Дождь и остановка в магазине были раньше.'},
  demo2:{id:'route',kind:'Намерение',question:'Чего хотел молодой человек в начале разговора?',
   options:['Получить подсказку, как пройти','Помочь собеседнику найти дорогу','Объяснить маршрут по-английски'],
   why:'Asks me for directions — он спрашивает дорогу. Объяснить путь пытается рассказчик.'}
 }
 const messages=[
  {check:{id:'key',kind:'Главный смысл',question:'Какой план подходит Сэму после звонка?',
   options:['Зайти в отель и представиться сотруднику','Зайти в кафе и представиться сотруднику','Дождаться, пока ключ привезут из отеля'],
   why:'Ключ уже в отеле. В кафе его не оставили, потому что оно было закрыто.'},
   line:'Где теперь забрать ключ и что для этого нужно назвать?',
   answer:'На стойке регистрации отеля. Нужно назвать своё имя.',
   why:'В кафе ключа нет. В конце сообщения объясняют, как получить его в отеле.',
   lines:[
    ['Hi, Sam. I left your key at the hotel reception.','Привет, Сэм! Твой ключ на стойке регистрации отеля.'],
    ['The café was closed when I got there.','Когда я пришла, кафе было закрыто.'],
    ['Just tell the receptionist your name.','Просто назови сотруднику на стойке своё имя.']
   ]},
  {check:{id:'time',kind:'Деталь',question:'На сколько сдвинули встречу и куда теперь идти?',
   options:['На полчаса позже, к библиотеке','На полчаса позже, к остановке','На полчаса раньше, к библиотеке'],
   why:'С шести до половины седьмого — на 30 минут позже. Автобус объясняет задержку, место встречи не изменилось.'},
   line:'Во сколько теперь встречаются и что осталось без изменений?',
   answer:'В половине седьмого вечера у библиотеки. Место осталось прежним.',
   why:'Half past six — это 18:30. Слово still показывает, что место встречи не меняли.',
   lines:[
    ["I can’t meet you at six this evening.","Сегодня вечером я не смогу встретиться с тобой в шесть."],
    ['My bus is running late.','Мой автобус опаздывает.'],
    ['Let’s meet at half past six instead.','Давай лучше встретимся в половине седьмого.'],
    ['We can still meet outside the library.','Место то же — перед библиотекой.']
   ]},
  {check:{id:'juice',kind:'Намерение',question:'Какого действия магазин ждёт от покупателя?',
   options:['Позвонить, только если замена не подходит','Позвонить, чтобы подтвердить согласие','Позвонить при любом решении о замене'],
   why:'Only if означает, что звонок нужен только при отказе. Согласие подтверждать не просят.'},
   line:'Что заменили в заказе и в каком случае нужно перезвонить?',
   answer:'Вместо яблочного сока положили апельсиновый. Позвонить нужно, если замена не подходит.',
   why:'Instead указывает на замену. Only if означает, что при согласии звонить не нужно.',
   lines:[
    ['Hello, this is Green Basket calling about your order.','Здравствуйте, это магазин Green Basket. Звоним по поводу вашего заказа.'],
    ['We’ve run out of apple juice.','У нас закончился яблочный сок.'],
    ['We’ve packed orange juice instead.','Вместо него мы положили апельсиновый сок.'],
    ['Please call us back only if you don’t want it.','Перезвоните нам, только если вы не хотите его брать.']
   ]},
  {check:{id:'shirt',kind:'Главный смысл',options:['Обменять рубашку на такую же на размер больше', 'Вернуть рубашку и получить деньги обратно', 'Обменять рубашку на такую же на размер меньше']},
   line:'Зачем покупатель вернулся в магазин и что он хочет получить?',
   answer:'Обменять слишком маленькую рубашку на такую же на размер больше.',
   why:'Вопрос о возврате денег — предложение продавца. No, thanks отклоняет его, а the same shirt и one size bigger уточняют просьбу.',
   lines:[
    ['I bought this shirt yesterday, but it’s too small.','Я купил эту рубашку вчера, но она мне мала.'],
    ['Would you like your money back?','Хотите вернуть деньги?'],
    ['No, thanks. Do you have the same shirt in a bigger size?','Нет, спасибо. У вас есть такая же рубашка побольше?'],
    ['Let me check. What size do you need?','Сейчас посмотрю. Какой размер вам нужен?'],
    ['Just one size bigger, please.','Всего на один размер больше, пожалуйста.']
   ]},
  {check:{id:'bus',kind:'Деталь',options:['Сесть на автобус № 15 у почты', 'Сесть на автобус № 15 на этой остановке', 'Сесть у почты на автобус до вокзала']},
   line:'Как пассажиру добраться до больницы? Назови номер и место посадки.',
   answer:'Сесть на автобус номер 15 у почты.',
   why:'This one goes to the station относится к автобусу, у которого стоит пассажир. Нужный автобус назван после you need. Последняя реплика уточняет остановку.',
   lines:[
    ['Excuse me, does this bus go to the hospital?','Скажите, пожалуйста, этот автобус идёт до больницы?'],
    ['No, this one goes to the station. You need the number fifteen.','Нет, этот идёт до вокзала. Вам нужен номер пятнадцать.'],
    ['Can I catch it here?','А здесь на него можно сесть?'],
    ['No, it stops outside the post office.','Нет, он останавливается у почты.']
   ]},
  {check:{id:'party',kind:'Намерение',options:['Добиться, чтобы музыку сразу сделали тише', 'Попросить закончить вечеринку прямо сейчас', 'Договориться, чтобы музыку убавили через час']},
   line:'Почему сосед спрашивает про вечеринку и что ему обещают?',
   answer:'Он хочет, чтобы стало тише, потому что ребёнок спит. Ему обещают убавить музыку.',
   why:'Сосед не просит закончить вечеринку. A bit quieter передаёт просьбу, а turn the music down — согласие сделать музыку тише.',
   lines:[
    ['Hi, is the party going to finish soon?','Привет, вечеринка скоро закончится?'],
    ['In about an hour. Is the music too loud?','Примерно через час. Музыка слишком громкая?'],
    ['Yes, my baby’s asleep. Could you make it a bit quieter?','Да, у меня малыш спит. Можно сделать чуть потише?'],
    ['Of course. I’ll turn the music down now.','Конечно. Сейчас убавлю музыку.']
   ]},
  {level:'A2–B1',check:{id:'tour',kind:'Главный смысл',options:[
    'Перенести экскурсию на время после инструктажа, когда выдадут обувь',
    'Провести экскурсию до инструктажа, пока группа ждёт выдачи обуви',
    'Отложить и экскурсию, и инструктаж до выдачи защитной обуви']},
   line:'Как изменится порядок занятий для новых сотрудников и почему?',
   answer:'Сначала пройдёт инструктаж, затем сотрудники получат обувь и смогут пойти на экскурсию по цеху.',
   why:'Обувь нужна только в цехе. Ждать её для инструктажа не нужно. Слова before lunch сохраняют срок экскурсии, но не её место в программе.',
   lines:[
    ['Hi Jo, we were going to start with a tour of the factory floor at nine.','Привет, Джо. В девять мы собирались начать с экскурсии по цеху.'],
    ['Everyone needs safety shoes to go in there.','Чтобы туда войти, всем нужна защитная обувь.'],
    ['The new starters won’t get theirs until ten.','Новым сотрудникам выдадут обувь только в десять.'],
    ['Could you give them the safety talk in the office at nine instead?','Можешь вместо этого в девять провести для них инструктаж в офисе?'],
    ['We’ll still have time to show them around before lunch.','До обеда мы ещё успеем провести для них экскурсию.']
   ]},
  {level:'A2–B1',check:{id:'crossing',kind:'Намерение',options:[
    'Дойти до рынка пешком и успеть на паром до собеседования',
    'Доехать до рынка на автобусе и там пересесть на паром',
    'Перейти мост пешком и сесть на автобус на другом берегу']},
   line:'Как говорящий собирается добраться на другой берег вовремя?',
   answer:'Он пойдёт до рынка пешком, чтобы успеть на паром в девять.',
   why:'До отправления осталось 15 минут. Пешком до рынка всего 10 минут, а автобус придёт через 20. Мост закрыт, и следующий паром отправится уже после начала собеседования.',
   lines:[
    ['The bridge is closed today, so I’ll have to take the ferry from the market.','Сегодня мост закрыт, так что придётся плыть на пароме от рынка.'],
    ['It’s a quarter to nine now, and the ferry leaves at nine.','Сейчас без четверти девять, а паром отправляется в девять.'],
    ['The next one leaves at ten, when my interview starts on the other side.','Следующий отправляется в десять, когда на другом берегу уже начинается моё собеседование.'],
    ['The bus to the market won’t be here for another twenty minutes.','Автобус до рынка придёт только через двадцать минут.'],
    ['It’s only a ten-minute walk from here.','Отсюда всего десять минут пешком.'],
    ['I’d better get going.','Пора выходить.']
   ]},
  {level:'A1',check:{id:'locker',kind:'Деталь',options:[
    'Шкафчик 14 у окна','Шкафчик 40 у окна','Шкафчик 14 у двери']},
   line:'Какой шкафчик нужен посетителю бассейна? Назови номер и место.',
   answer:'Шкафчик 14 у окна.',
   why:'У двери находится номер 40. Сотрудник поправляет посетителя и называет номер 14 (fourteen), а затем объясняет, где его найти.',
   lines:[
    ['Is my locker number forty, by the door?','Мой шкафчик — номер сорок, у двери?'],
    ['No, yours is number fourteen.','Нет, ваш — номер четырнадцать.'],
    ['Where is it?','Где он?'],
    ['It’s by the window.','У окна.']
   ]},
  {level:'A2',check:{id:'bike',kind:'Деталь',options:[
    'В пятницу в 16:30','В четверг в 16:30','В пятницу в 16:00']},
   line:'На какой день и время договорились забрать велосипед?',
   answer:'В пятницу в 16:30.',
   why:'В четверг привезут только колесо. В пятницу к четырём велосипед будет готов, но клиент придёт на полчаса позже. Мастер соглашается.',
   lines:[
    ['Can I pick up my bike on Thursday?','Можно забрать велосипед в четверг?'],
    ['That’s when the new wheel arrives.','В этот день как раз привезут новое колесо.'],
    ['Your bike will be ready by four on Friday afternoon.','Велосипед будет готов к четырём часам дня в пятницу.'],
    ['I finish work at four, so could I come at half past four instead?','Я заканчиваю работу в четыре, так что можно прийти в половине пятого?'],
    ['Sure, see you then.','Конечно, до встречи.']
   ]},
  {level:'A1',check:{id:'lunch',kind:'Деталь',options:[
    'С сыром, без помидоров','С курицей, без помидоров','С сыром и помидорами']},
   line:'Какой сэндвич заказывает покупатель?',
   answer:'С сыром, без помидоров.',
   why:'Покупатель выбирает сыр, а затем просит не добавлять помидоры. Курица была вторым вариантом.',
   lines:[
    ['Would you like chicken or cheese in your sandwich?','Что вам положить в сэндвич — курицу или сыр?'],
    ['Cheese, please.','Сыр, пожалуйста.'],
    ['And some tomatoes?','А помидоры добавить?'],
    ['No tomatoes, thanks.','Без помидоров, спасибо.']
   ]},
  {level:'A1',check:{id:'swimBag',kind:'Деталь',options:[
    'Красную сумку на стуле','Синюю сумку на стуле','Красную сумку у двери']},
   line:'Какую сумку нужно взять на тренировку и где она лежит?',
   answer:'Красную сумку на стуле.',
   why:'Синяя сумка нужна для школы. Сумка для плавания красная, а в последней реплике уточняют, что она на стуле.',
   lines:[
    ['Do I need the blue bag for swimming?','Мне взять синюю сумку на плавание?'],
    ['No, that’s your school bag. Take the red one.','Нет, синяя — для школы. Возьми красную.'],
    ['Is it by the door?','Она у двери?'],
    ['No, it’s on the chair.','Нет, она на стуле.']
   ]},
  {level:'A1',check:{id:'dogWalk',kind:'Главный смысл',options:[
    'Сосед выгуляет собаку','Сосед покормит собаку','Сосед отвезёт собаку к врачу']},
   line:'О какой помощи договорились соседи?',
   answer:'Сосед выгуляет собаку.',
   why:'К врачу идёт владелец собаки. Собака не голодна, и сосед соглашается выйти с ней на прогулку.',
   lines:[
    ['I have to see the doctor. Can you take Max for a walk?','Мне нужно к врачу. Можешь выгулять Макса?'],
    ['Sure. Does he need food, too?','Конечно. Его ещё и покормить?'],
    ['No, he’s not hungry.','Нет, он не голоден.'],
    ['OK, come on, Max!','Хорошо, пойдём, Макс!']
   ]}
 ]
 const names={prep:'Предлоги в тексте',gap:'Слово в контексте',order:'Порядок слов',dictate:'Диктант',meaning:'Понимание текста'}
 const descriptions={
  prep:'Вспомни предлог в исходной фразе.',
  gap:'Восстанови пропущенное слово или фразу.',
  order:'Собери предложение из перемешанных слов.',
  dictate:'Прослушай фразу и запиши её по-английски.',
  meaning:'Выбери ответ из трёх вариантов.'
 }
 const audio=()=>NATIVE||!!(window.speechSynthesis&&window.SpeechSynthesisUtterance)
 const tokens=text=>String(text).normalize('NFKC').replace(/[‘’]/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)||[]
 const simplify=text=>tokens(text).map(norm).join(' ')
 const ignore=new Set('a an am are as at and be by for had has have he her him his i in is it its me my of on or our she some so than that the their them then there they this to us we were was will with you your would been more very from into what when where why which who whose how about while through after'.split(' '))
 function diff(typed,wanted){
  const a=tokens(typed).slice(0,80),b=tokens(wanted).slice(0,80)
  const dp=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i&&j?0:i+j))
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
   dp[i][j]=norm(a[i-1])===norm(b[j-1])?dp[i-1][j-1]:1+Math.min(dp[i-1][j-1],dp[i-1][j],dp[i][j-1])
  }
  let i=a.length,j=b.length
  const out=[]
  while(i||j){
   if(i&&j&&norm(a[i-1])===norm(b[j-1])){i--;j--;continue}
   if(i&&j&&dp[i][j]===dp[i-1][j-1]+1)out.push(['change',a[--i],b[--j]])
   else if(i&&dp[i][j]===dp[i-1][j]+1)out.push(['extra',a[--i],''])
   else out.push(['missing','',b[--j]])
  }
  return out.reverse()
 }
 function correction(value,right){
  const rows=diff(value,right)
  const label={change:'В тексте',extra:'Лишнее',missing:'Пропущено'}
  return rows.slice(0,5).map(([type,a,b])=>'<div class="pr-fix"><small>'+label[type]+'</small><span lang="en">'+
   (a?'<s>'+esc(a)+'</s> ':'')+(b?'<strong>'+esc(b)+'</strong>':'')+'</span></div>').join('')+
   (rows.length>5?'<small>И ещё отличий · '+(rows.length-5)+'</small>':'')
 }
 // Limit gaps to common, identifiable contexts. In particular, do not blank the
 // infinitive marker in "to read" as if it were a preposition.
 const relation=/\b(in|on|at|to|from|into|onto|through|across|along|under|above|behind|between|near|with|without|for|by|during|before|after|about)\s+(the|an?|this|that|these|those|my|your|our|their|his|her|its|them|him|me|us|you|home|school|work|bed|lunch|dinner|night|noon|midnight|sunset|sunrise|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|\d{1,4})\b/gi
 const notes={
  in:'In часто отмечает пространство внутри границ или период времени.',
  on:'On может указывать на поверхность, конкретный день или дату.',
  at:'At часто указывает на точку встречи или момент времени.',
  to:'Сравни движение к цели (to the door) и положение у неё (at the door).',
  from:'From часто показывает отправную точку или источник.',
  into:'Into обычно передаёт движение внутрь, in — положение внутри.',
  onto:'Onto обычно подчёркивает движение на поверхность.',
  through:'Through — сквозь что-либо, например through the tunnel.',
  across:'Across — с одной стороны на другую, например across the street.',
  along:'Along — вдоль, например along the river.',
  during:'During указывает, во время какого события что-то происходит.',
  for:'For может обозначать длительность, цель или получателя.',
  with:'With может обозначать спутника или инструмент.',
  by:'By может указывать на автора, способ, место рядом или крайний срок.'
 }
 function findPrepositions(line,t){
  const result=[]
  for(const [,word,object] of line.matchAll(relation)){
   const k=word.toLowerCase(),n=object.toLowerCase()
   if(k==='to'&&['home','work','lunch','dinner','sunset','sunrise'].includes(n))continue
   if(t.filter(w=>norm(w)===k).length!==1)continue
   if(!ReaderWords.blanked(line,word)?.includes('___'))continue
   result.push({word,line,k})
  }
  return result
 }
 const blank=k=>k==='gap'||k==='prep'
 function savedErrors(progress){
  return Array.isArray(progress?.practiceErrors)?progress.practiceErrors.filter(r=>r&&Object.hasOwn(names,r.kind)&&typeof r.line==='string'&&r.line.length<500).slice(-32):[]
 }
 const dueNow=r=>r.open||r.due<=today()
 const dueCount=progress=>savedErrors(progress).filter(dueNow).length
 const identity=q=>JSON.stringify([q.line,q.k||''])
 function track(id,kind,q,pass){
  const history=savedErrors(S.prog[id])
  const index=history.findIndex(r=>r.kind===kind&&r.line===q.line&&(r.k||'')===(q.k||''))
  if(pass&&index<0)return
  const old=index<0?null:history.splice(index,1)[0]
  const day=today(),ready=old?.last!==day&&old?.due<=day
  const step=!pass?0:ready?(old?.step||0)+1:old?.step||0
  if(step<2){
   const due=pass&&old&&!ready?old.due:today(new Date(dayStart(Date.now(),step?3:1)))
   history.push({line:q.line,k:q.k||'',kind,open:!pass,last:day,due,step})
  }
  setProg(id,{practiceErrors:history})
 }
 function reviewSets(progress,pools){
  const target=new Map(),sets={}
  for(const r of savedErrors(progress)){
   if(!dueNow(r)||r.kind==='dictate'&&!audio())continue
   if(!target.has(r.kind))target.set(r.kind,new Set())
   target.get(r.kind).add(identity(r))
  }
  for(const [kind,wanted] of target){
   const selected=[]
   for(const q of pools[kind]){
    if(wanted.delete(identity(q)))selected.push(q)
    if(!wanted.size||selected.length===6)break
   }
   if(selected.length)sets[kind]=selected
  }
  return sets
 }
 function candidates(lines,meaning=[]){
  const pool={gap:[],prep:[],order:[],dictate:[],meaning}
  const unique=new Set(),byFirst=new Map()
  for(const w of S.words.values())if(w.phrase&&w.k&&w.status!==-1){
   const first=w.k.split(' ')[0]
   if(!byFirst.has(first))byFirst.set(first,[])
   byFirst.get(first).push(w)
  }
  for(const line of lines){
   if(line.length>220||!/[a-z]/i.test(line)||/https?:|www\.|[а-яё]/i.test(line))continue
   const t=tokens(line),id=simplify(line)
   if(!t.length||t.length>24||unique.has(id))continue
   unique.add(id)
   // Keep word-order and sound prompts short, without ambiguous numerical readings.
   if(t.length>=3&&t.length<=12&&new Set(t.map(norm)).size>1)pool.order.push({line})
   if(t.length>=2&&t.length<=16&&!/[\d@&%+]/.test(line))pool.dictate.push({line})
   if(t.length<3)continue
   pool.prep.push(...findPrepositions(line,t))
   const seen=new Set()
   function offer(k,form,w,phrase){
    if(seen.has(k)||statusOf(k)===-1)return
    seen.add(k)
    const tr=w?.tr||ReaderWords.get(k).tr
    if(!w&&(!tr&&k.length<5||ignore.has(k)))return
    if(!phrase&&k.length<2)return
    const priority=(w&&w.status!==5?8:0)+(phrase?3:0)+(tr?2:0)+(w?.lapses?3:0)-(statusOf(k)===5?3:0)
    if(phrase){
     const masked=ReaderWords.blanked(line,form)
     if(!masked||!/[a-z]/i.test(masked.replaceAll('___','')))return
    }else if(t.every(item=>norm(item)===k))return
    pool.gap.push({line,word:form,k,priority})
   }
   for(const tok of ReaderWords.terms(line)){
    for(const phrase of byFirst.get(tok.key)||[])offer(phrase.k,phrase.w||phrase.k,phrase,true)
    offer(tok.key,tok.word,S.words.get(tok.key),false)
   }
  }
  return pool
 }
 function pick(kind,pool){
  const items=shuffle(pool.slice())
  if(kind==='prep'){
   const queue=[],lines=new Set()
   for(const q of items){
    if(lines.has(q.line))continue
    lines.add(q.line);queue.push({...q})
    if(queue.length>=6)break
   }
   return queue
  }
  if(kind!=='gap')return items.slice(0,6).map(q=>({...q}))
  const queue=[],seen=new Set(),sources=new Set()
  items.sort((a,b)=>b.priority-a.priority)
  for(const pass of [0,1]){
   for(const {word,line,k} of items){
    if(seen.has(k)||!pass&&sources.has(line))continue
    queue.push({word,line,k});seen.add(k);sources.add(line)
    if(queue.length>=6)return queue
   }
  }
  return queue
 }
 function prepare(kind,questions){
  return questions.map(q=>{
   const job={...q}
   if(kind==='order'){
    const target=tokens(job.line)
    job.bank=shuffle([...target])
    if(simplify(job.bank.join(' '))===simplify(job.line)){
     const j=job.bank.findIndex(x=>norm(x)!==norm(job.bank[0]))
     if(j>0)[job.bank[0],job.bank[j]]=[job.bank[j],job.bank[0]]
    }
   }
   if(kind==='meaning')job.options=shuffle([...job.options])
   return job
  })
 }
 function summary(progress){
  const s=progress?.practiceStats
  if(!s||!s.attempts)return ''
  return 'Самостоятельно · '+s.correct+' из '+s.attempts+(s.assisted?' · с помощью '+s.assisted:'')
 }
 function validDraft(d,prompts,slug){
  return Array.isArray(d?.marks)&&d.marks.every(x=>typeof x==='boolean')&&
      d.marks.length<prompts.length&&d.question===prompts[d.marks.length].line&&
      (d.qid===undefined||d.qid===slug+':'+d.marks.length)&&
      typeof d.shown==='boolean'&&typeof d.value==='string'&&d.value.length<=400
 }
 function readingDrafts(source,lessons){
  const rows=[],seen=new Set()
  const importing=source!==undefined
  const invalid=()=>{throw Error('Повреждён черновик «Своими словами».')}
  if(importing&&!Array.isArray(source))invalid()
  for(const row of importing?source:S.lessons.keys()){
   const id=importing?row?.id:row
   const lesson=importing?(typeof id==='string'&&Object.hasOwn(lessons,id)&&lessons[id]):S.lessons.get(id)
   const story=typeof lesson?.text==='string'&&StoryShelf.forText(lesson.text)
   if(!story){if(importing)invalid();continue}
   const key='lx-reading-recall:'+id+':'+story.slug
   const d=importing?row:LS.get(key)
   if(!validDraft(d,story.recall||story.questions,story.slug)){
    if(importing)invalid()
    continue
   }
   const qid=story.slug+':'+d.marks.length
   if(importing&&(d.qid!==qid||seen.has(key)))invalid()
   seen.add(key)
   const draft={qid,question:d.question,marks:d.marks,value:d.value,shown:d.shown}
   if(!importing)rows.push({id,...draft})
   else if(!S.lessons.has(id)||StoryShelf.forText(S.lessons.get(id).text)?.slug===story.slug)rows.push([key,draft])
  }
  return rows
 }
 function open(id,section,ui){
  const {show,el,btn,bind,close,home,mark}=ui
  const target=ui.shortcut?.listen
  const audioIndex=target?messages.findIndex(m=>m.check.id===target):-1
  const lesson=!target?S.lessons.get(id):audioIndex>=0?
   {text:messages[audioIndex].lines.map(pair=>pair[0]).join(' ')}:
   StoryShelf.books.find(b=>storyChecks[b.slug]?.id===target)
  if(!lesson?.text)throw Error('Добавь текст в библиотеку')
  const model=section?.model||ReaderText.index(lesson.text)
  const first=section?.first||0,end=section?.end??model.sentences.length
  const lines=model.sentences.slice(first,end)
  const hasStory=typeof StoryShelf!=='undefined'?StoryShelf.forText(lesson.text):null
  const questions=first===0&&end===model.sentences.length&&hasStory?hasStory.questions:[]
  const pools=candidates(lines,questions)
  const source=section?.title||'Весь текст'
  const fromReader=view==='read'
  const title=lesson.title||'Мой текст'
  let pending=S.prog[id]?.textPractice
  let confirm=false
  const valid=p=>p&&Object.hasOwn(names,p.kind)&&Array.isArray(p.queue)&&p.queue.length>0&&p.queue.length<=6&&
    Number.isInteger(p.i)&&p.i>=0&&p.i<p.queue.length&&p.queue.every(q=>q&&typeof q.line==='string'&&q.line.length<500&&
     (p.kind!=='order'||Array.isArray(q.bank)&&q.bank.length<=12)&&
     (!blank(p.kind)||typeof q.word==='string'&&typeof q.k==='string')&&
     (p.kind!=='meaning'||Array.isArray(q.options)&&q.options.includes(q.answer)))&&Array.isArray(p.results)
  if(!valid(pending)||!Array.isArray(pending.built)||!pending.results.every(r=>r&&typeof r.ok==='boolean')||pending.results.length<pending.i||pending.results.length>pending.i+1)pending=null
  if(pending?.kind==='order'){
   const q=pending.queue[pending.i]
   pending.built=[...new Set(pending.built.filter(n=>Number.isInteger(n)&&n>=0&&n<q.bank.length))]
  }
  function save(immediate=true){
   if(!S.lessons.has(id))return
   setProg(id,{textPractice:pending})
   if(immediate)persistNow()
  }
  const back=()=>fromReader?close():home()
  const label='<span class="pr-source">'+esc(title)+' · '+esc(source)+'</span>'
  function page(name,html,up=menu,activity=''){
   const active=document.activeElement
   if(active?.matches('input,textarea'))active.blur()
   show(name,html,activity)
   bind('back',up)
   if(fromReader){el('exit').textContent='К тексту';bind('exit',close)}
   else {el('exit').textContent='К практике';bind('exit',home)}
  }
  // Keep voluntary self-assessment outside scored practice and review schedules.
  const prompts=questions.length?(hasStory.recall||questions):[]
  const recallable=prompts.length>0
  const draftKey='lx-reading-recall:'+id+':'+hasStory?.slug
  let draft=null,warned=false,snapshot=null
  if(recallable)try{
   snapshot=localStorage.getItem(draftKey)
   const d=JSON.parse(snapshot??sessionStorage.getItem(draftKey))
   if(validDraft(d,prompts,hasStory.slug))draft=d
  }catch{}
  function keepDraft(){
   try{
    // Another tab advanced, finished or discarded this attempt.
    if(localStorage.getItem(draftKey)!==snapshot){
     if(!warned)toast('Черновик изменён в другой вкладке. Открой практику заново.')
     warned=true
     return
    }
    if(draft){
     if(!LS.set(draftKey,draft))throw Error()
    }else localStorage.removeItem(draftKey)
    snapshot=draft?JSON.stringify(draft):null
    sessionStorage.removeItem(draftKey)
   }catch{
    if(!warned)toast(draft?'Не удалось сохранить черновик':'Не удалось удалить черновик')
    warned=true
   }
  }
  // Some stories reuse the exact quiz question for voluntary recall.
  const shownKey=i=>'lx-reading-shown:'+hasStory.slug+':'+i
  function recall(){
   if(pending||!recallable)return
   draft??={marks:[],value:'',shown:false}
   const i=draft.marks.length,q=prompts[i]
   draft.qid=hasStory.slug+':'+i
   draft.question=q.line
   keepDraft()
   const heading='<div class="pr-position">Без баллов · '+(i+1)+' из '+prompts.length+'</div>'+
    '<h2 class="pr-question">'+esc(q.line)+'</h2>'
   if(!draft.shown){
    page('Своими словами',heading+
     '<label class="pr-field" for="lx-draft">Ответь коротко. Можно по-русски.'+
     '<textarea id="lx-draft" rows="2" maxlength="400" placeholder="Твой ответ">'+esc(draft.value)+'</textarea></label>'+
     '<div class="pr-actions">'+btn('compare','Сверить с текстом',true)+btn('unknown','Не помню')+'</div>')
    const input=el('draft')
    el('compare').disabled=!draft.value.trim()
    input.oninput=()=>{
     draft.value=input.value;el('compare').disabled=!draft.value.trim();keepDraft()
    }
    bind('compare',()=>{draft.shown=true;recall()})
    bind('unknown',()=>{draft.shown=true;recall()})
    return
   }
   if(prompts===questions)LS.set(shownKey(i),q.line)
   page('Своими словами',heading+
    (draft.value.trim()?'<p class="pr-yours">Твой ответ · '+esc(draft.value)+'</p>':'')+
    '<section class="pr-result"><strong>Образец · '+esc(q.answer)+'</strong>'+meaningEvidence(q)+'</section>'+
    (draft.value.trim()?'<p>Сравни смысл. Другие формулировки тоже подходят.</p>':'')+
    '<div class="pr-actions">'+(draft.value.trim()?btn('match','Смысл совпал',true):'')+
    btn('missed',draft.value.trim()?'Не совпал':'Дальше')+'</div>')
   function next(match){
    draft.marks.push(match)
    if(draft.marks.length<prompts.length){
     draft.value='';draft.shown=false;recall();return
    }
    const missed=prompts.filter((_,n)=>!draft.marks[n])
    draft=null;keepDraft()
    page('Самопроверка завершена','<p>Баллы и очередь повторений не изменились.</p>'+
     (missed.length?'<h2>Можно ещё раз разобрать</h2>'+missed.map(meaningReview).join(''):'')+
     btn('toMenu','К упражнениям'))
    bind('toMenu',menu)
   }
   bind('match',()=>next(true))
   bind('missed',()=>next(false))
  }
  // No graded session, draft, review event or vocabulary update.
  const clip=questions.length&&({
   demo0:[5,9,'Что сделал работник, услышав странный звук? Назови два первых действия.',
    'Остановил станок и позвал руководителя.','После звука работник сначала остановил станок и вызвал помощь. Сломанный инструмент они нашли уже вдвоём.'],
   demo1:[4,7,'Почему друзья остановились по дороге домой и где они ждали?',
    'Начался дождь, и они переждали его в небольшом магазине.','On the way home указывает, когда пошёл дождь. Inside a small shop называет место, где друзья ждали.'],
   demo2:[3,7,'В чём прохожему нужна была помощь и как рассказчик чувствовал себя после разговора?',
    'Молодой человек спросил дорогу. После разговора рассказчик почувствовал себя увереннее.','Ask for directions значит спросить дорогу. More confident описывает перемену в самоощущении рассказчика.']
  })[hasStory.slug]
  const firstLabels={right:'верно',wrong:'ошибка',skip:'пропуск',text:'открыт текст'}
  function listenClip(index=-1){
   const message=messages[index],check=message?message.check:storyChecks[hasStory.slug]
   const key=check&&'lx-listen-first-'+check.id
   const first=()=>key&&LS.get(key,null)
   const previous=first()
   const caption=previous?'Первый проход · '+firstLabels[previous.result]+(previous.replay?' после повтора':''):'Выбор по желанию · учитывается только первый ответ'
   const {line,answer,why,lines}=message||{
    line:clip[2],answer:clip[3],why:clip[4],lines:hasStory.lines.slice(clip[0],clip[1])
   }
   const quotes=lines.map(pair=>pair[0])
   const position=message?(message.level||'A2')+(target?'':' · '+(index+1)+' из '+messages.length)+' · ':''
   page('На слух', '<p class="pr-position">'+position+(check?check.kind+' · '+caption:'Самопроверка · без баллов')+'</p><h2 class="pr-question">'+esc(line)+'</h2>'+
    '<p role="status" id="lx-hearState">Сначала послушай без текста. Затем выбери ответ или проверь себя сам.</p>'+btn('playClip','Слушать',true)+
    (check?'<details id="lx-choices" hidden><summary>Выбрать ответ</summary></details>':'')+
    '<label class="pr-field" for="lx-hearDraft">Ответь своими словами. Можно по-русски.'+
    '<textarea id="lx-hearDraft" maxlength="400" rows="2"></textarea></label>'+
    '<div class="pr-actions">'+btn('revealClip','Сверить с текстом',true)+btn('skipClip','Не помню')+'</div>'+
    (index===0?btn('longClips','К двум ситуациям A2–B1'):''))
   const questionHeading=el('playClip').closest('main').querySelector('h2')
   questionHeading.tabIndex=-1
   questionHeading.focus({preventScroll:true})
   document.getElementById('lxNotice').textContent=''
   bind('longClips',()=>listenClip(messages.findIndex(m=>m.level)))
   const play=el('playClip'),state=el('hearState'),input=el('hearDraft')
   const readInstead=document.createElement('button')
   readInstead.id='lx-readInstead'
   readInstead.className='btn'
   readInstead.textContent=fromReader?'Вернуться к чтению':'Перейти к чтению'
   readInstead.hidden=true
   readInstead.onclick=()=>{close();if(!fromReader)jump('library')}
   play.after(readInstead)
   let i=0,playing=false,heard=false,wait,replay=false
   const choices=el('choices')
   if(check){
    if(check.question){
     const question=document.createElement('p')
     question.textContent=check.question
     choices.append(question)
    }
    for(const option of shuffle([...check.options])){
     const b=document.createElement('button')
     b.className='pr-mode';b.textContent=option
     b.onclick=()=>reveal(option===check.options[0]?'right':'wrong',option)
     choices.append(b)
    }
   }
   function controls(){
    el('revealClip').disabled=playing||!heard||!input.value.trim()
    el('skipClip').disabled=playing||!heard
    if(choices)choices.hidden=playing||!heard
   }
   input.oninput=controls
   controls()
   // Count only the spoken part of a web clip, never the request or the answer menu.
   const panel=play.closest('#lx-studio')
   function listening(active){
    if(!panel.isConnected||panel.dataset.activity===(active?'listen':''))return
    panel.dataset.activity=active?'listen':''
    StudyPlan.sync()
    if(active)StudyPlan.clipStarted()
   }
   function stopClip(){
    listening(false)
    clearTimeout(wait)
    playing=false
    spkTok++
    if(NATIVE)NB.post('stop')
    else window.speechSynthesis?.cancel()
    controls()
   }
   play.addEventListener('cliphide',()=>{
    if(!playing)return
    stopClip()
    state.textContent='Воспроизведение остановлено в фоне. Продолжи с начала текущей фразы.'
    play.textContent='Продолжить'
   })
   function fail(message){
    if(!play.isConnected||!playing)return
    stopClip()
    state.textContent=message||'Не удалось озвучить фрагмент. Проверь голос или повтори попытку. Баллы не начисляются.'
    play.textContent='Попробовать снова'
    readInstead.hidden=false
   }
   function playLine(){
    if(!play.isConnected||!playing)return
    if(!audio()||NATIVE&&!['Apple','Kokoro'].includes(Studio.settings().tts))
     return fail(NATIVE?'Для этой практики выбери Apple или Kokoro в настройках голоса.':'Озвучка на этом устройстве недоступна.')
    // An empty list can mean that the browser is still loading voices.
    if(!NATIVE){
     let available
     try{available=window.speechSynthesis.getVoices?.()}catch{return fail()}
     if(available?.length&&!available.some(v=>/^en(?:[-_]|$)/i.test(v.lang)))
      return fail('Нет английского голоса. Добавь его в настройках устройства или выбери чтение.')
    }
    readInstead.hidden=true
    state.textContent='Фраза '+(i+1)+' из '+quotes.length
    try{
     speak(quotes[i],()=>{
      if(!play.isConnected||!playing)return
      listening(false)
      if(heard)replay=true
      if(++i<quotes.length){
       const gap=phraseGap()*1000
       if(gap)wait=setTimeout(playLine,gap)
       else playLine()
       return
      }
      heard=true;playing=false;i=0
      play.textContent='Послушать ещё раз'
      state.textContent='Выбери ответ для плана или сверь свой текст без оценки.'
      controls()
     },rate,NATIVE?null:()=>{
      if(heard)replay=true
      if(playing)listening(true)
     },fail)
    }catch{fail()}
   }
   play.onclick=()=>{
    if(playing){
     stopClip()
     state.textContent='Пауза. Продолжим с начала текущей фразы.'
     play.textContent='Продолжить'
    }else{
     playing=true;play.textContent='Пауза';controls();playLine()
    }
   }
   function reveal(result,option){
    if(!heard||playing)return
    const repeat=!!first()
    const saved=!check||repeat||LS.set(key,firstListeningChoice(check,result,replay))
    const note=!saved?'Не удалось сохранить результат.':repeat?'Тренировка · первый результат не меняется.':
     check?'Первый проход · '+firstLabels[result]+(replay?' после повтора':''):''
    const next=target?nextListening():null
    const suggest=target&&result==='wrong'&&!repeat&&!replay&&saved
    const feedback=option?'<p class="pr-yours">'+(result==='right'?'Верно':'Неверно')+' · '+esc(option)+'</p>':''

    page('Сверка на слух','<h2 class="pr-question">'+esc(line)+'</h2>'+
     (option&&check.question?'<p>'+esc(check.question)+'</p>':'')+
     feedback+(option&&check.why?'<p><b>'+esc(check.options[0])+'</b> · '+esc(check.why)+'</p>':'')+(note?'<p>'+note+'</p>':'')+
     (suggest?btn('toMenu','К плану · что попробовать дальше',true):'')+
     (input.value.trim()?'<p class="pr-yours">Твой ответ · '+esc(input.value)+'</p>':'')+
     '<section class="pr-result"><strong>Образец · '+esc(answer)+'</strong>'+meaningEvidence({quotes,why},lines)+'</section>'+
     '<p>Сравни смысл, а не точные слова. Свободный ответ не оценивается.</p>'+
     (target?(next?btn('nextClip',(next.stepUp?'Попробовать другой уровень':'Следующий фрагмент')+' · '+next.level,true):'') : message&&messages[index+1]?btn('nextClip','Следующий фрагмент',true):'')+btn('againClip','Послушать заново')+(suggest?'':btn('toMenu',target?'К плану':'К упражнениям')))
    el('heading').focus({preventScroll:true})
    document.getElementById('lxNotice').textContent=(option?(result==='right'?'Верно. ':'Неверно. '):'')+note
    bind('nextClip',()=>next?open(null,null,{...ui,shortcut:{listen:next.id}}):listenClip(index+1))
    bind('againClip',()=>listenClip(index))
    bind('toMenu',()=>{
     menu()
     if(!suggest)return
     const actions=el('plan').querySelector('[data-listen="'+check.id+'"]')?.parentElement
     actions?.querySelector('button')?.focus()
     actions?.scrollIntoView?.({block:'center'})
    })
   }
   bind('revealClip',()=>reveal('text'));bind('skipClip',()=>reveal('skip'))
  }
  function menu(){
   if(target){
    home()
    const origin=el('plan').querySelector('[data-listen="'+target+'"]')||el('quickHear')
    origin?.focus()
    return
   }
   confirm=false
   const repeats=reviewSets(S.prog[id],pools)
   const modes=['meaning','gap','prep','order','dictate'].filter(k=>pools[k].length)
   const optional=recallable?'<button class="pr-mode" id="lx-recall" '+(pending?'disabled':'')+'><span><b>'+
    (draft?'Продолжить · ':'')+'Своими словами</b><small>Без вариантов и баллов. Сверь ответ с текстом сам.</small></span><strong>'+
    (draft?(draft.marks.length+1)+' / ':'')+prompts.length+'</strong></button>':''
   const items=modes.map(k=>{
    const disabled=k==='dictate'&&!audio()
    const n=blank(k)?Math.min(6,new Set(pools[k].map(q=>k==='prep'?q.line:q.k)).size):Math.min(6,pools[k].length)
    return '<button class="pr-mode" id="lx-mode-'+k+'" '+(disabled?'disabled':'')+'><span><b>'+names[k]+'</b><small>'+(disabled?'На устройстве недоступна озвучка.':descriptions[k])+'</small></span><strong>'+n+'</strong></button>'+(k==='meaning'?optional+
     (clip?'<button class="pr-mode" id="lx-listenClip"><span><b>Понять на слух</b><small>Фрагмент из истории · без текста</small></span></button>':'')+
     '<button class="pr-mode" id="lx-messages"><span><b>Понять на слух · A1–B1</b><small>3 сообщения, 8 диалогов и 2 ситуации · выбор ответа по желанию</small></span></button>':'')
   }).join('')
   const stats=summary(S.prog[id])
   page('По тексту',label+
    (pending?'<div class="pr-resume"><b>'+names[pending.kind]+'</b><small>'+esc(pending.source)+' · '+(pending.i+1)+' из '+pending.queue.length+'</small>'+btn('continue','Продолжить',true)+btn('restart','Завершить досрочно')+'</div>':'')+
    (!pending&&Object.keys(repeats).length?'<div class="pr-resume"><b>Повторить сложные места</b><small>Без повторного зачёта в общей статистике</small>'+Object.entries(repeats).map(([k,q])=>btn('fix-'+k,names[k]+' · '+q.length)).join('')+'</div>':'')+
    '<h2>Как потренируемся?</h2><div class="pr-modes">'+(items||'<p>Выбери отрывок с английскими предложениями от трёх слов.</p>')+'</div>'+
    (draft?btn('discardRecall','Сбросить черновик «Своими словами»'):'')+
    '<p class="pr-help" id="lx-warning" role="status">'+(pending?'Сначала закончи начатую тренировку.':'В заданиях с автопроверкой регистр и знаки препинания не влияют на результат.')+'</p>'+
    (stats?'<p class="pr-history">За всё время по этому тексту<br><b>'+esc(stats)+'</b></p>':''),back)
   bind('messages',()=>listenClip(0))
   bind('listenClip',()=>listenClip())
   bind('recall',recall)
   bind('discardRecall',()=>{
    if(!window.confirm('Удалить черновик самопроверки только для этой истории?'))return
    draft=null;keepDraft();menu()
   })
   bind('continue',()=>step(false))
   bind('restart',()=>{
    if(!confirm){confirm=true;el('restart').textContent='Закончить сейчас';el('warning').textContent='Выполненные задания останутся в статистике. Можно продолжить с этого же места.';return}
    pending=null;save();menu()
   })
   for(const [kind,list] of Object.entries(repeats))bind('fix-'+kind,()=>start(kind,shuffle(list),true,source))
   for(const kind of modes){
    const b=el('mode-'+kind)
    if(pending){b.disabled=true;continue}
    if(!b.disabled)bind('mode-'+kind,()=>start(kind,pick(kind,pools[kind])))
   }
  }
  function start(kind,list,retry=false,scope=source){
   pending={kind,queue:prepare(kind,list),i:0,source:scope,retry,results:[],value:'',built:[],hint:false}
   save();step(false)
  }
  function response(p,q){
   if(p.kind==='order')return p.built.map(n=>q.bank[n]).join(' ')
   return p.value||''
  }
  function right(p,q){return blank(p.kind)?q.word:p.kind==='meaning'?q.answer:q.line}
  function grade(skip=false){
   const p=pending
   if(!p||p.results.length>p.i)return
   const q=p.queue[p.i],answer=skip?'':response(p,q)
   if(!skip&&!answer.trim()){el('warn').textContent='Сначала введи ответ или нажми «Не помню».';return}
   if(!skip&&p.kind!=='meaning'&&!simplify(answer)){el('warn').textContent='Введи слова по-английски.';return}
   if(!skip&&p.kind==='order'&&p.built.length!==q.bank.length){el('warn').textContent='Добавь оставшиеся слова или открой ответ.';return}
   const ok=!skip&&(p.kind==='meaning'?answer===q.answer:!!simplify(answer)&&simplify(answer)===simplify(right(p,q)))
   const index=p.kind==='meaning'&&!p.retry?questions.findIndex(x=>x.line===q.line&&x.answer===q.answer):-1
   const shown=index>=0&&LS.get(shownKey(index),null)===q.line
   if(shown)p.hint=true
   p.results.push({ok,answer,hint:!!p.hint,skip})
   // A legacy total cannot tell which questions were already seen.
   const prior=S.prog[id],patch={}
   if(questions.length&&!prior?.meaningFirst&&!prior?.practiceStats?.attempts&&!savedErrors(prior).some(e=>e.kind==='meaning')){
    // Record which errors predate this text, even for backups without timestamps.
    const {groups}=readingEvidence()
    const after={}
    for(const [kind,errors] of Object.entries(groups)){
     if(errors.size>=2&&readingKinds[hasStory.slug]?.includes(kind))after[kind]=[...errors.keys()]
    }
    patch.meaningFirst={slug:hasStory.slug,answers:{},after}
   }
   const first=prior?.meaningFirst||patch.meaningFirst
   if(p.kind==='meaning'&&first?.slug===hasStory?.slug&&first?.answers&&
      typeof first.answers==='object'&&!Array.isArray(first.answers)&&!Object.hasOwn(first.answers,q.line)&&questions.some(x=>x.line===q.line&&x.answer===q.answer)){
    // A partial backup can lose the first choice but still contain evidence of an earlier attempt.
    const seen=savedErrors(prior).some(e=>e.kind==='meaning'&&e.line===q.line)
    const result=p.retry||skip||p.hint||seen?'excluded':ok?'right':'wrong'
    patch.meaningFirst={...first,slug:first.slug,answers:{...first.answers,[q.line]:result}}
   }
   if(!shown)track(id,p.kind,q,ok&&!p.hint)
   if(!p.retry){
    if(!shown)StudyInsights.observe('text',ok&&!p.hint)
    const old=S.prog[id]?.practiceStats||{}
    const stats={attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(ok&&!p.hint),assisted:(old.assisted||0)+Number(ok&&p.hint)}
    patch.practiceStats=stats
    if(!p.hint&&!skip&&p.kind==='gap'&&S.words.has(q.k))saveWord(mark(S.words.get(q.k),'write',ok))
   }
   if(patch.practiceStats||patch.meaningFirst)setProg(id,patch)
   save();step(true)
   if(shown)try{localStorage.removeItem(shownKey(index))}catch{}
  }
  function progress(p){
   return '<div class="pr-position">'+esc(p.source)+' · '+(p.i+1)+' из '+p.queue.length+'</div><div class="pr-progress" aria-hidden="true">'+p.queue.map((_,i)=>{
    const result=p.results[i]
    return '<i class="'+(!result?(p.i===i?'active':''):result.ok?(result.hint?'hint':'hit'):'miss')+'"></i>'
   }).join('')+'</div>'
  }
  function meaningEvidence(q,lines){
   return '<p>'+esc(q.why)+'</p>'+(q.quotes||[q.evidence]).map((line,i)=>{
    const tr=lines?.[i][1]||StoryShelf.translation(line)
    return '<p class="pr-line" lang="en">'+esc(line)+'</p>'+
     (tr?'<p class="pr-translation">'+esc(tr)+'</p>':'')
   }).join('')
  }
  function meaningReview(q){
   return '<details class="pr-review"><summary>'+esc(q.line)+'</summary>'+
    '<b>'+esc(q.answer)+'</b>'+meaningEvidence(q)+'</details>'
  }
  function report(p,q,result){
   const name=result.ok?(result.hint?'Верно с подсказкой':'Верно'):result.skip?'Посмотри ответ':'Сравни с текстом'
   const tr=q.k&&(S.words.get(q.k)?.tr||ReaderWords.get(q.k).tr)
   const original=p.kind==='meaning'?q.evidence:q.line
   const translation=typeof StoryShelf!=='undefined'&&StoryShelf.translation(original)
   return '<section class="pr-result '+(result.ok?'pr-correct':'')+'" role="status"><b>'+name+'</b>'+
     (p.kind==='meaning'?'<p class="pr-prompt">'+esc(q.line)+'</p>':'')+
     (!result.skip&&!result.ok?'<p class="pr-yours">Твой вариант · '+esc(result.answer)+'</p>':'')+
     (p.kind==='meaning'?'<h2>'+esc(q.answer)+'</h2><p>'+esc(q.why)+'</p>':
       !result.skip&&!result.ok?correction(result.answer,right(p,q)):'')+
     '<p class="pr-line" lang="en">'+(q.word?markCtx(original,q.word):esc(original))+'</p>'+
     (p.kind==='prep'?'<p>'+esc(notes[q.k]||'Запомни предлог вместе с соседними словами.')+'</p>':tr?'<p>'+esc(q.word)+' · '+esc(tr)+'</p>':'')+
     (translation?'<p class="pr-translation">'+esc(translation)+'</p>':'')+
     (audio()?btn('hearLine','Слушать фразу'):'')+'</section>'+
     '<div class="pr-actions">'+btn('forward',p.i+1<p.queue.length?'Дальше →':'Показать результат',true)+'</div>'
  }
  function finish(){
   const p=pending,missed=p.queue.filter((_,j)=>!p.results[j].ok||p.results[j].hint)
   const correct=p.results.filter(r=>r.ok&&!r.hint).length,assisted=p.results.filter(r=>r.ok&&r.hint).length
   pending=null;save()
   page('Результат','<section class="pr-total"><small>'+esc(names[p.kind])+(p.retry?' · повтор':'')+'</small>'+
    '<strong>'+correct+' из '+p.queue.length+'</strong><span>без подсказок</span>'+
    (assisted?'<p>С подсказкой · '+assisted+'</p>':'')+'</section>'+
    (missed.length?'<h2>Стоит повторить</h2>'+missed.map(q=>p.kind==='meaning'?meaningReview(q):'<p class="pr-line">'+esc(right(p,q))+'</p>').join('')+btn('retry','Повторить трудное',true):'<h2>Все задания выполнены самостоятельно</h2>')+
    '<div class="pr-actions">'+btn('toMenu','К упражнениям')+btn('toText','К тексту')+'</div>')
   bind('retry',()=>start(p.kind,shuffle(missed),true,p.source))
   bind('toMenu',menu)
   bind('toText',()=>{close();if(!fromReader)openLesson(id)})
  }
  function step(showResult){
   const p=pending
   if(!p)return menu()
   const q=p.queue[p.i],answer=p.results[p.i],k=p.kind
   if(showResult||answer){
    page(names[k],progress(p)+report(p,q,answer),menu,k==='dictate'?'listen':'exercises')
    bind('hearLine',()=>speak(k==='meaning'?q.evidence:q.line))
    bind('forward',()=>{
     if(p.i+1===p.queue.length)return finish()
     p.i++;p.value='';p.built=[];p.hint=false;save();step(false)
    })
    return
   }
   const order=k==='order',meaning=k==='meaning',dictate=k==='dictate'
   const tr=q.k&&(S.words.get(q.k)?.tr||ReaderWords.get(q.k).tr)
   const title=meaning?q.line:order?'Собери фразу из текста':dictate?'Что ты услышал?':ReaderWords.blanked(q.line,q.word)
   const lead=k==='prep'?'Восстанови предлог из оригинала. Другой вариант может изменить смысл.':meaning?'Выбери один ответ':order?'Нажимай на слова по порядку. Чтобы вернуть слово, нажми на него ещё раз.':dictate?'Прослушай и запиши фразу. Можно слушать несколько раз.':(tr?'Подсказка по смыслу · '+tr:'Вспомни точное слово из текста.')
   const task=meaning?'<div class="pr-options">'+q.options.map((opt,i)=>btn('opt'+i,opt)).join('')+'</div>':
     order?'<div id="lx-made" class="pr-tiles pr-made" aria-live="polite"></div><div id="lx-bank" class="pr-tiles"></div>':
     (dictate?'<div class="pr-actions">'+btn('listen','▶ Слушать')+btn('slow','Медленнее')+'</div>':'')+
     '<label class="pr-field">'+(dictate?'Твой ответ':'Пропущенное слово или фраза')+'<textarea id="lx-entry" lang="en" rows="'+(dictate?3:1)+'" maxlength="320" autocomplete="off" autocapitalize="none" spellcheck="false" autocorrect="off" enterkeyhint="done"></textarea></label>'
   page(names[k],progress(p)+'<h2 class="pr-question" '+(blank(k)?'lang="en"':'')+'>'+esc(title)+'</h2><p>'+esc(lead)+'</p>'+
    task+'<div role="status" id="lx-warn"></div><div id="lx-clue" role="status"></div><div class="pr-actions">'+
    (meaning?'':btn('checkText','Проверить',true)+btn('clueBtn','Подсказка'))+btn('skip','Не помню')+'</div>',menu,k==='dictate'?'listen':'exercises')
   if(meaning)q.options.forEach((s,i)=>bind('opt'+i,()=>{p.value=s;grade()}))
   if(order){
    function draw(){
     const made=el('made'),bank=el('bank')
     made.replaceChildren();bank.replaceChildren()
     function tile(box,i,remove){
      const b=document.createElement('button');b.lang='en';b.textContent=q.bank[i]
      b.setAttribute('aria-label',(remove?'Убрать ':'Добавить ')+q.bank[i])
      if(!remove)b.disabled=p.built.includes(i)
      b.onclick=()=>{
       if(remove)p.built=p.built.filter(n=>n!==i)
       else if(!p.built.includes(i))p.built.push(i)
       el('warn').textContent='';draw();save(false)
      }
      box.append(b)
     }
     if(!p.built.length)made.textContent='Твоя фраза'
     for(const i of p.built)tile(made,i,true)
     q.bank.forEach((_,i)=>tile(bank,i,false))
    }
    draw()
   }
   if(!order&&!meaning){
    const field=el('entry');field.value=p.value||''
    field.oninput=()=>{p.value=field.value;el('warn').textContent='';save(false)}
    field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();p.value=field.value;grade()}}
   }
   function hint(){
    p.hint=true
    const words=tokens(right(p,q))
    el('clue').textContent=order?'Начало · '+words.slice(0,words.length>5?2:1).join(' '):'Первые буквы · '+words.map(w=>w[0]+'·'.repeat(Math.min(12,w.length-1))).join(' ')
    el('clue').hidden=false;el('clue').className='pr-clue';el('clue').lang='ru'
    if(el('clueBtn'))el('clueBtn').hidden=true
    save(false)
   }
   bind('clueBtn',hint)
   if(p.hint&&!meaning)hint()
   bind('skip',()=>grade(true))
   bind('checkText',()=>{if(el('entry'))p.value=el('entry').value;grade()})
   if(dictate){
    bind('listen',()=>speak(q.line))
    bind('slow',()=>speak(q.line,null,Math.max(.5,rate*.72)))
    if(audio())speak(q.line)
    else el('warn').textContent='Озвучка недоступна. Можно вернуться к заданию позже.'
   }
  }
  if(target)return listenClip(audioIndex)
  if(ui.shortcut==='messages')return listenClip(0)
  if(ui.shortcut==='recall'&&recallable&&!pending)return recall()
  menu()
 }
 const storiesWithChecks=Object.values(storyChecks)
 const checks=[...messages.map(m=>m.check),...storiesWithChecks]
 // Original question order before shuffling: fact, connection, intent.
 const readingKinds={
  demo0:'fff',demo1:'fff',demo2:'cic','lx-platform':'cff','lx-coat':'ccc','lx-map':'fcf',
  'lx-recording':'cfcc','lx-bakery':'ficc','lx-shift':'fcc','lx-commute':'fci',
  'lx-parcel':'iii','lx-screening':'cii','lx-trays':'icf','lx-picnic':'icf','lx-draft':'icf'
 }
 // A review date is not the date of the first choice. Keep local choices on conflict.
 function mergeReadingFirst(id,text,incoming,sourceErrors){
  const source=S.lessons.get(id)?.text
  if(typeof source!=='string'||typeof text!=='string')return
  const book=StoryShelf.forText(source)
  if(!book||StoryShelf.forText(text)!==book||incoming?.slug!==book.slug)return
  const valid=x=>x&&typeof x==='object'&&!Array.isArray(x)
  if(!valid(incoming.answers))return
  const local=S.prog[id]?.meaningFirst
  const base=local?.slug===book.slug&&valid(local.answers)?local:null
  const answers={...base?.answers},after={...base?.after}
  const choice=x=>['right','wrong','excluded'].includes(x)
  let changed=false
  book.questions.forEach(({line},i)=>{
   const answer=incoming.answers[line]
   if(choice(answers[line])||!choice(answer))return
   answers[line]=answer
   changed=true
   // Only carry a recovery snapshot with a newly accepted success of that skill.
   const kind=readingKinds[book.slug][i],prior=incoming.after?.[kind]
   if(answer!=='right'||book.questions.some((q,j)=>readingKinds[book.slug][j]===kind&&base?.answers[q.line]==='right'))return
   delete after[kind]
   if(Array.isArray(prior)&&prior.length>=2&&prior.length<=StoryShelf.books.length&&
      new Set(prior).size===prior.length&&prior.every(k=>k!==book.slug&&sourceErrors[kind]?.has(k)))after[kind]=prior
  })
  if(changed)return {...base,slug:book.slug,answers,after}
  // A different practice mode can initialize a story before its first comprehension question.
  if(!S.prog[id]&&!Object.keys(incoming.answers).length)return {slug:book.slug,answers:{}}
 }
 // Reconstruct only the errors attested by the sending device, before local conflicts merge.
 function backupReadingErrors(data){
  return readingEvidence(Object.entries(data.lessons||{}),data.prog||{}).groups
 }
 function readingEvidence(lessons=S.lessons,progress=S.prog){
  const groups={f:new Map(),c:new Map(),i:new Map()},success={f:new Map(),c:new Map(),i:new Map()}
  for(const [id,lesson] of lessons){
   const first=progress[id]?.meaningFirst
   if(typeof lesson?.text!=='string'||!first?.answers||typeof first.answers!=='object'||Array.isArray(first.answers))continue
   const book=StoryShelf.forText(lesson?.text)
   if(!book||first.slug!==book.slug)continue
   book.questions.forEach((q,index)=>{
    const kind=readingKinds[book.slug]?.[index],answer=first.answers[q.line]
    if(!kind)return
    if(answer==='wrong')groups[kind].set(book.slug,book.title)
    const prior=first.after?.[kind]
    if(answer==='right'&&Array.isArray(prior))success[kind].set(book.slug,prior)
   })
  }
  return {groups,success}
 }
 function readingNote(){
  const {groups,success}=readingEvidence(),remaining={}
  // Two different clean texts after all known misses. A later miss reopens the advice.
  for(const [kind,errors] of Object.entries(groups)){
   if(errors.size<2)continue
   const confirmed=[...success[kind]].filter(([slug,prior])=>
    !errors.has(slug)&&prior.length===errors.size&&[...errors.keys()].every(key=>prior.includes(key)))
   remaining[kind]=2-confirmed.length
   if(confirmed.length>=2)errors.clear()
  }
  const tips={f:'Детали — найди в тексте точное время, место или действие и сверь с ответом.',
   c:'Связь событий — найди причину и объясни своими словами, к чему она привела.',
   i:'Намерение — сравни слова героя с ответом собеседника или следующим действием. Что герой хотел получить?'}
  const kind=Object.keys(groups).sort((a,b)=>groups[b].size-groups[a].size)[0]
  if(groups[kind].size<2)return ''
  const errors=groups[kind],books=StoryShelf.books
  const review=books.find(b=>errors.has(b.slug))
  // Match the easier of the missed texts. Prefer a fresh text at the same level.
  const levels=['A1','A2','B1','B2']
  const target=Math.min(...books.filter(b=>errors.has(b.slug)).map(b=>levels.indexOf(b.level)))
  const distance=b=>Math.abs(levels.indexOf(b.level)-target)
  const used=new Set()
  for(const [id,lesson] of S.lessons){
   const p=S.prog[id]
   if(p?.meaningFirst||p?.practiceStats?.attempts||savedErrors(p).some(e=>e.kind==='meaning'))
    used.add(StoryShelf.forText(lesson.text)?.slug)
  }
  const available=books.filter(b=>readingKinds[b.slug]?.includes(kind)&&!used.has(b.slug))
   .sort((a,b)=>distance(a)-distance(b)||levels.indexOf(a.level)-levels.indexOf(b.level))
  const next=available[0]
  const status=!next?'Новых текстов для независимого подтверждения пока нет.':
   available.length<remaining[kind]?'Остался один новый текст. Для подтверждения понадобятся два.':
   'После чтения открой «Практика по странице» → «Понимание текста».'
  return {next,review,text:'Чтение по желанию · '+tips[kind]+' '+status}
 }
 function listeningMisses(kind){
  return checks.filter(c=>{
   if(c.kind!==kind)return false
   const first=LS.get('lx-listen-first-'+c.id,null)
   return first?.result==='wrong'&&first.replay===false
  }).map(c=>c.id)
 }
 // Never infer order from the playlist, import date or a later replay.
 function firstListeningChoice(check,result,replay){
  const record={result,replay}
  if(!replay&&['wrong','right'].includes(result)){
   const after=listeningMisses(check.kind)
   if(after.length)record.after=after
  }
  return record
 }
 function listeningRecord(key,value){
  const record={result:value.result,replay:value.replay}
  const check=checks.find(c=>'lx-listen-first-'+c.id===key)
  const ids=value.after
  if(check&&!record.replay&&['wrong','right'].includes(record.result)&&Array.isArray(ids)&&
     ids.length>0&&ids.length<checks.length&&new Set(ids).size===ids.length&&
     ids.every(id=>id!==check.id&&checks.some(c=>c.kind===check.kind&&c.id===id)))record.after=ids
  return record
 }
 function listeningTarget(kind,latest){
  const origin=StoryShelf.books.find(b=>storyChecks[b.slug]?.id===latest)?.level||
   messages.find(m=>m.check.id===latest)?.level||'A2'
  const levels=['A1','A2','A2–B1']
  const distance=m=>Math.abs(levels.indexOf(m.level||'A2')-levels.indexOf(origin))
  const fresh=id=>!LS.get('lx-listen-first-'+id,null)
  const dialogue=id=>!['key','time','juice','tour','crossing'].includes(id)
  const message=messages.filter(m=>m.check.kind===kind&&fresh(m.check.id))
   .sort((a,b)=>distance(a)-distance(b)||
    Number(dialogue(b.check.id)===dialogue(latest))-Number(dialogue(a.check.id)===dialogue(latest)))[0]
  if(message)return {id:message.check.id,stepUp:origin==='A1'&&message.level!=='A1',level:message.level||'A2',
   label:dialogue(message.check.id)?'Новый диалог':'Новый фрагмент'}
  // Only offer a library excerpt if there is no sign it was already read.
  for(const [slug,c] of Object.entries(storyChecks)){
   if(c.kind!==kind||!fresh(c.id))continue
   const book=StoryShelf.books.find(b=>b.slug===slug)
   if(!book)continue
   const seen=[...S.lessons].some(([id,l])=>StoryShelf.forText(l.text)===book&&
    (S.prog[id]?.pos||S.prog[id]?.reads||S.prog[id]?.practiceStats||S.prog[id]?.meaningFirst||isDone(id)))
   if(!seen)return {id:c.id,level:book.level,label:'Новая аудиоистория'}
  }
 }
 function listeningNote(routes){
  const tips={lunch:'Отдели предложение продавца от заказа.',swimBag:'Свяжи цвет нужной сумки с её местом.',dogWalk:'Отличи просьбу от дополнительного предложения.',locker:'Отличи предположение посетителя от поправки сотрудника.',bike:'Различи время готовности и время получения.',tour:'Сопоставь время выдачи и условия входа.',crossing:'Сравни время в пути со временем отправления.',tool:'Различи, что остановили и что заменили.',rain:'Проследи порядок событий.',route:'Различи, кто просит помощи и кто отвечает.',
   key:'Сопоставь исходный план и итог.',time:'Сравни два времени и место.',juice:'Уточни, при каком условии нужно действовать.',shirt:'Отличи просьбу от предложенного варианта.',bus:'Сопоставь номер с местом посадки.',party:'Послушай, о чём человек просит собеседника.'}
  const answers=[],tipsToShow=new Map()
  let stories=0
  for(const check of checks){
   if(!check)continue
   const first=LS.get('lx-listen-first-'+check.id,null)
   if(!first||first.replay!==false||!['right','wrong'].includes(first.result))continue
   answers.push(first.result)
   if(storiesWithChecks.includes(check))stories++
   if(first.result==='wrong'&&!tipsToShow.has(check.kind))tipsToShow.set(check.kind,check.id)
  }
  for(const [kind,id] of tipsToShow){
   const misses=listeningMisses(kind),pool=checks.filter(c=>c.kind===kind)
   let fresh=0,total=0,latest=id
   for(const c of pool){
    const first=LS.get('lx-listen-first-'+c.id,null)
    if(first?.replay===false&&['right','wrong'].includes(first.result))total++
    if(first?.replay!==false||!Array.isArray(first.after))continue
    if(first.result==='right'&&misses.every(k=>first.after.includes(k))&&first.after.length===misses.length)fresh++
    if(first.result==='wrong'&&misses.every(k=>k===c.id||first.after.includes(k)))latest=c.id
   }
   // Never count a replay to fill a gap.
   const needed=Math.min(2,pool.length-misses.length)
   if(needed>0&&fresh>=needed)tipsToShow.delete(kind)
   else{
    tipsToShow.set(kind,kind+' — '+tips[latest])
    if(routes)routes.push({kind,single:total===1,review:latest,next:listeningTarget(kind,latest)})
   }
  }
  if(!answers.length)return ''
  return 'На слух · первый выбор без повтора · верно '+answers.filter(x=>x==='right').length+' из '+answers.length+
   (tipsToShow.size?' · '+[...tipsToShow.values()].join(' '):'')+(stories?' Из них по историям, которые можно прочитать: '+stories+'.':'')
 }
 function nextListening(){
  const routes=[]
  listeningNote(routes)
  const suggested=routes.find(r=>r.next)?.next
  if(suggested)return suggested
  const fresh=messages.filter(m=>!LS.get('lx-listen-first-'+m.check.id,null))
  const advanced=messages.some(m=>m.level!=='A1'&&LS.get('lx-listen-first-'+m.check.id,null))
  const pick=fresh.find(m=>(m.level||'A2')===(advanced?'A2':'A1'))||fresh[0]
  if(pick)return {id:pick.check.id,level:pick.level||'A2'}
 }
 const listeningKeys=checks.map(c=>'lx-listen-first-'+c.id)
 return {listeningRecord,backupReadingErrors,mergeReadingFirst,readingNote,readingDrafts,listeningKeys,listeningNote,nextListening,open,tokens,simplify,diff,candidates,pick,summary,dueCount}
})()
