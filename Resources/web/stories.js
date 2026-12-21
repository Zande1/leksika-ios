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
  ['Что заменили?','Инструмент','Станок целиком','Инструкцию',7,'В следующем предложении it относится к сломанному инструменту.']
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
  ['Как разговор повлиял на рассказчика?','Он стал увереннее','Он решил уйти с работы','Он захотел заняться спортом',6,'More confident говорит об изменении уверенности после разговора.']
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
  ['What time did he get to work?','7:50','8:10','7:10',8,'Ему нужно было быть на работе к восьми. Ten minutes early означает на десять минут раньше.']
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
  ['What did the first note record?','When and where the sound occurred','The cost of a repair','The name of the technician',4,'Время и номер станка позволили коллегам сопоставить записи.'],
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
  ['What did the first survey leave out?','Time spent walking to and from the bus','The time passengers spent on board','The length of the trial',5,'On board ограничивает измерение временем в транспорте. Подход к остановке в него не вошёл.'],
  ['Which claim is supported by the second survey?','The benefits were unevenly distributed.','Everyone saved exactly three minutes.','The route became slower for most passengers.',7,'Most и some показывают, что изменение по-разному затронуло разные группы пассажиров.'],
  ['What is the author’s position on the footpath?','Its full effect is still uncertain.','It has solved the problem for everyone.','It should be removed immediately.',9,'Remains to be seen показывает, что окончательный вывод делать рано.']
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
 function mount(){
  const drawer=document.createElement('details');drawer.className='storyShelf panel';drawer.id='stories'
  drawer.innerHTML='<summary><b>Тексты с переводом</b><span>6 историй · A1–B2</span></summary><p class="small muted">Параллельный перевод, озвучка и вопросы к рассказу. Нажми на название, чтобы открыть текст в своей библиотеке.</p>'
  for(const book of books){
   const row=document.createElement('button')
   row.className='storyLink';row.dataset.story=book.slug
   row.innerHTML='<span>'+book.level+'</span><b>'+esc(book.title)+'</b>'+glyph('arrow')
   row.onclick=()=>{
    const known=[...S.lessons].find(([,l])=>l.text===book.text)
    let id=known?.[0]||book.slug
    if(!known){
     if(S.lessons.has(id))id=book.slug+'-'+Date.now().toString(36)
     putLesson(id,{title:book.title,text:book.text,created:Date.now()})
    }
    openLesson(id)
   }
   drawer.append(row)
  }
  $('#view .row').after(drawer)
 }
 return {books,forText,translation,mount}
})()
