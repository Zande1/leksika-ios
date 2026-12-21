// Both examples in each pair are valid. Only the intended message changes.
// Each row contains two examples, two Russian situations, two English situations,
// and an explanation in each language.
const MeaningCards=(()=>{
 const rows={
  be1:[
   'She is a mechanic.','She is at the workshop.',
   'Назови профессию Лены.','Скажи, где сейчас Лена.',
   'Give Lena’s occupation.','Say where Lena is now.',
   'После is можно назвать профессию с a или место с at. В обоих предложениях нужен глагол be.',
   'After is, a mechanic gives a job and at the workshop gives a location. Both sentences need be.'
  ],
  be2:[
   'Is the machine ready?','Where is the machine?',
   'Уточни, всё ли готово к запуску станка.','Уточни, где находится станок.',
   'Find out whether the machine is ready.','Ask for the location of the machine.',
   'Для ответа да или нет начни с is. Если в ответе нужно место, поставь where перед is.',
   'Start with is for a yes/no question. To ask for a location put where before is.'
  ],
  ps1:[
   'My friend works on Mondays.','My friends work on Mondays.',
   'Расскажи о графике одного друга.','Расскажи о графике нескольких друзей.',
   'Give one friend’s work schedule.','Give the schedule of several friends.',
   'My friend обозначает одного человека, поэтому works. My friends — несколько человек, поэтому work.',
   'One friend takes works. The plural friends is like they and takes work.'
  ],
  ps2:[
   'She doesn’t work here.','They don’t work here.',
   'Уточни, что одна сотрудница здесь не работает.','Скажи, что оба сотрудника здесь не работают.',
   'Say that one woman does not work here.','Say that neither of two people works here.',
   'Используй doesn’t с she и don’t с they. В обоих случаях work остаётся в начальной форме.',
   'Use doesn’t with she and don’t with they. The main verb work stays in the base form in both.'
  ],
  ps3:[
   'Who calls you?','Who do you call?',
   'Твой друг каждый вечер получает звонок. Спроси его, кто звонит.','Твой друг каждый вечер кому-то звонит. Спроси его, кому именно.',
   'Ask who makes the call to the person you are talking to.','Ask who receives a call from the person you are talking to.',
   'В первом вопросе звонит who. Во втором звонит you, поэтому перед you появляется do.',
   'In Who calls you? the caller is the unknown subject. In Who do you call? the caller is you, so the question needs do.'
  ],
  pcps:[
   'I work from home.','I’m working from home this week.',
   'Расскажи про постоянный рабочий график.','В офисе ремонт. Объясни временную смену режима.',
   'Describe your regular working arrangement.','The office is being repaired. Describe this temporary arrangement.',
   'Simple показывает привычный режим. Continuous показывает временную ситуацию, даже если в момент разговора ты обедаешь.',
   'The simple describes a routine. The continuous describes a temporary situation even if you are having lunch as you speak.'
  ],
  hgot:[
   'I’ve got a car.','I’ve got to go.',
   'Скажи, что у тебя есть машина.','Скажи, что тебе пора уходить.',
   'Say that you own a car.','Say that you need to leave.',
   'В have got a car за got стоит предмет. В have got to go дальше идёт действие, которое нужно выполнить.',
   'Have got plus a noun expresses possession. Have got to plus a verb expresses necessity.'
  ],
  pron:[
   'This is her locker.','This locker is hers.',
   'Назови вещь сразу после слова «её».','Шкафчик уже назван. Закончи фразу словом «её».',
   'Put the owner word immediately before locker.','Give the owner at the end without repeating locker.',
   'Her ставится перед существительным. Hers уже заменяет сочетание her locker.',
   'Her goes before a noun. Hers replaces the whole phrase her locker.'
  ],
  pastcs:[
   'I was checking the size when Max called.','I checked the size after Max called.',
   'Макс позвонил в середине проверки.','Ты начал проверку уже после звонка.',
   'Max called in the middle of the check.','You started the check after the call.',
   'Was checking показывает процесс в момент звонка. Во второй фразе after задаёт порядок двух завершённых событий.',
   'Was checking puts us inside the ongoing activity. In the other sentence after puts the two completed events in order.'
  ],
  will:[
   'I’ll answer the phone.','I’m going to call the client at four.',
   'Телефон зазвонил. Вызовись ответить.','Ты уже решил набрать клиента в четыре. Сообщи о плане.',
   'The phone is ringing. Volunteer to answer.','Mention your existing plan to call the client at four.',
   'I’ll удобно для решения в момент разговора. Be going to подчёркивает, что намерение уже было.',
   'I’ll can announce a decision as you make it. Be going to highlights an intention you already had.'
  ],
  pp1:[
   'I’ve fixed the pump.','I fixed the pump on Tuesday.',
   'Дай короткий отчёт о результате к текущему моменту, без даты.','Уточни, в какой день ты закончил работу.',
   'Report the result up to now without giving a date.','Specify the day you finished the repair.',
   'Have fixed связывает результат с текущей задачей. On Tuesday привязывает ремонт к конкретному дню в прошлом.',
   'Have fixed connects the result with the current task. On Tuesday puts this repair in a specific past period.'
  ],
  pp2:[
   'Nina has gone to the bank.','Nina has been to the bank and is back.',
   'Нина ещё не вернулась из банка. Объясни, где она.','Нина уже сделала всё в банке и снова в офисе.',
   'Nina is still out. Explain where she has gone.','Nina has completed the bank errand and returned to the office.',
   'Has gone показывает, что Нина ушла и пока отсутствует. Has been to описывает состоявшийся визит.',
   'Has gone explains Nina’s absence. Has been to describes a completed visit.'
  ],
  must:[
   'You mustn’t wear gloves here.','You don’t have to wear gloves here.',
   'Правила запрещают перчатки в этой зоне.','Можно работать с перчатками или без них. Выбор за тобой.',
   'Gloves are prohibited in this area.','Gloves are optional here.',
   'Mustn’t передаёт запрет. Don’t have to оставляет выбор. Для обязательного действия подходит have to.',
   'Mustn’t expresses a ban. Don’t have to leaves a choice. Have to expresses an obligation.'
  ],
  art:[
   'Please bring me a screwdriver.','Please bring me the screwdriver we used yesterday.',
   'Нужна любая подходящая отвёртка.','Попроси именно вчерашнюю отвёртку.',
   'Any suitable screwdriver will do.','Ask specifically for the one used yesterday.',
   'С a собеседник сам выберет отвёртку. Во второй ситуации вы оба знаете, какая нужна. Для the достаточно общего контекста.',
   'A allows the listener to choose one. The shared description identifies a particular tool, even on first mention.'
  ],
  afew:[
   'There are a few seats left.','There are few seats left.',
   'Хорошая новость. Мы ещё сможем сесть.','Подчеркни, что свободных мест мало.',
   'Good news. We can still find seats.','Emphasise how scarce the seats are.',
   'A few подчёркивает, что несколько мест есть. Few без артикля указывает на нехватку мест.',
   'A few suggests some seats are available. Few without a emphasises scarcity and sounds more formal.'
  ],
  prep:[
   'I’ll meet you at the station.','I’ll meet you on the platform.',
   'Назови станцию как общее место встречи.','Уточни, что будешь ждать прямо на платформе.',
   'Name the station as the meeting point.','Specify the platform as the exact spot.',
   'At указывает на место как на точку встречи. On the platform уточняет поверхность, на которой вы стоите.',
   'At treats the station as a meeting point. On the platform describes the surface where you will stand.'
  ],
  tooenough:[
   'The box is too heavy to lift.','The box is light enough to lift.',
   'Коробку невозможно поднять из-за веса.','Вес коробки позволяет поднять её.',
   'The weight prevents you from lifting the box.','You are able to lift it because it is light.',
   'Too перед прилагательным обозначает превышение предела. Enough после прилагательного показывает, что условие выполнено.',
   'Too before the adjective puts the weight over a limit. Enough follows the adjective and says the condition is met.'
  ],
  if1:[
   'I’ll call you when I arrive.','I’ll call you if I arrive before six.',
   'Приезд ожидается. Обещай позвонить по прибытии.','Позвонишь только при условии, что приедешь до шести.',
   'Arrival is expected. Promise a call on arrival.','A call depends on arriving before six.',
   'When задаёт момент, if задаёт условие. Будущее уже задано в I’ll call, поэтому в придаточной части стоит arrive.',
   'When gives a time. If gives a condition. In both sentences arrive is a present form referring to the future.'
  ],
  forsince:[
   'I’ve worked here for three years.','I’ve worked here since March.',
   'Назови продолжительность работы.','Назови месяц, когда началась работа.',
   'Give the duration.','Name the month when the job began.',
   'For отвечает на вопрос «сколько времени?». Since указывает начало. О завершённой работе тоже можно сказать I worked there for three years.',
   'For gives a duration and since gives a starting point. For also works with a completed job, as in I worked there for three years.'
  ],
  ppc:[
   'I’ve painted three doors.','I’ve been painting doors all morning.',
   'Начальник спрашивает, сколько дверей готово.','Объясни, чем ты занимался всё утро.',
   'The manager wants a count of finished doors.','Explain what has kept you busy all morning.',
   'Present Perfect Simple удобен для количества готовых вещей. Continuous выделяет занятие и длительность. Сколько дверей закончено, из второй фразы неизвестно.',
   'The simple gives a completed count. The continuous describes the activity and duration without saying how many doors are finished.'
  ],
  usedto:[
   'I used to work nights.','I’m used to working nights.',
   'Раньше работал по ночам, теперь работаю днём.','Ночные смены для меня привычны и сейчас.',
   'You worked nights in the past but now work days.','You are comfortable with night shifts now.',
   'Used to work говорит о прошлом. В be used to слово to действует как предлог. После него подойдёт a night shift или working nights.',
   'Used to work describes the past. In be used to, to is a preposition followed by a noun or an -ing form.'
  ],
  if2:[
   'If I get the job, I’ll move.','If I got the job, I’d move.',
   'Ты в финале отбора и представляешь переезд как реальный план.','Ты пока только мечтаешь об этой работе и воображаешь переезд.',
   'You present the job as a live possibility and the move as a real plan.','You are imagining a job and a move that feel remote.',
   'В обоих случаях переезд впереди. Got здесь показывает дистанцию от реальности. Вероятность в процентах по форме определить нельзя.',
   'Both moves are in the future. Got marks distance from reality, without specifying a numerical probability.'
  ],
  if3:[
   'If we leave now, we’ll catch the train.','If we had left earlier, we would have caught the train.',
   'Поезд ещё на станции. Предложи выйти сейчас.','Поезд уже ушёл. Объясни, что помогло бы успеть.',
   'The train is still there. Suggest leaving now.','The train has gone. Look back at how you could have caught it.',
   'Leave now описывает доступное действие. Had left показывает, что в прошлом всё произошло иначе.',
   'Leave now is an available action. Had left imagines a different past and would have caught gives its result.'
  ],
  indq:[
   'Where is the entrance?','Could you tell me where the entrance is?',
   'Задай прямой короткий вопрос.','Начни с вежливой просьбы сообщить, где вход.',
   'Ask a short direct question.','Begin with a request for information.',
   'В прямом вопросе is стоит перед the entrance. Внутри Could you tell me… порядок обычный. Сначала the entrance, затем is.',
   'Is comes before the subject in the direct question. Inside Could you tell me… the entrance comes before is.'
  ],
  ginf:[
   'I stopped to check the map.','I stopped checking the map.',
   'Ты прервал прогулку, чтобы свериться с картой.','Ты перестал то и дело смотреть в карту.',
   'You paused your walk to look at the map.','You no longer kept looking at the map.',
   'To check указывает цель остановки. Checking называет действие, которое прекратилось.',
   'To check gives the purpose of the stop. Checking names the activity that ended.'
  ],
  eding:[
   'The lecture was confusing.','I was confused by the lecture.',
   'Опиши свойство лекции, которое вызвало затруднения.','Опиши своё состояние после объяснения.',
   'Describe the feature of the lecture that caused difficulty.','Describe how the lecture made you feel.',
   'Confusing характеризует источник реакции. Confused описывает того, кто её испытывает. Человек тоже может быть confusing, если непонятно объясняет.',
   'Confusing describes the source of the reaction. Confused describes the person experiencing it. A speaker can also be confusing.'
  ],
  ndrel:[
   'My colleague who works in Perth called.','My colleague, who works in Perth, called.',
   'Коллег несколько. Работа в Перте помогает понять, какой из них позвонил.','Собеседник уже знает, о каком коллеге речь. Добавь попутную подробность.',
   'There are several colleagues. The city identifies the caller.','The listener knows which colleague you mean. Add a detail about the city.',
   'Без запятых часть с who определяет человека. В запятых она сообщает дополнительный факт. Из второго варианта не следует, что коллега всего один.',
   'Without commas, the clause identifies the caller. With commas it adds information. This does not imply you have only one colleague.'
  ],
  modneed:[
   'I needn’t have booked a taxi.','I didn’t need to book a taxi, so I walked.',
   'Ты заказал такси и только потом понял, что мог обойтись без него.','Заказывать машину не понадобилось, ты пошёл пешком.',
   'You booked the taxi and later realised it was unnecessary.','You walked because there was no need to book a taxi.',
   'Needn’t have booked означает, что заказ сделали зря. Didn’t need to сообщает об отсутствии необходимости. Здесь результат уточняют слова so I walked.',
   'Needn’t have booked says the booking happened. Didn’t need to says it was unnecessary. Here so I walked clarifies the outcome.'
  ],
  graphs:[
   'Output rose by 30 units.','Output rose to 80 units.',
   'Выпуск вырос с 50 до 80. Назови величину прироста.','Выпуск вырос с 50 до 80. Назови итоговое количество.',
   'Output went from 50 to 80. Give the increase.','Output went from 50 to 80. Give the final figure.',
   'By вводит разницу, здесь 80 − 50 = 30. To вводит конечный уровень. Можно совместить обе величины в rose by 30 units to 80.',
   'By introduces the difference, 80 − 50 = 30. To gives the final level. You can combine them as rose by 30 units to 80.'
  ],
  hedge:[
   'The study proves that the policy works.','The findings suggest that the policy may help.',
   'Покажи, какая фраза заявляет о доказанном эффекте.','Группа мала, а результат предварительный. Сформулируй вывод осторожно.',
   'Identify the claim of a proven effect.','Use appropriately cautious language for a small preliminary study.',
   'Proves требует очень сильных оснований. Suggest и may оставляют место другим объяснениям. Степень уверенности должна соответствовать данным.',
   'Proves makes a strong claim. Suggest and may allow other explanations. Match the strength of the claim to the evidence.'
  ]
 }
 function attach(u,root){
  const row=rows[u.id]
  if(!row)return
  const en=S.lang==='en',labels=en?{
   title:'Which one fits?',lead:'Both sentences are grammatical. Choose the one that fits the situation.',answer:'That fits.',again:'This means something else.',other:'Switch situations',finish:'Try again',hear:'Listen',right:'The best fit',ordinal:'Situation'
  }:{
   title:'В чём разница?',lead:'Обе фразы верны. Выбери подходящую к ситуации.',answer:'Подходит',again:'Эта фраза передаёт другой смысл',other:'Другая ситуация',finish:'Пройти ещё раз',hear:'Слушать',right:'Подходящий вариант',ordinal:'Ситуация'
  }
  const section=document.createElement('section')
  section.className='panel meaning';section.lang=en?'en':'ru'
  root.querySelector('.panel.theory').after(section)
  const start=document.createElement('button')
  start.type='button';start.className='meaningJump'
  start.textContent=labels.title+' ↓'
  start.onclick=()=>{section.scrollIntoView?.({block:'start'});section.querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
  root.querySelector('.panel.theory').prepend(start)
  let order=shuffle([0,1])
  function draw(round){
   const key=order[round],choices=shuffle([0,1])
   section.innerHTML='<div class="meaningTop"><b>'+labels.title+'</b><small>'+labels.ordinal+' '+(round+1)+' / 2</small></div>'+
    '<small>'+labels.lead+'</small><p>'+esc(row[(en?4:2)+key])+'</p><div class="meaningOptions">'+
    choices.map(i=>'<button type="button" lang="en" data-meaning="'+i+'">'+esc(row[i])+'</button>').join('')+
    '</div><div class="meaningNote" role="status"></div>'
   const buttons=section.querySelectorAll('[data-meaning]')
   for(const b of buttons)b.onclick=()=>{
    if(b.disabled)return
    const correct=Number(b.dataset.meaning)===key
    for(const choice of buttons){
     choice.disabled=true
     if(Number(choice.dataset.meaning)===key)choice.classList.add('matches')
     else if(choice===b)choice.classList.add('different')
    }
    const box=section.querySelector('.meaningNote')
    box.innerHTML='<b>'+ (correct?labels.answer:labels.again)+'</b>'+
     (correct?'':'<div>'+labels.right+' · <span lang="en">'+esc(row[key])+'</span></div>')+
     '<p>'+esc(row[en?7:6])+'</p><div class="row">'+(CAN_SPEAK?'<button type="button" class="btn sm listenChoice">'+labels.hear+'</button>':'')+
     '<button type="button" class="btn sm primary nextMeaning">'+(round===0?labels.other:labels.finish)+'</button></div>'
    const play=box.querySelector('.listenChoice')
    if(play)play.onclick=()=>speak(row[key])
    box.querySelector('.nextMeaning').onclick=()=>{
     if(round===1)order=shuffle([0,1])
     draw(1-round);section.scrollIntoView?.({block:'nearest'})
    }
    box.scrollIntoView?.({block:'nearest'})
   }
  }
  draw(0)
 }
 return {attach,rows}
})()
