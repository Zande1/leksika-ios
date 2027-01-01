// Stable ids, additional practice only. Existing steps and saved sessions keep their ids.
const articleHint='Произнеси слово сразу после пропуска. Какой звук слышен первым?'
const banForms="mustn't|must not|can't|cannot|may not|are not allowed to|aren't allowed to|are not permitted to"
const optionalForms="don't have to|do not have to|don't need to|do not need to|needn't|need not|are not required to|aren't required to|are not obliged to|haven't got to|have not got to"
const ruleHint='Что произойдёт, если человек всё-таки это сделает? Нарушит ли он правило?'
const roleHint='Представь ответ с именем вместо неизвестного человека. Кто выполняет действие?'
const clinicDrills={
 'if1.c':[
  ['Планируете пикник во дворе. По прогнозу дождь маловероятен, но нужен запасной план. Впиши начало с союзом и словами it / rain.\n___, we’ll move the tables inside.',
   'If it rains|If it starts to rain|If it starts raining','gap','Говорящий ждёт дождя или просто готов к нему?',
   'If it rains вводит условие запасного плана. When it rains прозвучит так, будто дождя уже ждут. Для будущего условия здесь достаточно rains.'],
  ['Потеряна синяя папка. Неизвестно, в офисе ли она вообще. Попроси коллегу сообщить о находке. Дополни просьбу с помощью you / find / it.\nPlease let me know ___.',
   'if you find it|if you happen to find it|if you do find it','gap','Можно ли заранее рассчитывать на находку?',
   'If you find it оставляет открытой возможность, что папки в офисе нет. When you find it звучит так, будто коллега обязательно её найдёт.'],
  ['Урок уже идёт и заканчивается в три. Ты обещаешь другу прислать конспект после урока. Укажи момент отправки словами the lesson / end.\nI’ll send you my notes ___.',
   'when the lesson ends|once the lesson ends|as soon as the lesson ends|after the lesson ends|when the lesson has ended|once the lesson has ended|after the lesson has ended|as soon as the lesson has ended','gap','Речь о возможной отмене или о порядке событий?',
   'When the lesson ends указывает момент отправки. If поставило бы под сомнение само окончание урока. Once подчёркивает завершение, а as soon as добавляет значение «сразу же».']],

 'q2.a':[
 ['Вчера на переезде Миа получила помощь. Спроси по-английски «Кто помог Мие?» Используй help и Mia.',
  'Who helped Mia?','tr',roleHint,'Who helped Mia? Неизвестно, кто помог. Who занимает место этого человека. В обычном вопросе прошедшее время выражает helped. Вопрос Who did Mia help? означал бы, что помогала сама Миа.'],
 ['Том регулярно получает письма от одного человека. Спроси «Кто пишет Тому?» Используй email как глагол и имя Tom.',
  'Who emails Tom?|Who e-mails Tom?','tr',roleHint,'Who emails Tom? Ищем отправителя. Who стоит на его месте, поэтому в обычном вопросе у emails есть окончание -s. Том получает письма.']],
 'q2.b':[
 ['Вчера на переезде Миа помогла одному из соседей. Спроси «Кому помогла Миа?» Используй help и Mia.',
  'Who did Mia help?|Whom did Mia help?','tr',roleHint,'Who did Mia help? Помогала Миа, а узнать нужно имя соседа. После who ставим did, затем Mia и help. Прошедшее время уже выражено в did.'],
 ['Том регулярно отправляет письма одному человеку. Спроси «Кому пишет Том?» Используй email как глагол и имя Tom.',
  'Who does Tom email?|Whom does Tom email?|Who does Tom e-mail?|Whom does Tom e-mail?','tr',roleHint,'Who does Tom email? Пишет Том. Ищем получателя, поэтому после who идут does и Tom. После does нужна форма email без -s. Who emails Tom? меняет отправителя и получателя местами.']],
 'must.c':[
 ["В лагере. Передай правило отрицательной фразой. We serve lunch here, but you can bring your own if you like. You ___ bring your own lunch.",optionalForms,'gap',ruleHint,
  "You don't have to bring your own lunch. В лагере кормят, но свой обед разрешён. Mustn't означало бы, что его приносить запрещено."],
 ["На экзамене. Передай правило отрицательной фразой. All calculators must stay in your bags. You ___ use a calculator during the test.",banForms,'gap',ruleHint,
  "You mustn't use a calculator. Его нельзя доставать даже по желанию. Don't have to оставило бы ученику выбор."],
 ["В кафе. Передай правило отрицательной фразой. The sign says 'No outside food'. You ___ bring your own lunch.",banForms,'gap',ruleHint,
  "You mustn't bring your own lunch. Табличка запрещает еду извне. Don't need to означало бы, что можно принести обед, если хочется."],
 ["На уроке. Передай правило отрицательной фразой. You can do the sums on paper or use a calculator. Both ways are fine. You ___ use a calculator.",optionalForms,'gap',ruleHint,
  "You don't have to use a calculator. Можно считать на бумаге, но и калькулятор разрешён. Can't исключило бы один из двух способов."]],
 'art.a':[
 ['My sister studies at ___ university in Leeds. (Один из нескольких вузов.)','a','gap',articleHint,'University начинается с /juː/. Сначала слышен согласный /j/, как «й» в «йога». Поэтому a university.'],
 ['A map is ___ useful tool for a walk in the hills.','a','gap',articleHint,'Useful начинается с /juː/, как you. Первый звук /j/ — согласный, поэтому a useful tool.'],
 ['Mia has ___ unusual name.','an','gap',articleHint,'В unusual сразу слышен гласный /ʌ/. Поэтому an unusual name. Слушай первое слово после артикля, даже если это прилагательное.'],
 ['My uncle is ___ artist. (Назови профессию.)','an','gap',articleHint,'В artist первый звук гласный /ɑː/, поэтому an artist.'],
 ['We need ___ hotel for one night. (Подойдёт любой.)','a','gap',articleHint,'В hotel слышен согласный /h/, поэтому a hotel. В hour и honest буква h не читается, поэтому an hour и an honest person.']],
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
 'soneither.d':[['“I can’t swim.” — “But I ___!” (can / can’t)','can'],
  ['Друг любит ранние рейсы, а ты нет. Ответь кратко от первого лица, не повторяя основной глагол.\n“I like early flights.” — “Really? ___. I prefer flying in the evening.”',
   "I don’t|I do not",'gap','Каким глаголом ты задал бы вопрос о таком предпочтении?',
   'I don’t заменяет I don’t like early flights. С like нужен do. Ответ I do означал бы, что тебе тоже нравятся ранние рейсы.'],
  ['Коллега уже готов к видеозвонку, а ты ещё нет. Скажи это коротко от первого лица без слова ready.\n“I’m ready for the call.” — “___. My camera still isn’t working.”',
   "I’m not|I am not|I’m not yet|I am not yet|I’m still not|I am still not",'gap','Вспомни полную фразу о своей готовности. Какой глагол останется без прилагательного?',
   'I’m not — короткая форма I am not ready. Готовность описываем через be, поэтому I don’t здесь не подходит.']],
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
// Append only: the position within each rule is part of the saved ID.
const tenseContexts=[
 ['pcps.a','Keep your voice down. The baby ___ in the next room. (sleep)','is sleeping','Зачем сейчас просят говорить тише?','Просьба говорить тише связана с тем, что ребёнок спит прямо сейчас. Для процесса нужен is sleeping.'],
 ['pcps.a','Please hold the ladder steady. I ___ down now. (come)','am coming','Когда нужно держать лестницу?','Человек уже спускается и просит держать лестницу. I am coming down описывает движение в этот момент.'],
 ['pcps.b','Our library has a fixed weekly routine. Every Monday a van ___ books to the village school. (take)','takes','Что известно о графике библиотеки?','Это постоянный маршрут по понедельникам. В Present Simple после a van получаем takes.'],
 ['pcps.c','Thanks for drawing the route. Now I ___ where the two paths meet. (know)','know','Что изменилось после рисунка?','Теперь я знаю место встречи троп. Know обозначает состояние, поэтому даже со словом now здесь нужен Present Simple.'],
 ['pp2.a','The shop is closed for good. It ___ its last bicycle in June last year. (sell)','sold','Где во времени находится последняя продажа?','Продажа произошла в июне прошлого года. Это законченный период, поэтому нужен Past Simple, sell → sold.'],
 ['pp2.a','I still use this camera. My aunt ___ it to me on my tenth birthday. (give)','gave','К какому событию относится пропуск?','Камерой пользуются до сих пор, но подарок получили в конкретный день в прошлом. Give в Past Simple превращается в gave.'],
 ['pp2.b','I am still on my first trip abroad. This is the first time I ___ a border by train. (cross)','have crossed','Чей опыт описывает второе предложение?','This is the first time подводит итог опыту до настоящего момента. После I ставим have crossed.'],
 ['pp2.b','The festival is still running. Three local bands ___ on the main stage since the festival opened. (perform)','have performed','Завершился ли весь фестиваль?','Since the festival opened задаёт период от открытия до настоящего момента. С three local bands нужна форма have performed.'],
 ['pastcs.a','I started painting the gate at two and finished at four. When you called at three, I ___ the gate. (paint)','was painting','Сопоставь время звонка с началом и концом работы.','Звонок в три застал меня за покраской между двумя и четырьмя. Процесс в этот момент передаёт was painting.'],
 ['pastcs.a','The twins slept from nine last night until seven this morning. Both children ___ peacefully when I checked on them at midnight. (sleep)','were sleeping','Когда прозвучал сигнал относительно сна?','Полночь пришлась на середину сна. Фон передаём через Past Continuous, а с both children ставим were sleeping.'],
 ['pastcs.b','The door was locked. Eva took out her key, ___ the door and went inside. (unlock)','unlocked','В каком порядке Ева действовала?','Ева достала ключ, отперла дверь и вошла. Три завершённых действия идут подряд, поэтому между took и went ставим unlocked.'],
 ['pastcs.b','We needed a copy for our records. I scanned the letter, ___ the original in an envelope and sealed it. (put)','put','Что произошло между сканированием и запечатыванием конверта?','Письмо положили в конверт до того, как его запечатали. Здесь последовательность событий в Past Simple. У put форма не меняется.'],
 ['forsince.d','You and Ben met at school and are still friends. How long ___ each other? (you / know)','have you known','Дружба закончилась или продолжается?','Знакомство продолжается до сих пор. В вопросе о длительности ставим have перед you, затем третью форму глагола. Получается have you known.'],
 ['forsince.d','You still have the violin I saw at your house. How long ___ it? (you / own)','have you owned','Кому сейчас принадлежит скрипка?','Скрипка всё ещё принадлежит собеседнику. Спрашиваем о длительности владения до настоящего момента, поэтому have you owned.'],
 // Negatives: include the subject in the gap so either contraction fits.
 ['pcps.c','No more soup, thanks. ___ hungry. (I / not)','I am not','Какую часть речи ты видишь после пропуска?','Hungry — прилагательное. Чтобы сказать «я не голоден», нужна связка am с not: I am not hungry. После don’t нужен глагол.'],
 ['pcps.b','I’m a vegetarian. ___ meat. (I / not / eat)','I do not eat','Это обычное правило питания или описание одного обеда?','Речь о постоянной привычке. Eat — глагол, поэтому I do not eat или I don’t eat. В сочетании I am not eat после am стоит неверная форма.'],
 ['pcps.a','I’m on a ten-minute break. ___ right now. (I / not / work)','I am not working','Что происходит в эти десять минут?','Работа прервалась на десять минут. Отрицаем процесс: I am not working. I don’t work обычно описывает мой график или отсутствие работы вообще.'],
 ['pcps.b','Mia walks to school every day. ___ the bus. (she / not / take)','She does not take','Вспомни, как Миа обычно добирается до школы.','Миа обычно ходит пешком. С she нужно she does not take. В does уже выражено третье лицо, поэтому после doesn’t ставим take, а не takes.'],
 ['pcps.a','Look at Ben. ___ his bike right now. He’s pushing it. (he / not / ride)','He is not riding','Что Бен делает на твоих глазах?','Сейчас Бен катит велосипед рядом с собой. He is not riding описывает этот момент. He doesn’t ride означало бы, что он обычно не ездит.'],
 ['pcps.c','Mia can still play after the long walk. ___ tired. (she / not)','She is not','Что слово tired говорит о Миа?','Tired описывает состояние. С she нужна связка is: she is not tired. Можно сократить двумя способами: she isn’t tired или she’s not tired.'],
]
for(const [key,q,a,hint,why] of tenseContexts)(clinicDrills[key]??=[]).push([q,a,'gap',hint,why])
// Each exchange must stand alone when the course shuffles or reviews a single rule.
const exchanges=[
 // Collect a parcel for a neighbour.
 ['indq.b','I need to pick up a parcel for my neighbour.','Do you know where she ___? (live)','lives','Адрес спрашивают напрямую или уточняют, известен ли он собеседнику?','После Do you know идёт сообщение о месте жительства. Поэтому where she lives, без второго does.'],
 ['requests.b','We need your neighbour’s permission.','___ I show you a text from her? (Можно мне…?)','Can|Could|May|Might','Кто собирается показать сообщение?','Разрешение нужно самому говорящему. Can I и Could I обычны в разговоре, May I и Might I формальнее.'],
 ['if1.a','What if my neighbour misses your call?','If she ___, we’ll try again in ten minutes. (not answer)',"does not answer|doesn't answer",'Звонок ещё впереди. Какая часть реплики описывает условие?','Если соседка не ответит, мы перезвоним. В условии с if достаточно doesn’t answer, а будущее действие уже выражено через we’ll.'],
 // Catch up after missing a class.
 ['indq.c','You missed the last class, didn’t you?','Yes. Do you know ___ we have to hand in the report today? (нужно ли)','if|whether','Можно ли ответить на вопрос о сроке одним словом «да» или «нет»?','Уточняем, нужно ли сдавать отчёт именно сегодня. Внутри вопроса русскому «ли» соответствуют if и whether.'],
 ['requests.a','I took notes during the lecture.','___ you send me a photo of them, please? (просьба)','Could|Can|Would|Will','Кто может отправить фотографию?','Собеседника просят о действии. После Could you или Would you ставим send без to. Can you и Will you тоже возможны.'],
 ['pass.b','Why can’t I find last week’s lecture online?','It ___ because the microphone was broken. (not record)',"was not recorded|wasn't recorded|did not get recorded|didn't get recorded",'Говорят о том, кто записывал лекцию, или о том, что случилось с записью?','Лекцию не записали на прошлой неделе. В центре внимания сама лекция, поэтому It wasn’t recorded.'],
 // Arrange a delivery to a shop.
 ['indq.a','The driver is waiting outside the shop.','Can you tell me where ___? (the loading bay / be)','the loading bay is','Вопрос уже начался с Can you tell me. Что идёт после where?','Внутри просьбы назвать место порядок слов прямой. Сначала the loading bay, затем is.'],
 ['pass.a','Can I leave these boxes at the front desk?','No, all deliveries ___ at the back of the shop. (check in)','are checked in|get checked in','Это разовая договорённость или обычный порядок приёмки?','Сотрудники регистрируют поставки у заднего входа. Важны поставки, а не имя сотрудника. С all deliveries получаем are checked in. В разговоре возможно и get checked in.'],
 ['if1.a','The driver needs a signature. What if nobody is at the desk?','If nobody ___ there, I’ll sign for the boxes myself. (be)','is','Сколько людей обозначает nobody с точки зрения согласования?','В условии о возможной ситуации используем is. Слово nobody согласуется с глаголом в единственном числе.'],
 // Book a room for a community workshop.
 ['requests.c','We still need a room for the workshop.','Would you like me ___ the community centre? (call)','to call','Кто предлагает взять звонок на себя?','Звонить будет тот, кто предлагает помощь. После Would you like me нужен инфинитив с to, поэтому to call.'],
 ['indq.b','We’re expecting thirty people at the workshop.','Do you know how many people the room ___? (hold)','holds','Что выясняют о самом зале?','Спрашивают о вместимости зала. После Do you know сохраняем порядок the room holds. Окончание -s относится к room, а не к people.'],
 ['if1.b','Thirty people signed up, but the smaller room only seats twenty.','If everyone comes, ___ a bigger room. (нам понадобится, we / need)',"we will need|we shall need|we are going to need|we need",'Сравни число мест с числом гостей. Что из этого следует?','We will need или we are going to need передаёт будущую необходимость. We need описывает уже понятную потребность. We shall need звучит формальнее.']
]
for(const [key,a,b,answers,hint,why] of exchanges)
 (clinicDrills[key]??=[]).push(['A: '+a+'\nB: '+b,answers,'gap',hint,why])
// Keep the prompt and short reply together. Append after existing IDs.
const questionPairs=[
 ['pcps.c','После прогулки. «Ты устал?» — «Нет». (tired)','Are you tired? No, I am not.',
  'Что описывает tired? Кто отвечает на вопрос?','Tired — прилагательное. Выносим are перед you. В ответе собеседник говорит о себе: No, I’m not. После do нужен глагол.'],
 ['pcps.b','Обычный график. «Ты работаешь каждый день?» — «Да». (work, every day)','Do you work every day? Yes, I do.|Do you work each day? Yes, I do.',
  'Речь о графике или об этой минуте?','Спрашиваем о привычке. Перед you ставим do, затем work. В ответе повторяем do: Yes, I do. Сочетание are you work неверно.'],
 ['pcps.a','За дверью шум. «Он сейчас готовит?» — «Нет». (cook, now)','Is he cooking now? No, he is not.|Is he cooking right now? No, he is not.|Is he cooking at the moment? No, he is not.',
  'Что хотят выяснить за дверью именно в эту минуту?','Речь о процессе. С he ставим is перед подлежащим и добавляем -ing к cook. В ответе No, he isn’t. Does he cook? спрашивает о привычке.'],
 ['pcps.b','Выбираем подарок. «Ей нравится джаз?» — «Нет». (like, jazz)','Does she like jazz? No, she does not.',
  'Где в вопросе уже выражено третье лицо?','Like здесь означает предпочтение. С she вопрос начинается с does. После него нужно like без -s. В ответе тоже нужен does: No, she doesn’t.'],
 ['pcps.c','У входа в класс. «Я опоздал?» — «Нет». Используй late и спроси о ситуации сейчас.','Am I late? No, you are not.',
  'Как меняется лицо, когда собеседник отвечает тебе?','Late описывает состояние. С I ставим am в начало: Am I late? Собеседник обращается к тебе, поэтому отвечает No, you aren’t.'],
 ['pcps.a','Звонок другу. «Ты сейчас за рулём?» — «Нет». (drive, now)','Are you driving now? No, I am not.|Are you driving right now? No, I am not.|Are you driving at the moment? No, I am not.',
  'Важно, умеет ли друг водить, или чем он занят в момент звонка?','Вопрос о процессе сейчас. Перед you ставим are, а drive превращается в driving. Отвечающий говорит о себе: No, I’m not.'],
 ['pcps.b','Составляете обычный график. Спроси о коллеге «Она обычно работает по ночам?» — «Да». (she, usually, work)',
  'Does she usually work nights? Yes, she does.|Does she usually work at night? Yes, she does.|Does she usually work night shifts? Yes, she does.|Does she usually work during the night? Yes, she does.',
  'Речь об обычном графике или разовой замене?','Does she usually work nights? Спрашиваем об обычном графике. После does нужен work без -s. В кратком ответе повторяем does.'],
 ['pcps.a','Коллега временно заменяет ночного охранника. Уточни, продолжается ли замена. «Она всё ещё работает по ночам?» — «Да». (she, still, work)',
  'Is she still working nights? Yes, she is.|Does she still work nights? Yes, she does.|Does she still work at night? Yes, she does.|Does she still work night shifts? Yes, she does.|Does she still work during the night? Yes, she does.|Is she still working at night? Yes, she is.|Is she still working night shifts? Yes, she is.|Is she still working during the night? Yes, she is.',
  'Тебе нужен обычный график или ход временной замены?','Is she still working nights? Замена продолжается в этот период, даже если сейчас день. Does she still work nights? тоже возможно в разговоре, когда уточняют график.'],
 ['pcps.c','Перед презентацией спроси о двух студентах «Они готовы?» — «Да». Используй they и ready.',
  'Are they ready? Yes, they are.',
  'Какое слово описывает состояние студентов?','Ready — прилагательное. В вопросе are стоит перед they. Do they ready? неверно. Are they getting ready? означает, что они ещё готовятся.'],
 ['pcps.a','Ты слышишь голоса за дверью. «Они ещё репетируют?» — «Нет». (they, still, rehearse)',
  'Are they still rehearsing? No, they are not.',
  'Что ты хочешь узнать о репетиции за дверью?','Are they still rehearsing? Речь о процессе, который мог уже закончиться. Do they rehearse? спрашивает, репетируют ли они вообще. В ответе нужно aren’t, а не don’t.'],
 ['pcps.c','У двери магазина горит свет. Спроси продавца «Вы ещё открыты?» — «Да». Используй you и still open. Ответь за весь магазин от лица we.',
  'Are you still open? Yes, we are.',
  'Тебе нужны часы работы или возможность войти прямо сейчас?','Are you still open? Open здесь означает «открыты». Do you open? спрашивает о действии, например о времени открытия. За магазин отвечают Yes, we are.']
]
for(const [key,q,a,hint,why] of questionPairs)
 clinicDrills[key].push(['Напиши вопрос и краткий ответ целиком. '+q,a,'tr',hint,why,true])
// These gaps test the choice of auxiliary, not just the tense of the verb.
const negativeGaps=new Set(['a.3','a.4','b.2','b.3','c.2','c.3'].map(k=>'clinic.pcps.'+k))
const linkHint='Что сообщает вторая часть? Она объясняет первую, показывает итог или меняет ожидание?'
const linkCases=[
 ['c','На работе. Коллега спрашивает, почему ты не отправил отчёт утром.','I waited until noon to send the report ___ the figures weren’t ready.','because|as|since',
  'Because вводит причину ожидания. Цифры ещё не были готовы. С so вышло бы, что цифры не были готовы из-за твоего ожидания.'],
 ['d','На работе. Объясни, как задержка с цифрами повлияла на твои действия.','The figures weren’t ready, ___ I waited until noon to send the report.','so|and so|and that’s why|which is why',
  'So вводит результат. Сначала не хватало цифр, поэтому пришлось ждать. Because поменяло бы причину и результат местами.'],
 ['a','Поездка. Ты рассчитывал сэкономить время на такси, но это не помогло. Начни с факта, который делает итог неожиданным.','___ we took a taxi, we still missed the train.','although|though|even though',
  'Although показывает, почему опоздание неожиданно. После запятой сразу идёт we. Второе but здесь не нужно.'],
 ['d','Поездка. Ожидали успеть на поезд. Передай контраст двумя равноправными частями, без перестановки слов.','We took a taxi, ___ we still missed the train.','but|yet|and yet|but even so',
  'But соединяет две самостоятельные части. Можно и yet. С although в начале пришлось бы убрать связку после запятой.'],
 ['c','Учёба. Преподаватель спрашивает, зачем ты пересмотрел запись занятия.','I watched the lesson again ___ I couldn’t follow the last example.','because|as|since',
  'Because объясняет, что побудило тебя пересмотреть урок. So означало бы, что именно повторный просмотр помешал понять пример.'],
 ['d','Дома. Ты не мог открыть дверь и решил попросить помощи.','My key wouldn’t turn, ___ I called the landlord.','so|and so|and that’s why|which is why',
  'So связывает проблему с решением. Сначала ключ не поворачивался, затем ты позвонил хозяину. Because сделало бы звонок причиной неполадки.']
]
for(const [rule,scene,line,answers,why] of linkCases){
 (clinicDrills['link.'+rule]??=[]).push([scene+' Впиши одну связку из урока, сохранив порядок слов.\n'+line,answers,'gap',linkHint,why])
}
clinicDrills['pcps.c'].push(
 ['The report says we sold 500 tickets for one show, but the hall only seats 80. ___ that number is right. (I / not / believe)',
  "I do not believe|I don't believe",'gap','Ты выражаешь мнение о цифре или описываешь действие в процессе?',
  'I do not believe или I don’t believe выражает сомнение. Believe уже глагол, поэтому am not believe здесь не подходит.'],
 ['Maya just moved in. ___ the door code yet. Can you let her in? (she / not / know)',
  "She does not know|She doesn't know",'gap','Кто пока не знает код? Где нужно показать третье лицо?',
  'She does not know или She doesn’t know. У Майи пока нет этой информации. Третье лицо уже выражено в does, поэтому know без -s.'],
 ['Could you show us how to set the timer? ___ the instructions on the box. (we / not / understand)',
  "We do not understand|We don't understand",'gap','Почему вы просите показать, как настроить таймер?',
  'We do not understand или We don’t understand. Речь о том, что инструкция непонятна. С we нужен do, а не are перед understand.']
)
for(const [rule,scene,line,answers,hint,why] of [
 ['a','Передай смысл «ещё есть несколько свободных мест» с акцентом на то, что места есть.','There are ___ seats left, so the three of us can still travel together.','a few|several|some','Места можно пересчитать. Их хватает или нет?','A few seats — несколько мест есть. Few смещает акцент на то, как мало мест осталось, даже если их хватает.'],
 ['c','Передай смысл «записалось слишком мало учеников» с акцентом на нехватке.','___ students signed up, so the school cancelled the course.','Few|Very few|Too few|So few|Hardly any|Almost no|Not enough|Not many|Barely any|Only a few','Что объясняет отмену курса?','Few students — мало учеников. A few сообщило бы, что несколько человек записались, без акцента на нехватке.'],
 ['b','Передай смысл «у меня ещё есть немного денег» с акцентом на том, что кое-что осталось.','I have ___ money left, enough to buy Mum a book.','a little|a bit of|a little bit of|some|a small amount of','Можно ли пересчитать money так же, как монеты?','A little money — немного денег есть, на книгу хватает. Little подчёркивает нехватку. Считать можно монеты, а money неисчисляемое.']
]){
 clinicDrills['afew.'+rule]=[[scene+' Впиши слово или выражение количества.\n'+line,answers,'gap',hint,why]]
}
clinicDrills['afew.c'].push([
 'Передай смысл «у нас осталось слишком мало денег» с акцентом на нехватке. Впиши слово или выражение количества.\nWe have ___ money left, so we can’t afford to fix the car this month.',
 'little|very little|too little|so little|hardly any|almost no|not enough|not much|only a little|barely any','gap','Что нужно подчеркнуть — наличие денег или их нехватку?',
 'Too little money — денег недостаточно. Little тоже подчёркивает нехватку. A little грамматически возможно даже при отказе от ремонта, но означает «немного есть». Only a little — «всего немного», с акцентом на нехватке.'
])
for(const [key,rows] of Object.entries(clinicDrills)){
 const [u,rule]=key.split('.'),unit=UNIT(u)
 rows.forEach(([q,a,t='gap',contextHint,contextWhy,pair],i)=>{
  const id='clinic.'+key+'.'+i,it={id,u,t,q,ans:a.split('|'),strict:true,rule,extra:[]}
  if(!unit.rules[rule]||ITEMS.has(id))throw Error(key)
  if(pair)it.questionPair=true
  if(negativeGaps.has(id))it.negativeGap=true
  if(contextHint)Object.assign(it,{contextHint,contextWhy})
  ITEMS.set(id,it);unit.list.push(it);unit.steps.at(-1).push(id);NPRACT++
 })
}
// Ever since emphasises the same starting point. Keep since as the model answer.
for(const n of [6,13,27,31,39])ITEMS.get("forsince."+n).ans.push("ever since")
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
 ps2:[
 'I’m not hungry. / I don’t eat meat. / I’m not eating now.',
 'Hungry — прилагательное: нужна связка am. Eat — глагол: для обычного действия ставим don’t или doesn’t перед начальной формой. Если речь о процессе сейчас, ставим am, is или are + not перед формой на -ing.',
 'Сравни: она не голодна, она не ест мясо, она сейчас не ест.'
],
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
const usesAnswerOptions=mode=>mode==='mc'||mode==='build'
function noteAttempt(s,r){
 const st=s.state,it=st.it
 if(!trackable(it)||s.tried.has(st.base.id)||r.res==='typo')return
 const db=clinicHistory(),key=skillKey(it),hist=db[key]||[],day=dayKey()
 if(hist.some(x=>x.day===day&&x.id===it.id&&x.result!=='prior'))return
 st.clinicUndo={key,hist}
 const result=st.helped?'help':r.res==='bad'?'miss':usesAnswerOptions(st.mode)?'pick':'produce'
 const entry={id:it.id,day,result,cause:result==='miss'?st.cause:undefined}
 // The scheduler advances the deadline immediately after this first attempt.
 if(result==='produce'&&(linkFocus(it.id)||negativeFocus(it.id))&&st.base.id===it.id&&S.items[it.id]?.d<=day)entry.due=true
 db[key]=[...hist.filter(x=>x.result!=='prior'),entry].slice(-10)
}
function undoClinic(st){
 if(st.clinicUndo){const {key,hist}=st.clinicUndo;clinicHistory()[key]=hist;delete st.clinicUndo}
}
function clinicRanks(only){
 const out=[],today=dayKey(),db=clinicHistory()
 for(const [key,hist] of (only?[[only,db[only]||[]]]:Object.entries(db))){
  if(!Array.isArray(hist))continue
  const h=hist.filter(x=>x&&typeof x.day==='string'&&ITEMS.has(x.id)&&skillKey(ITEMS.get(x.id))===key)
  for(const signal of practiceSignals(h,today)){
   const it=ITEMS.get(signal.id)
   out.push({...signal,key,it,u:UNIT(it.u)})
  }
 }
 return out.sort((a,b)=>b.score-a.score||b.h.at(-1).day.localeCompare(a.h.at(-1).day))
}
const focused=it=>linkFocus(it?.id)||(it?.negativeGap?'negativeGap':it?.questionPair?'questionPair':'')
function clinicQueue(rows,limit=8,exclude=new Set()){
 const pools=rows.slice(0,3).map(row=>{
  const subtype=focused(row.it)
  // Keep the dedicated two-item gap pairs intact. Broader rules can borrow matching prompts.
  const targets=!subtype&&Object.hasOwn(negativeTargets,row.cause)&&negativeTargets[row.cause]
  const pool=targets?shuffle(targets.filter(id=>!exclude.has(id)).map(id=>ITEMS.get(id))):shuffle(row.u.list.filter(it=>(subtype?focused(it)===subtype:!linkFocus(it.id))&&skillKey(it)===row.key&&trackable(it)&&!it.test&&!exclude.has(it.id)))
  const rank=it=>(row.h.some(x=>x.id===it.id)?10:0)+(S.items[it.id]?2:0)+(usesAnswerOptions(it.t)?3:0)
  return pool.sort((a,b)=>rank(a)-rank(b))
 })
 const q=[]
 while(q.length<limit&&pools.some(p=>p.length)){
  for(const p of pools)if(p.length&&q.length<limit){
   const j=p.findIndex(it=>!q.some(x=>x.t===it.t&&x.u===it.u&&x.rule===it.rule)&&!S.items[it.id]&&!usesAnswerOptions(it.t))
   const next=p.splice(Math.max(0,j),1)[0]
   if(!q.includes(next))q.push(next)
  }
 }
 return q.map(it=>it.id)
}
// Prefer a new production prompt for each rule before recognition or repeats.
function targetedDrill(rows,exclude=new Set()){
 const checkpoint=clinicCheckpoint()
 if(checkpoint)return startSession({kind:'clinic',q:checkpoint.q,resume:checkpoint})
 const avoid=new Set(exclude)
 for(const row of rows.slice(0,3))if(!focused(row.it))for(const x of row.h)avoid.add(x.id)
 let q=clinicQueue(rows,18,avoid)
 if(!q.length)q=clinicQueue(rows,18,exclude)
 const production=q.filter(id=>!usesAnswerOptions(ITEMS.get(id).t))
 const chosen=(production.length?production:q).slice(0,5)
 if(chosen.length)return startSession({kind:'clinic',q:chosen})
 go('review')
}
function clinicCheckpoint(){
 const c=S.clinicRun
 if(!c||!Array.isArray(c.q)||!Number.isInteger(c.i)||c.i<0||(c.i===0&&c.helpedId!==c.q[0])||c.i>=c.q.length)return null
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
   wrap.innerHTML='<div class="small muted">'+info+(row.n?' · ошибок '+row.miss+' из '+row.n:'')+'</div><b>'+esc(row.u.en)+'</b><div>'+esc(linkFocus(row.it.id)?row.it.contextHint:row.u.rules[row.it.rule][S.lang]||row.u.rules[row.it.rule].ru)+'</div>'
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
 if(home)$('.courseTools').after(box)
 else if(stats)$('#view').prepend(box)
 else{
  box.querySelector('.clinicTag').textContent='Моя грамматика · по желанию'
  $('#view').append(box)
 }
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
