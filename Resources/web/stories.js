// These are authored parallel texts. A translation belongs only to its source sentence.
const StoryShelf=(()=>{
 const books=[],translations=new Map()
 const key=t=>t.trim().replace(/\s+/g,' ').replace(/[’‘]/g,"'")
 function add(slug,level,title,lines,questions){
  const text=lines.map(x=>x[0]).join(' ')
  for(const [en,ru] of lines)translations.set(key(en),ru)
  const quiz=questions.map(([line,answer,b,c,i,why])=>({line,options:[answer,b,c],answer,evidence:lines[i][0],why}))
  books.push({slug,level,title,text,lines,questions:quiz})
 }
 function demo(index,level,ru,quiz){
  const [title,en]=sampleData[index]
  const phrases=en.split(/(?<=[.!?]) /)
  add('demo'+index,level,title,phrases.map((line,i)=>[line,ru[i]]),quiz)
 }
 demo(0,'A1',[
  'Сегодня мой первый день в новой мастерской.',
  'Я прихожу пораньше и знакомлюсь с командой.',
  'Мне нужно сделать небольшую деталь для станка.',
  'Сначала я внимательно изучаю чертёж.',
  'Затем я выбираю инструмент и проверяю размер детали.',
  'Вдруг я слышу странный звук.',
  'Я останавливаю станок и зову руководителя.',
  'Мы находим сломанный инструмент.',
  'Вместе мы его заменяем.',
  'Следующая деталь получается идеальной!'
 ],[
  ['Что нужно изготовить?','Небольшую деталь','Новый инструмент','Чертёж станка',2,'Part здесь означает деталь. Чертёж нужен, чтобы её изготовить.'],
  ['Что насторожило рассказчика?','Необычный звук','Неправильный размер','Опоздание коллеги',5,'Сначала он слышит звук, а поломку они находят позже.'],
  ['Что заменили?','Инструмент','Деталь','Чертёж',7,'В предложении «We replace it together» слово it заменяет a broken tool. Деталь изготовили, а чертёж прочитали.']
 ])
 demo(1,'A1',[
  'В субботу я просыпаюсь рано.',
  'На улице тепло и солнечно.',
  'Мы с другом идём пешком на рынок.',
  'Покупаем свежий хлеб и две чашки кофе.',
  'По дороге домой начинается дождь.',
  'Мы пережидаем дождь в маленьком магазине.',
  'Через десять минут снова выглядывает солнце.'
 ],[
  ['Как они добрались до рынка?','Пешком','На трамвае','На велосипедах',2,'Walk to the market означает идти на рынок пешком.'],
  ['Когда начался дождь?','По дороге домой','Перед выходом на рынок','Сразу после пробуждения',4,'On the way home указывает на обратную дорогу.'],
  ['Сколько они ждали появления солнца?','Десять минут','Два часа','До следующего дня',6,'Ten minutes later показывает, сколько прошло времени.']
 ])
 demo(2,'A2',[
  'После работы я обычно хожу в спортзал.',
  'Сегодня я устал и решил отдохнуть.',
  'Сижу у реки и смотрю на лодки.',
  'Молодой человек спрашивает у меня дорогу.',
  'Я пытаюсь объяснить ему по-английски, как пройти.',
  'Он улыбается и благодарит меня.',
  'Теперь я чувствую себя увереннее.'
 ],[
  ['Почему рассказчик изменил привычный план?','Он устал','Спортзал закрыли','Ему нужно встретить друга',1,'Take a break означает сделать перерыв. Причину объясняет первая часть предложения.'],
  ['Что хотел узнать молодой человек?','Как пройти','Где можно взять лодку','Который час',3,'Ask for directions означает спросить дорогу.'],
  ['Как разговор повлиял на рассказчика?','Он стал увереннее','Он почувствовал усталость','Он стал сильнее волноваться',6,'I feel more confident означает «Я чувствую себя увереннее». Слова I feel tired описывают состояние до разговора.']
 ])
 add('lx-platform','A2','Другая платформа',[
  ['On my first Monday in Melbourne, I left home at seven.','В первый понедельник в Мельбурне я вышел из дома в семь.'],
  ['I needed to be at the workshop by eight.','Мне нужно было быть в мастерской к восьми.'],
  ['At the station, I saw a train on platform three.','На станции я увидел поезд у третьей платформы.'],
  ['The doors were open, so I ran towards it.','Двери были открыты, и я побежал к нему.'],
  ['Then I noticed a yellow sign.','Вдруг я заметил жёлтую табличку.'],
  ['My usual train was leaving from platform five that morning.','В то утро мой обычный поезд отправлялся с пятой платформы.'],
  ['I asked a woman in a blue jacket for help.','Я обратился за помощью к женщине в синей куртке.'],
  ['She showed me a short way across the bridge.','Она показала мне короткий путь через мост.'],
  ['I got to work ten minutes early.','Я пришёл на работу на десять минут раньше.'],
  ['Now I always read the signs before I run.','Теперь я всегда читаю указатели, прежде чем бежать.']
 ],[
  ['Why did the man run towards the first train?','He saw that its doors were open.','He was already late for work.','A passenger called him over.',3,'Открытые двери побудили его побежать к поезду. Про опоздание в тексте не сказано.'],
  ['Which platform did he need that morning?','Platform five','Platform three','Platform seven',5,'Поезд отправлялся с пятой платформы. Третья — та, где он увидел другой поезд.'],
  ['What time did he get to work?','7:50','8:10','7:10',8,'By eight — к восьми. Ten minutes early — на десять минут раньше. От 8:00 отнимаем 10 минут, а не прибавляем их.']
 ])
 add('lx-coat','A2','Два синих пальто',[
  ['It was cold when I left the cinema.','Когда я вышла из кинотеатра, было холодно.'],
  ['I put on my blue coat and looked for my gloves.','Я надела своё синее пальто и стала искать перчатки.'],
  ['There was a small toy car in the pocket.','В кармане лежала маленькая игрушечная машинка.'],
  ['I never carry toys, so I went back inside.','Я никогда не ношу с собой игрушки, поэтому вернулась внутрь.'],
  ['A woman near the door was holding a blue coat just like mine.','У двери стояла женщина с синим пальто, совсем как моё.'],
  ['She was looking for a toy car for her son.','Она искала игрушечную машинку для сына.'],
  ['We laughed and exchanged coats.','Мы рассмеялись и обменялись пальто.'],
  ['This time I found my gloves in the pocket.','На этот раз я нашла в кармане свои перчатки.']
 ],[
  ['What made the narrator go back inside?','A toy in the pocket','A hole in the coat','A call from the cinema',3,'Слова I never carry toys объясняют, почему машинка в кармане вызвала подозрение.'],
  ['Why was it easy to mix up the coats?','They looked almost the same.','They both had toys inside.','They had the same gloves.',4,'Just like mine означает «совсем как моё». Оба пальто были синими.'],
  ['How did the narrator know she had the right coat at the end?','She found her gloves.','She saw her name inside.','She found the little car.',7,'This time подчёркивает разницу. В своём пальто героиня нашла перчатки, которые искала в начале.']
 ])
 add('lx-map','A2','Карта без названий',[
  ['On Tuesday our English teacher gave us two maps of the same town.','Во вторник преподаватель английского дал нам две карты одного и того же города.'],
  ['My map had street names, but the buildings had no names.','На моей карте были названия улиц, но здания не были подписаны.'],
  ['My partner Leo had all the names on his map.','На карте моего напарника Лео были все названия.'],
  ['We sat back to back so I could not see his map.','Мы сели спиной друг к другу, чтобы я не видела его карту.'],
  ['Leo told me to turn left at the bank.','Лео сказал мне повернуть налево у банка.'],
  ['I had to ask him where the bank was.','Мне пришлось спросить его, где находится банк.'],
  ['After that, he used street names instead.','После этого он стал использовать названия улиц.'],
  ['I found the library on my first try.','Я с первой попытки нашла библиотеку.']
 ],[
  ['What could both students see on their maps?','The names of the streets','The names of the shops','The name of the bank',1,'У Лео были все названия, а у рассказчицы только названия улиц. Именно их видели оба.'],
  ['Why did the first instruction cause a problem?','The bank had no label on her map.','Leo had left his map at home.','Her map showed a different town.',5,'The buildings had no names — здания на карте не подписаны. Поэтому героиня не могла найти банк и попросила уточнить поворот.'],
  ['What did Leo change after the question?','He gave directions using streets.','He showed her his own map.','He drew the route to the bank.',6,'Instead показывает замену. Лео стал называть улицы вместо зданий.']
 ])
 add('lx-recording','B1','Минута на объяснение',[
  ['For our science class, I had to explain how a plant gets water.','К уроку естествознания мне нужно было объяснить, как растение получает воду.'],
  ['I knew the topic well, but my first recording was almost three minutes long.','Я хорошо знала тему, но моя первая запись длилась почти три минуты.'],
  ['The teacher had given each of us just one minute.','Учитель дал каждому из нас всего одну минуту.'],
  ['I tried speaking faster until my brother asked me to slow down.','Я пробовала говорить быстрее, пока брат не попросил меня замедлиться.'],
  ['He could hear every word but could not follow the explanation.','Он слышал каждое слово, но не мог уловить смысл объяснения.'],
  ['Instead of reading my notes again, I drew a plant on a sheet of paper.','Вместо того чтобы снова читать свои записи, я нарисовала растение на листе бумаги.'],
  ['I used the drawing to explain the journey of a drop of water from the roots to a leaf.','С помощью рисунка я объяснила путь капли воды от корней до листа.'],
  ['This version took fifty seconds, including two short pauses.','Этот вариант занял пятьдесят секунд, включая две короткие паузы.'],
  ['When I finished, my brother drew the same journey without looking at my picture.','Когда я закончила, брат нарисовал тот же путь, не глядя на мой рисунок.']
 ],[
  ['Why did the first recording need to change?','It went over the time limit.','It left out the main topic.','It included too many pauses.',2,'На выступление дали одну минуту, а первая запись длилась почти три. Слово just подчёркивает ограничение.'],
  ['What did the brother find difficult at first?','Following the ideas','Hearing the words','Reading the notes',4,'Follow здесь означает «понимать ход мысли». Брат отчётливо слышал слова, но терял смысл.'],
  ['How much time was left after the final version?','Ten seconds','Fifty seconds','Twenty seconds',7,'Из шестидесяти секунд использовано пятьдесят. Including означает, что паузы уже входят в эти пятьдесят.'],
  ['What suggests that the new explanation worked?','He drew the route on his own.','He copied the picture carefully.','He read the notes back to her.',8,'Without looking at my picture означает, что брат смог сам воспроизвести путь капли.']
 ])
 add('lx-bakery','B1','Заказ на пятницу',[
  ['I work at a bakery that delivers bread to a small hotel.','Я работаю в пекарне, которая доставляет хлеб в небольшую гостиницу.'],
  ['Every Friday we send them forty rolls for the weekend.','Каждую пятницу мы отправляем туда сорок булочек на выходные.'],
  ['Last Thursday the hotel manager sent a message asking for twelve more.','В прошлый четверг управляющая гостиницей прислала сообщение с просьбой добавить ещё двенадцать.'],
  ['By the time I saw it, my colleague had already packed fifty rolls.','К тому времени, когда я увидел сообщение, мой коллега уже упаковал пятьдесят булочек.'],
  ['He had added ten because he knew a group of cyclists was staying at the hotel.','Он добавил десять, потому что знал, что в гостинице остановилась группа велосипедистов.'],
  ['Before adding another twelve, I called the manager to check the total.','Прежде чем добавить ещё двенадцать, я позвонил управляющей, чтобы уточнить общее количество.'],
  ['She wanted fifty-two rolls in all, including the ones for the cyclists.','Всего ей нужны были пятьдесят две булочки, включая те, что предназначались велосипедистам.'],
  ['We added two rolls and sent the order out on Friday morning.','Мы добавили две булочки и отправили заказ в пятницу утром.'],
  ['Now, whenever an order changes, we write the new total on the box.','Теперь при каждом изменении заказа мы пишем на коробке новое общее количество.']
 ],[
  ['What was different about the order before the narrator saw the message?','Ten extra rolls were already packed.','Twelve extra rolls were already packed.','The usual order had already left.',3,'Обычно отправляют сорок булочек. К моменту прочтения сообщения в коробке уже было пятьдесят.'],
  ['Why did the narrator call the manager?','To confirm the number of rolls','To check the delivery address','To agree on a delivery time',5,'To check the total означает «уточнить общее количество». Вопрос был в том, сколько булочек нужно всего.'],
  ['Why did they add only two more rolls?','They had already packed ten extra.','The hotel had cancelled ten meals.','The cyclists had ordered their own.',6,'In all означает «всего». Гостиница просила 52 булочки с учётом велосипедистов, а 50 уже были упакованы.'],
  ['Which note would follow the new rule for this order?','Total for Friday — 52 rolls','Add 12 to the usual order','Extra for cyclists — 10 rolls',8,'На коробке теперь указывают итоговое количество, чтобы следующему сотруднику не пришлось складывать прибавки.']
 ])
 add('lx-shift','B1','Записка для ночной смены',[
  ['When I joined the repair team, the handover took less than a minute.','Когда я пришла в ремонтную бригаду, передача смены занимала меньше минуты.'],
  ['We usually told the next team that everything was fine.','Обычно мы говорили следующей смене, что всё в порядке.'],
  ['One evening, a pump made a soft clicking sound and then went quiet.','Однажды вечером в насосе что-то тихо защёлкало, а потом звук пропал.'],
  ['I nearly forgot about it.','Я чуть не забыла об этом.'],
  ['Instead, I wrote the time and the machine number on a card.','Но всё-таки записала на карточке время и номер станка.'],
  ['The next morning, I found two more notes on the same card.','На следующее утро я обнаружила на той же карточке ещё две записи.'],
  ['The noise had returned twice during the night.','За ночь звук повторился дважды.'],
  ['A technician checked the pump and found a loose cover.','Техник проверил насос и нашёл плохо закреплённую крышку.'],
  ['Since then, each team has kept a short log of unusual sounds.','С тех пор каждая смена ведёт краткий журнал необычных звуков.'],
  ['The handover takes a little longer now, but nobody has to start from scratch.','Передача смены теперь длится чуть дольше, зато никому не приходится начинать с нуля.']
 ],[
  ['What did the first note record?','The time and the machine number','The time and the cost of repairs','The machine number and the repair date',4,'Время и номер станка позволили коллегам сопоставить записи.'],
  ['Why does the author use had returned?','The sound came back before she saw the notes.','The sound will come back tomorrow.','The pump was still making a noise when she wrote the first note.',6,'Past Perfect переносит нас к ночным событиям, которые произошли до утренней находки.'],
  ['What is the trade-off in the new routine?','More handover time, less repeated investigation','Less paperwork, more breakdowns','A faster handover but fewer details',9,'Времени уходит чуть больше, зато следующая смена опирается на уже собранную информацию.']
 ])
 add('lx-commute','B2','Что скрывает среднее время в пути',[
  ['A council moved two bus stops to speed up a busy route.','Муниципалитет перенёс две остановки, чтобы ускорить движение на загруженном маршруте.'],
  ['After a month, the average journey on the bus was three minutes shorter.','Через месяц поездка в автобусе в среднем занимала на три минуты меньше.'],
  ['The council described the change as a success.','Муниципалитет назвал это успехом.'],
  ['Residents of a nearby estate were less convinced.','Жители соседнего жилого комплекса были настроены скептичнее.'],
  ['Several now had to walk an extra ten minutes to reach the nearest stop.','Некоторым теперь приходилось идти до ближайшей остановки на десять минут дольше.'],
  ['The survey had measured time on board, leaving out the walk at either end.','В исследовании измеряли только время в автобусе, без пешего пути в начале и конце поездки.'],
  ['A second survey asked passengers to record their journeys from door to door.','Во втором исследовании пассажиров попросили записывать время в пути от двери до двери.'],
  ['Most commuters still saved time, but some of the shortest trips had become longer.','Большинство людей по-прежнему экономили время по дороге на работу, но некоторые короткие поездки стали длиннее.'],
  ['The council kept the new route and added a footpath through the park.','Муниципалитет сохранил новый маршрут и проложил пешеходную дорожку через парк.'],
  ['Whether that path will help everyone remains to be seen.','Поможет ли эта дорожка всем, ещё предстоит выяснить.']
 ],[
  ['What did the first survey leave out?','Time spent walking to and from the bus','Time riding between stops','Time spent on the bus in traffic',5,'On board ограничивает измерение временем в транспорте. Подход к остановке в него не вошёл.'],
  ['Which claim is supported by the second survey?','The benefits were unevenly distributed.','Everyone saved exactly three minutes.','The route became slower for most passengers.',7,'Most и some показывают, что изменение по-разному затронуло разные группы пассажиров.'],
  ['What is the author’s position on the footpath?','Its full effect is still uncertain.','It has solved the problem for everyone.','It should be removed immediately.',9,'Remains to be seen показывает, что окончательный вывод делать рано.']
 ])
 add('lx-parcel','A2','Переписка · У двери',[
  ['Anna: Are you home this afternoon?','Анна: Ты сегодня после обеда дома?'],
  ['Ben: Yes, I’m working from home today.','Бен: Да, я сегодня работаю из дома.'],
  ['Anna: There’s a parcel outside my flat, and I’m at work until eight.','Анна: У двери моей квартиры лежит посылка, а я на работе до восьми.'],
  ['Anna: I’d hate to leave it there all afternoon.','Анна: Мне бы очень не хотелось оставлять её там до вечера.'],
  ['Ben: Shall I keep it at my place for you?','Бен: Может, я пока подержу её у себя?'],
  ['Anna: That would be a big help, thanks!','Анна: Это бы меня очень выручило, спасибо!'],
  ['Ben: Just knock on my door on your way home.','Бен: Просто постучи ко мне по дороге домой.']
 ],[
  ['Why does Anna first ask if Ben is home?','She hopes he can look after a parcel.','She wants to visit him during his break.','She needs him to wait for a delivery.',2,'Посылку уже доставили. Анна объясняет, что не сможет забрать её до вечера, и принимает предложение Бена подержать её у себя.'],
  ['What does Anna mean by “That would be a big help”?','She accepts Ben’s offer.','She asks Ben to suggest another plan.','She tells Ben the problem is already solved.',5,'That относится к предложению Бена. Анна благодарит его и соглашается, хотя прямо не говорит yes.'],
  ['What does Ben expect Anna to do after work?','Pick up the parcel from him.','Wait for him at her own door.','Bring a parcel to his flat.',6,'Бен предложил хранить посылку у себя. Просьба постучать к нему подсказывает, как Анна её заберёт.']
 ])
 add('lx-screening','B1','Переписка · Два сеанса',[
  ['Maya: Are we still going to the six o’clock film on Friday?','Майя: Мы по-прежнему идём в пятницу на сеанс в шесть?'],
  ['Leo: My manager wants me to stay until seven that evening.','Лео: Начальник хочет, чтобы я в тот вечер остался до семи.'],
  ['Maya: There’s another showing at eight.','Майя: Есть ещё сеанс в восемь.'],
  ['Leo: The last bus to my village is at ten.','Лео: Последний автобус в мою деревню отправляется в десять.'],
  ['Leo: It takes fifteen minutes to walk from the cinema to the bus stop.','Лео: От кинотеатра до остановки идти пятнадцать минут.'],
  ['Maya: The website says the late show finishes at ten past ten.','Майя: На сайте написано, что поздний сеанс заканчивается в десять минут одиннадцатого.'],
  ['Maya: My sister might be able to drive us home.','Майя: Возможно, сестра сможет отвезти нас домой.'],
  ['Leo: Great, but let’s wait until you hear from her before we buy the tickets.','Лео: Здорово, но давай дождёмся её ответа, прежде чем покупать билеты.']
 ],[
  ['Why does Maya suggest a different showing?','Leo may still be at work at six.','The earlier showing has sold out.','Her sister finishes work at seven.',1,'Работодатель просит Лео остаться до семи. Это мешает попасть на первый сеанс. О нехватке билетов или графике сестры речи нет.'],
  ['Why does Leo mention the last bus?','He needs a way home after the film.','He wants to travel to the cinema by bus.','He wants Maya to meet him at the stop.',5,'Сеанс закончится в 22:10. Автобус уходит в 22:00, а до остановки ещё идти. Поэтому Майя предлагает другой способ вернуться.'],
  ['What does Leo suggest they do for now?','Wait for news about a lift home.','Book seats for the later showing.','Cancel their trip to the cinema.',7,'Слово Great показывает интерес, но после but Лео предлагает отложить покупку до ответа сестры. Отмену они не обсуждали.']
 ])
 // Line indices refer to the bilingual source, never to the scored quiz.
 add('lx-trays','A2','Объявление в кафе',[
  ['Our lunch team is short of two people today.','Сегодня в обеденную смену у нас не хватает двух сотрудников.'],
  ['At busy times, customers often find an empty table with dirty cups on it.','В часы пик посетители часто видят на свободном столике грязные чашки.'],
  ['There is now a trolley next to the exit.','Теперь у выхода стоит тележка.'],
  ['When you finish, your tray and cups can go there.','Когда закончите, поднос и чашки можно оставить там.'],
  ['Thank you for helping the next person find a clean table.','Спасибо, что помогаете следующему посетителю найти чистый столик.']
 ],[
  ['What would the team like customers to do?','Clear their own tables after lunch.','Wait by the exit for a clean table.','Collect cups from other tables.',3,'Поднос и чашки предлагают отнести к выходу. Так посетитель освобождает свой стол для следующего гостя.'],
  ['Why might an empty table still be a problem?','Someone has left used cups on it.','Someone has booked it for later.','The team needs it for lunch.',1,'Стол свободен, но на нём осталась грязная посуда.'],
  ['Where can customers leave their trays?','On a trolley by the exit.','On a shelf by the kitchen.','On a table by the door.',2,'Слово there в следующей строке отсылает к тележке у выхода.']
 ])
 add('lx-picnic','A2','Ответ на приглашение',[
  ['Thanks for inviting me to the picnic on Sunday, Ana!','Ана, спасибо за приглашение на пикник в воскресенье!'],
  ['My parents are moving that day, and I promised to help them from morning until evening.','В этот день мои родители переезжают, и я обещала помогать им с утра до вечера.'],
  ['Please don’t count me in when you buy the food.','Пожалуйста, не учитывай меня, когда будешь покупать еду.'],
  ['You can still use my big picnic blanket.','Но ты всё равно можешь взять моё большое покрывало для пикника.'],
  ['I can bring it to your house on Saturday.','Я могу принести его к тебе домой в субботу.'],
  ['Have a lovely time without me!','Желаю вам отлично провести время без меня!']
 ],[
  ['How should Ana understand the reply?','Her friend is politely saying no.','Her friend wants to come after lunch.','Her friend is asking to change the day.',5,'Пожелание хорошо провести время без неё подтверждает отказ. Суббота относится к передаче покрывала.'],
  ['Why does the writer mention the move?','To explain why Sunday is difficult.','To ask Ana to help her parents.','To suggest a new place to meet.',1,'Обещание помочь родителям занимает весь день и объясняет отказ.'],
  ['What can Ana get before the picnic?','A blanket to sit on.','A basket of food.','A ride to the park.',3,'Подруга предлагает дать покрывало и принести его накануне.']
 ])
 add('lx-draft','B1','Письмо о первом варианте статьи',[
  ['Hi Ben, I enjoyed reading your article about the school garden.','Привет, Бен, мне было интересно читать твою статью о школьном саде.'],
  ['The opening made me want to visit it myself.','После первых строк мне самому захотелось там побывать.'],
  ['You say the new watering system saves a lot of water.','Ты пишешь, что новая система полива экономит много воды.'],
  ['As a reader, I kept wondering how much water the school used before the change.','При чтении у меня всё время возникал вопрос, сколько воды школа расходовала до этого изменения.'],
  ['The caretaker has the figures for both years and is happy to share them.','У завхоза есть данные за оба года, и он охотно ими поделится.'],
  ['A single sentence with those numbers would be enough.','Одного предложения с этими цифрами будет достаточно.'],
  ['Please send me the revised article by Thursday.','Пришли мне исправленную статью не позднее четверга.']
 ],[
  ['What change is the teacher suggesting?','Support the claim with a comparison.','Explain how to install the system.','Describe the garden in more detail.',5,'Преподаватель спрашивает о прежнем расходе и упоминает данные за два года. Сравнение покажет размер экономии.'],
  ['Why does the teacher mention the caretaker?','Ben can get the missing evidence from him.','Ben needs his permission to visit the garden.','He will check the article before Thursday.',4,'У завхоза есть нужные цифры, и он готов их предоставить.'],
  ['What is due by Thursday?','The updated article.','A list of interview questions.','The original water bills.',6,'Срок относится к исправленной статье. Цифры нужны для её доработки.']
 ])
 function recall(slug,items){
  const book=books.find(b=>b.slug===slug)
  book.recall=items.map(([line,answer,why,...indices])=>({
   line,answer,why,quotes:indices.map(i=>book.lines[i][0])
  }))
 }
 recall('lx-platform',[
  ['Почему можно было сесть не в тот поезд?','На третьей платформе стоял поезд с открытыми дверями, но нужный уходил с пятой.','Открытые двери привлекли внимание. Номер платформы для привычного поезда в то утро был другим.',2,3,5],
  ['Какую дорогу подсказала женщина на станции?','Короткий путь по мосту.','Across the bridge указывает, по чему нужно пройти. Достаточно упомянуть мост.',7],
  ['Что изменилось в поведении пассажира после этого случая?','Теперь он сначала читает указатели и только потом спешит к поезду.','В начале он побежал, увидев открытые двери. В конце слово before показывает новый порядок действий.',3,9]
 ])
 recall('lx-coat',[
  ['Почему машинка в кармане показалась странной?','Владелица пальто никогда не носит с собой игрушки.','Для неё такая находка непривычна. Поэтому она вернулась в кинотеатр.',2,3],
  ['Как связаны находка в кармане и поиски женщины у двери?','Похоже, в кармане была та самая машинка, которую женщина искала для сына.','В обоих случаях речь об игрушечной машинке. Принадлежность машинки можно вывести из ситуации.',2,5],
  ['Что значит exchanged coats в этой истории?','Они вернули друг другу пальто, так что у каждой оказалось своё.','Подсказка — после обмена в кармане нашлись знакомые перчатки.',6,7]
 ])
 recall('lx-map',[
  ['Почему во время задания нельзя было подсмотреть в карту Лео?','Ученики сидели спиной друг к другу и не видели карты партнёра.','Back to back описывает, как они сидели. Карту Лео с места напарника не было видно.',3],
  ['Почему название улицы помогало больше, чем слово «банк»?','Улицы на карте были подписаны, а здания — нет.','Банк можно использовать как ориентир, только если понятно, где он находится.',1,4,5],
  ['Что Лео изменил в объяснении и к чему это привело?','Он перешёл на названия улиц, и библиотеку удалось найти с первой попытки.','Instead указывает на замену ориентира. Следующая фраза показывает результат.',6,7]
 ])
 recall('lx-recording',[
  ['Почему попытка говорить быстрее не решила задачу?','Нужно было уложиться в минуту, но при быстрой речи брат терял нить объяснения.','Follow здесь значит понимать ход мысли. Отдельные слова брат слышал.',2,3,4],
  ['Как рисунок помог построить рассказ о растении?','Вместо чтения записей автор показал путь капли от корней до листа.','В центре нового объяснения один процесс. Важно передать, откуда и куда движется вода.',5,6],
  ['Как понять, что последняя версия удалась и по времени, и по смыслу?','Запись короче минуты, а брат смог сам нарисовать путь воды.','Пятьдесят секунд укладываются в лимит. Брат воспроизвёл путь, не подглядывая.',2,7,8]
 ])
 recall('lx-bakery',[
  ['Почему до звонка в коробке уже было больше булочек, чем обычно?','Коллега заранее добавил десять для группы велосипедистов.','Он учёл гостей отеля ещё до того, как рассказчик увидел сообщение.',3,4],
  ['Отель просил ещё двенадцать булочек. Почему в коробку доложили только две?','Из нужных 52 уже упаковали 50. Булочки для велосипедистов входили в общее число.','In all означает «всего». Двенадцать прибавляли к обычному заказу, а не к уже собранному.',1,3,6],
  ['Как новая надпись на коробке поможет избежать такой путаницы?','На ней будет итоговое количество, поэтому одну прибавку не посчитают дважды.','Total задаёт цель для всей коробки. По ней можно проверить уже собранный заказ.',5,6,8]
 ])
 recall('lx-shift',[
  ['Почему про щелчки легко было забыть?','Щелчки были тихими, а потом насос затих.','Went quiet означает, что насос затих. Из этого ещё не следует, что причина исчезла.',2,3],
  ['Как записи помогли понять, что щелчок не был случайным?','После первой записи появились ещё две. Звук повторился ночью.','Несколько наблюдений на одной карточке показали, что шум возвращается.',4,5,6],
  ['Что смены выигрывают в обмен на более долгую передачу дел?','Следующая команда знает о прошлых наблюдениях и может продолжить проверку.','Start from scratch значит начинать с нуля. Короткий журнал сохраняет сведения для следующей смены.',8,9]
 ])
 recall('lx-commute',[
  ['Как поездка в автобусе могла ускориться, а путь до работы — стать дольше?','На автобусе в среднем экономили три минуты, но некоторым приходилось идти до остановки на десять минут дольше.','Среднее по маршруту не даёт точного выигрыша отдельного пассажира. Первый опрос не учитывал пешую часть.',1,4,5],
  ['Что изменилось в оценке маршрута, когда время стали считать от двери до двери?','Большинство всё ещё экономило время, но некоторые короткие поездки стали дольше.','From door to door охватывает весь путь. Стало видно, что выиграли не все.',5,6,7],
  ['Какое решение уже принято и что автор пока не считает доказанным?','Маршрут сохранили и проложили дорожку через парк. Поможет ли она всем, пока неизвестно.','Remains to be seen выражает неопределённость. Это не прогноз провала.',8,9]
 ])
 recall('lx-parcel',[
  ['Какую просьбу можно услышать в словах Анны, хотя она не просит об этом прямо?','Она надеется, что Бен заберёт посылку от двери и подержит у себя.','Анна не может прийти сама. Бен предлагает решение, и её благодарность подтверждает, что он понял намёк.',2,3,4,5],
  ['Зачем Бен просит постучать именно к нему?','После работы Анна сможет забрать посылку у него.','At my place указывает, где будет посылка, а on your way home — когда за ней зайти.',4,6]
 ])
 recall('lx-screening',[
  ['Почему предложение Майи пойти на восемь решает только часть проблемы?','После работы Лео сможет попасть на сеанс, но к концу фильма последний автобус уже уйдёт.','Сопоставь окончание работы, время второго сеанса и расписание автобуса.',1,2,3,5],
  ['Можно ли по слову Great заключить, что билеты уже пора покупать? Объясни.','Нет. Лео нравится идея, но он хочет сначала узнать, сможет ли сестра Майи их отвезти.','Might означает возможность. После but Лео уточняет, какого ответа он ждёт.',6,7]
 ])
 recall('lx-trays',[
  ['Как посетитель может помочь следующему гостю и почему это важно сегодня?','Унести свою посуду на тележку, чтобы стол был чистым. Сегодня в смене меньше людей.','Сопоставь нехватку сотрудников с предложением у выхода.',0,2,3,4],
  ['Как понять, что кафе обращается с просьбой, хотя прямо не приказывает?','Кафе подсказывает, куда поставить посуду, и заранее благодарит за помощь.','Обрати внимание на can и благодарность в конце.',3,4]
 ])
 recall('lx-picnic',[
  ['На какую помощь Ана может рассчитывать, хотя подруга не придёт?','Подруга может заранее принести покрывало.','Слово it связывает предложение помощи с конкретной вещью.',3,4],
  ['Почему упоминание субботы не означает перенос пикника?','В субботу подруга предлагает только передать покрывало, а друзьям желает хорошо провести время без неё.','Раздели передачу вещи и участие в пикнике.',4,5]
 ])
 recall('lx-draft',[
  ['Как Бен может сделать вывод об экономии убедительнее без большого нового раздела?','Узнать расход воды до и после смены системы и сравнить цифры в одной фразе.','Свяжи вопрос читателя с предложенным объёмом правки.',3,4,5],
  ['Почему похвалу в начале нельзя принять за окончательное одобрение статьи?','Начало понравилось, но преподаватель ждёт версию с уточнением.','Сравни оценку вступления с последней просьбой.',1,6]
 ])
 function forText(text){
  if(!text||text.length>2000)return null
  const k=key(text)
  return books.find(book=>key(book.text)===k)||null
 }
 function translation(text){
  if(!text||text.length>2000)return ''
  const direct=translations.get(key(text))
  if(direct)return direct
  const parts=splitSentences(text).map(s=>translations.get(key(s)))
  return parts.length&&parts.every(Boolean)?parts.join(' '):''
 }
 function openBook(book){
  const known=[...S.lessons].find(([,l])=>forText(l.text)===book)
  let id=known?.[0]||book.slug
  if(!known){
   if(S.lessons.has(id))id=book.slug+'-'+Date.now().toString(36)
   putLesson(id,{title:book.title,text:book.text,created:Date.now()})
  }
  openLesson(id)
 }
 function mount(){
  const drawer=document.createElement('details');drawer.className='storyShelf panel';drawer.id='stories'
  drawer.innerHTML='<summary><b>Тексты с переводом</b><span>'+books.length+' историй · A1–B2</span></summary><p class="small muted">Уровни указаны примерно. Параллельный перевод, озвучка и вопросы к рассказу. Нажми на название, чтобы открыть текст в своей библиотеке.</p>'
  for(const book of books){
   const row=document.createElement('button')
   row.className='storyLink';row.dataset.story=book.slug
   row.innerHTML='<span>'+book.level+'</span><b>'+esc(book.title)+'</b>'+glyph('arrow')
   row.onclick=()=>openBook(book)
   drawer.append(row)
  }
  $('#view .row').after(drawer)
 }
 return {books,forText,translation,mount,openBook}
})()
