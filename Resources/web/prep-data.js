// Keys and row order form the review identifiers. Append new examples at the end of each set.
const PrepGroups = [
['when','A1','Время','in · on · at','От периода к точному времени',
 'In задаёт период, on выделяет день или дату, at обозначает момент. Запомни исключения at night и at noon. Если к части дня добавили конкретный день, используй on.',
`I was born _ April.|Я родился в апреле.|in|on,at|April — месяц. Для месяца без даты нужен in.
The train leaves _ six fifteen.|Поезд отправляется в 6:15.|at|in,on|Точное время — точка на часах. Скажи at six fifteen.
We have English _ Mondays.|У нас английский по понедельникам.|on|in,at|Даже если действие повторяется каждую неделю, перед днём недели ставим on.
My sister arrived _ 12 May.|Моя сестра приехала 12 мая.|on|at,in|Число превратило название месяца в конкретную дату.
I go running _ the morning.|Я бегаю по утрам.|in|on,at|Для утреннего периода без названия дня подходит in the morning.
We met _ Friday morning.|Мы встретились в пятницу утром.|on|at,in|Есть конкретный день недели, поэтому on Friday morning.
The streets are quiet _ night.|По ночам на улицах тихо.|at|on,in|Устойчивое сочетание at night описывает ночное время вообще.
The house was built _ 2012.|Дом построили в 2012 году.|in|on,at|Год задаёт период. Сравни in 2012 и on 12 May 2012.
Let's meet _ noon.|Давай встретимся в полдень.|at|on,in|Полдень — конкретный момент.
The trees turn yellow _ autumn.|Осенью деревья желтеют.|in|at,on|Времена года употребляются с in.`],
['where','A1','Место','in · on · at','Внутри, на поверхности или в точке',
 'In показывает границы пространства. On нужен, когда важна поверхность. At отмечает место встречи или занятия. At the station говорит, где встретиться, in the station уточняет, что человек внутри.',
`There are two coins _ my pocket.|У меня в кармане две монеты.|in|on,at|Карман окружает монеты. Здесь важно, что они внутри.
A picture is hanging _ the wall.|На стене висит картина.|on|in,at|Картина прикреплена к поверхности стены.
Meet me _ the bus stop.|Встреть меня на остановке.|at|in,to|Остановка служит ориентиром для встречи.
My grandparents live _ Madrid.|Мои бабушка и дедушка живут в Мадриде.|in|at,on|Города и страны представляем как территории с границами.
Our office is _ the third floor.|Наш офис на третьем этаже.|on|in,at|С этажами употребляется on. Сравни in the building.
I'm waiting _ the entrance.|Я жду у входа.|at|to,into|Вход — точка встречи, движения внутрь нет.
There is milk _ the glass.|В стакане есть молоко.|in|at,onto|Молоко находится внутри ёмкости.
The answer is _ page ten.|Ответ на десятой странице.|on|at,into|Текст расположен на поверхности страницы.
The children are _ home.|Дети дома.|at|to,into|Устойчивое сочетание at home обозначает местонахождение.
I saw your name _ the list.|Я видел твоё имя в списке.|on|at,into|В английском говорят on the list, хотя по-русски мы говорим «в списке».`],
['to','A1','Направление','to · into · onto · from','К цели, внутрь или на поверхность',
 'To показывает пункт назначения. Into подчёркивает пересечение границы внутрь, onto — движение на поверхность. From указывает исходную точку. Сравни go to school и be at school.',
`Every day I walk _ school.|Каждый день я иду в школу.|to|at,from|Школа — цель пути. From school означало бы «из школы».
She poured water _ the glass.|Она налила воду внутрь стакана.|into|onto,at|Вода попадает внутрь ёмкости. После этого она находится in the glass.
The cat jumped _ the roof from the tree.|Кот прыгнул с дерева на крышу.|onto|into,from|Крыша — поверхность, на которую приземлился кот.
We flew _ Lisbon to Rome.|Мы летели из Лиссабона в Рим.|from|into,at|В паре from … to … сначала называем точку отправления.
The children ran _ the classroom and shut the door.|Дети вбежали в класс и закрыли дверь.|into|onto,at|Они оказались внутри комнаты. Сравни ran to the classroom — добежали до класса.
Can you drive me _ the airport?|Можешь отвезти меня в аэропорт?|to|at,in|Глагол движения и пункт назначения дают drive to.
He took the keys _ his pocket.|Он вынул ключи из кармана.|out of|into,onto|Out of — движение изнутри наружу, обратное into.
The cup fell _ the shelf.|Чашка упала с полки.|off|into,at|Off обозначает удаление с поверхности.
The train is going _ Oxford.|Поезд направляется в Оксфорд.|to|at,from|To задаёт направление к городу, from — от него.
She got _ the car and sat down.|Она села в машину.|into|onto,at|Для легковой машины характерны get into и get out of.`],
['path','A2','Маршрут','across · through · along · past','Как проходит путь',
 'Across ведёт с одной стороны на другую, through — сквозь объём или внутреннее пространство. Along означает движение вдоль, past — мимо ориентира.',
`We walked _ the tunnel.|Мы прошли сквозь тоннель.|through|across,over|Тоннель окружает путника со всех сторон.
Swim _ the river to the opposite bank.|Переплыви реку на другой берег.|across|along,past|Цель — противоположная сторона реки.
We strolled _ the river for an hour.|Мы час гуляли вдоль реки.|along|across,into|Маршрут повторяет линию берега.
Walk _ the bakery without stopping.|Пройди мимо пекарни, не останавливаясь.|past|into,under|Пекарня остаётся позади, внутрь заходить не нужно.
The horse jumped _ the fence.|Лошадь перепрыгнула через забор.|over|through,under|Движение проходит выше препятствия.
The path goes _ the bridge, below the traffic.|Тропа проходит под мостом, ниже потока машин.|under|over,onto|Положение тропы ниже моста.
The dog ran _ the tree three times.|Собака три раза обежала дерево.|around|through,into|Каждый круг проходит вокруг одной точки.
She walked _ the stairs to the top floor.|Она поднялась по лестнице на последний этаж.|up|down,around|Направление вверх показывает up.`],
['position','A2','Расположение','under · above · between · among','Как описать соседство',
 'Between выделяет конкретные ориентиры, among помещает что-то в группу. Above и below сравнивают высоту. Under обычно указывает положение прямо под чем-то.',
`The shoes are _ the bed.|Туфли под кроватью.|under|above,onto|Кровать находится прямо над туфлями.
The bank is _ the café and the library.|Банк между кафе и библиотекой.|between|among,inside|Заданы два конкретных ориентира. Сочетание between A and B.
I found my scarf _ the clothes in the box.|Я нашёл шарф среди одежды в коробке.|among|between,opposite|Шарф находится внутри группы вещей.
The temperature fell _ zero.|Температура опустилась ниже нуля.|below|above,behind|Значение ниже отметки на шкале — below.
The village lies 600 metres _ sea level.|Деревня находится на 600 метров выше уровня моря.|above|under,behind|Для высоты относительно уровня моря используют above sea level.
Sit _ me. This seat is free.|Садись рядом со мной. Это место свободно.|next to|between,inside|Next to означает «непосредственно рядом».
The garden is _ the house, at the back.|Сад находится позади дома.|behind|in front of,inside|At the back подсказывает заднюю сторону.
The chemist's is _ the hotel, across the street.|Аптека напротив отеля, через дорогу.|opposite|inside,under|Объекты находятся друг напротив друга.`],
['purpose','A2','Получатель и цель','to · for','Кому передали и для кого сделали',
 'При передаче предмета или сообщения получатель часто следует за to. Если действие делается для чьей-то пользы, используй for. To перед глаголом в to learn — показатель инфинитива.',
`Please give this letter _ Anna.|Пожалуйста, передай это письмо Анне.|to|for,at|Give something to someone — передать что-то получателю.
I bought these flowers _ my mother.|Я купил эти цветы для мамы.|for|to,at|Мама — человек, для которого купили цветы.
She explained the rule _ us.|Она объяснила нам правило.|to|for,with|У глагола explain получатель объяснения вводится через to.
This gift is _ you.|Этот подарок для тебя.|for|to,at|For показывает, кому предназначен подарок.
I made tea _ everyone.|Я заварил чай для всех.|for|to,from|Чай приготовили для других людей.
Can you show the photo _ me?|Можешь показать фотографию мне?|to|with,on|Show something to someone — показать предмет получателю.
I went outside _ get some air.|Я вышел, чтобы подышать воздухом.|to|for,at|Перед начальной формой глагола цели ставим to. Это инфинитив.
This knife is _ cutting bread.|Этот нож предназначен для нарезки хлеба.|for|to,at|Назначение предмета можно выразить через for и форму на -ing.`],
['duration','A2','Продолжительность','for · since · during','Сколько времени и с какого момента',
 'For отвечает на вопрос «как долго?». Since задаёт начало периода, который продолжается до точки отсчёта. During называет событие, в ходе которого что-то произошло.',
`We stayed in Rome _ three days.|Мы пробыли в Риме три дня.|for|since,during|Three days — продолжительность пребывания.
I've lived here _ 2020.|Я живу здесь с 2020 года.|since|for,during|Указана отправная точка продолжающегося периода.
Nobody spoke _ the film.|Во время фильма никто не говорил.|during|since,for|The film называет событие, в ходе которого все молчали.
She has worked here _ six months.|Она работает здесь шесть месяцев.|for|since,during|Шесть месяцев — длина периода.
I haven't seen him _ last Monday.|Я не видел его с прошлого понедельника.|since|for,during|Last Monday — момент, с которого отсчитывается время.
The lights went out _ the concert.|Во время концерта погас свет.|during|for,until|Свет погас в какой-то момент концерта.
We talked _ an hour.|Мы разговаривали час.|for|since,during|An hour отвечает на вопрос «как долго?».
I've known her _ we were children.|Я знаю её с тех пор, как мы были детьми.|since|during,for|Since может вводить целое предложение с начальной точкой. Здесь это союз.`],
['deadline','B1','Сроки и ожидание','by · until · in · within','К какому сроку или до какого времени',
 'By задаёт крайний срок для результата. Until описывает, как долго длится состояние. In two days — через два дня, within two days — в пределах двух дней.',
`Please submit the form _ Friday at the latest.|Сдай анкету не позднее пятницы.|by|until,during|Результат должен быть готов к пятнице, можно раньше.
The shop stays open _ nine.|Магазин остаётся открытым до девяти.|until|by,within|Состояние «открыт» продолжается вплоть до девяти.
The train leaves _ ten minutes.|Поезд отправляется через десять минут.|in|until,for|Отсчитываем десять минут от настоящего момента.
You must reply _ 24 hours of receiving the letter.|Нужно ответить в течение 24 часов с момента получения письма.|within|until,since|Within задаёт максимальную длину допустимого интервала.
Wait here _ I come back.|Жди здесь, пока я не вернусь.|until|by,during|Ожидание длится до события. Перед предложением until выступает союзом.
I'll have finished the work _ noon.|К полудню я уже закончу работу.|by|until,during|Будущее совершённое время подчёркивает результат к указанному сроку.
He didn't leave _ midnight.|Он ушёл только в полночь.|until|by,within|Not … until подчёркивает, что действие произошло лишь в этот момент.
We are open _ nine to five.|Мы открыты с девяти до пяти.|from|since,by|Ограниченный рабочий интервал задаёт пара from … to … .`],
['travel','A2','Транспорт и способ','by · on · in · with','На чём едешь и чем пользуешься',
 'By bus — способ передвижения без артикля. On the bus — ты в конкретном автобусе. В машине или такси обычно говорят in. Инструмент после with, исполнитель действия после by.',
`I go to work _ bus.|Я добираюсь до работы на автобусе.|by|on,in|Когда называешь вид транспорта без артикля, используй by bus, by train, by plane.
I left my coat _ the bus.|Я оставил пальто в автобусе.|on|by,at|Речь о месте внутри конкретного автобуса. С артиклем говорят on the bus.
Your keys are _ my car.|Твои ключи в моей машине.|in|by,at|Ключи внутри легковой машины. By my car значило бы «рядом с машиной».
We came here _ foot.|Мы пришли сюда пешком.|on|by,in|Запомни исключение on foot. Для транспорта обычно подошло бы by.
She cut the paper _ scissors.|Она разрезала бумагу ножницами.|with|by,at|With называет инструмент, которым воспользовалась она сама.
The book was written _ my uncle.|Эту книгу написал мой дядя.|by|with,for|В пассивном обороте by называет автора. For my uncle значило бы «для моего дяди».
He sent the form _ email.|Он отправил форму по электронной почте.|by|with,on|Средство связи без артикля можно указать через by email или by phone.
I was already _ a taxi when he called.|Я уже был в такси, когда он позвонил.|in|on,by|Внутри легковой машины или такси обычно говорят in a car, in a taxi.`],
['verbs','B1','После глаголов','listen to · wait for · depend on','Учи глагол вместе с предлогом',
 'У английского и русского глаголов связь с дополнением часто разная. Сохраняй в памяти всю пару и короткий пример. Listen to music, wait for a friend, depend on the weather.',
`Do you listen _ podcasts?|Ты слушаешь подкасты?|to|for,at|Listen to — слушать что-то. Listen for — прислушиваться, стараясь уловить определённый звук.
Please wait _ me outside.|Пожалуйста, подожди меня снаружи.|for|to,on|Wait for someone — ждать кого-то. В русском предлога здесь нет.
It depends _ the weather.|Это зависит от погоды.|on|from,of|В паре depend on предлог не переводится дословно. Запомни всю фразу It depends on…
I agree _ you completely.|Я с тобой полностью согласен.|with|on,to|С человеком соглашаются через agree with. Agree on a date означает договориться о дате.
We arrived _ the airport early.|Мы приехали в аэропорт рано.|at|to,on|Arrive at указывает на конкретный пункт. Для города или страны обычно нужно arrive in.
We arrived _ Rome at noon.|Мы прибыли в Рим в полдень.|in|to,on|С названием города используй arrive in. Go to Rome описывает движение, arrive in Rome — прибытие.
She applied _ a teaching job.|Она подала заявку на должность учителя.|for|at,with|Apply for a job — подавать заявку на работу. Apply to a company — обращаться в компанию.
He apologised _ being late.|Он извинился за опоздание.|for|to,at|Причина извинения идёт после for. Перед человеком используется to, например apologise to Sam.
Look _ the first picture, please.|Посмотри на первую картинку, пожалуйста.|at|for,after|Look at — посмотреть на что-то, look for — искать, look after — присматривать.
Can you explain it _ me?|Можешь мне это объяснить?|to|at,with|В конструкции explain something to someone адресат требует to. С tell порядок другой, например tell me the story.`],
['adjectives','B1','После прилагательных и существительных','good at · proud of · solution to','Закрепи устойчивую пару',
 'Запоминай предлог как часть сочетания. Good at описывает навык, good for — пользу. После предлога используй существительное, местоимение или форму глагола на -ing.',
`She is very good _ solving puzzles.|Она отлично решает головоломки.|at|for,to|Good at + -ing описывает умение. Good for your health означает «полезно для здоровья».
I am interested _ astronomy.|Я интересуюсь астрономией.|in|on,for|Устойчивое сочетание interested in отвечает на вопрос о сфере интересов.
We are proud _ our team.|Мы гордимся нашей командой.|of|for,by|После proud используй of, даже если на русском предлога нет.
He is afraid _ heights.|Он боится высоты.|of|from,at|Afraid of + существительное указывает, что именно пугает.
What was the reason _ the delay?|Какова была причина задержки?|for|to,at|Используй сочетание the reason for something. У существительного cause другая пара — the cause of something.
We found a solution _ the problem.|Мы нашли решение проблемы.|to|of,at|Слово solution связывается с problem через to. Похожая пара — the answer to a question.
Who is responsible _ this project?|Кто отвечает за этот проект?|for|on,at|Responsible for указывает на зону ответственности. Responsible to someone — подотчётен кому-то.
Your bag is similar _ mine.|Твоя сумка похожа на мою.|to|with,on|Сравниваемые предметы соединяет similar to. В русском в этом месте звучит «на».
Are you ready _ the exam?|Ты готов к экзамену?|for|to,in|Перед существительным нужен ready for. Перед глаголом скажи ready to start.
The city is famous _ its canals.|Город знаменит своими каналами.|for|at,to|Famous for указывает на причину известности. Famous as называет роль, например famous as a poet.`],
['zero','A2','Без предлога','go home · next week · enter','Когда оставить пропуск пустым',
 'Знак «—» означает, что слово вставлять не нужно. После go перед home, here и there предлога нет. Не добавляй in или on перед last, next, every и this в обычных указаниях времени. Некоторые глаголы присоединяют объект напрямую.',
`We went _ home after lunch.|После обеда мы пошли домой.|—|to,at|Home уже обозначает направление. Сравни go home и go to my house.
Please come _ here.|Пожалуйста, подойди сюда.|—|to,at|Here и there в роли наречий направления не требуют to.
See you _ next Monday.|Увидимся в следующий понедельник.|—|on,in|Перед next Monday предлог опускают. Сравни on Monday и next Monday.
He called me _ last night.|Он позвонил мне вчера вечером.|—|in,at|Перед last night предлога нет. В общем значении «по ночам» говорят at night.
I run _ every morning.|Я бегаю каждое утро.|—|in,on|Every уже задаёт время. Сравни in the morning и every morning.
Let's discuss _ the plan.|Давай обсудим план.|—|about,on|После discuss дополнение идёт напрямую. С about употреби talk about the plan.
They entered _ the room quietly.|Они тихо вошли в комнату.|—|to,at|Enter a room означает «войти в комнату». С глаголом go понадобилось бы into.
We reached _ the station at six.|Мы добрались до станции в шесть.|—|to,at|Reach a place присоединяет место напрямую. Сравни get to the station и arrive at the station.
I called _ my brother yesterday.|Вчера я позвонила брату.|—|to,at|В значении «позвонить» call принимает объект без предлога. Call to someone — окликнуть кого-то.
We are leaving _ this Friday.|Мы уезжаем в эту пятницу.|—|at,in|Перед this Friday не ставь предлог. Без this было бы on Friday.
We went _ my parents' house after lunch.|После обеда мы пошли к моим родителям домой.|to|—,at|Home без уточнений употребляется без to. My parents’ house — обычное существительное, поэтому нужен предлог направления.
Let's talk _ the plan.|Давай поговорим о плане.|about|—,at|Talk about something и discuss something означают почти одно и то же. После talk предлог нужен.
My birthday is _ the first of May.|Мой день рождения первого мая.|on|—,in|Перед датой говорят on the first of May. С одним названием месяца было бы in May.
She got _ the station first.|Она добралась до станции первой.|to|—,at|После get перед названием места обычно нужен to. Сравни get to the station и reach the station.`],
['end','B2','Вопросы и относительные предложения','who … to · what … for','Почему предлог бывает в конце',
 'В разговорной речи предлог часто остаётся после глагола, если его дополнение вынесли в начало. She works with Ben → Who does she work with? В формальном стиле возможен перенос предлога перед whom или which.',
`Who were you talking _?|С кем ты разговаривал?|to|for,at|Восстанови ответ I was talking to my friend. При вопросе to остаётся в конце.
What are you looking _?|Что ты ищешь?|for|at,after|Look for — искать. Вопрос What are you looking at? означал бы «На что ты смотришь?».
Which country do you come _?|Из какой ты страны?|from|at,in|В ответе прозвучит I come from… Поэтому в вопросе сохрани from.
Who does this bike belong _?|Кому принадлежит этот велосипед?|to|for,with|Belong to someone требует to и в вопросе.
That's the colleague I work _ every day.|Это коллега, с которым я каждый день работаю.|with|on,at|В основе фраза I work with that colleague. Предлог связывает действие с собеседником или партнёром.
What is this tool used _?|Для чего используют этот инструмент?|for|at,on|Восстанови оборот It is used for cutting glass. Предлог назначения for остаётся на месте.
This is the team _ which she plays.|Это команда, за которую она играет.|for|to,by|Более формальное for which she plays соответствует разговорному the team she plays for.
The person _ whom the letter was addressed has moved.|Человек, которому адресовали письмо, переехал.|to|with,on|Письмо адресуют кому-то через address a letter to someone. В формальном обороте to стоит перед whom.`],
['compound','B2','Составные предлоги','in spite of · due to · according to','Выбирай по смысловой связи',
 'Составной предлог работает как единое целое. Причину передаёт due to, уступку — in spite of, источник — according to. После всей конструкции обычно идёт именная группа. Перед полным предложением для уступки лучше although.',
`We went for a walk _ the heavy rain.|Мы пошли гулять, несмотря на сильный дождь.|in spite of|because of,instead of|Препятствие не помешало прогулке. Уступку выражают in spite of и despite без of.
The match was cancelled _ heavy snow.|Матч отменили из-за сильного снегопада.|due to|in spite of,in favour of|Снегопад стал причиной отмены. После due to нужна именная группа.
_ the report, sales rose in May.|Согласно отчёту, продажи выросли в мае.|According to|On behalf of,In place of|Назови источник сообщения через according to the report.
She signed the letter _ the whole team.|Она подписала письмо от имени всей команды.|on behalf of|due to,in front of|On behalf of означает, что она представляет других людей.
We took the train _ the bus.|Мы поехали на поезде вместо автобуса.|instead of|because of,in front of|Один вариант заменил другой. Вместо чего-либо — instead of.
_ English, she speaks Italian.|Помимо английского она говорит по-итальянски.|In addition to|In spite of,According to|In addition to добавляет ещё один пункт. Instead of означало бы замену.
Who is _ the night shift?|Кто руководит ночной сменой?|in charge of|in spite of,on behalf of|Be in charge of — руководить, отвечать за что-либо.
_ a fire, use the stairs.|В случае пожара воспользуйтесь лестницей.|In the event of|As a result of,In addition to|In the event of обозначает возможное условие. As a result of описывает уже наступившее следствие.`],
['formal','C1','Формальный английский','in light of · with a view to','Точные связи в письме и речи',
 'Смотри на связь между идеями. In light of вводит новые обстоятельства, in accordance with — правило, with a view to — цель. В выражении with a view to слово to является предлогом, поэтому перед действием нужна форма на -ing.',
`The rules were revised _ new evidence.|Правила пересмотрели с учётом новых данных.|in light of|on behalf of,in lieu of|Новые данные изменили оценку ситуации. In light of сообщает, что их приняли во внимание.
Payments are made _ the terms of the contract.|Платежи выполняются в соответствии с условиями договора.|in accordance with|in the absence of,at the expense of|In accordance with показывает соответствие правилу или договору.
The team met _ reducing costs.|Команда встретилась с целью сократить расходы.|with a view to|by virtue of,in spite of|With a view to выражает цель. После to здесь требуется reducing, поскольку to — предлог.
We offered extra leave _ a cash bonus.|Вместо денежной премии мы предложили дополнительные выходные.|in lieu of|by means of,in addition to|Формальное in lieu of означает instead of. In addition to добавило бы выходные к премии.
She qualifies _ her extensive experience.|Она соответствует требованиям благодаря своему обширному опыту.|by virtue of|in contrast to,in the absence of|By virtue of указывает на основание, которое даёт право или преимущество.
Growth should not come _ safety.|Рост не должен достигаться в ущерб безопасности.|at the expense of|in accordance with,by virtue of|At the expense of указывает на то, чем приходится жертвовать.
The policy applies to all staff _ seniority.|Политика распространяется на всех сотрудников независимо от стажа.|regardless of|in line with,by means of|Regardless of означает, что условие ничего не меняет.
The results are _ our earlier findings.|Результаты согласуются с нашими прежними выводами.|in line with|in the absence of,in lieu of|In line with означает согласованность. In contrast to, напротив, подчёркивало бы различие.`],
];
