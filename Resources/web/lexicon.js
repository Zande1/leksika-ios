// Shared by reading, vocabulary exercises and cards. Lookups never send the text away.
const ReaderWords=(()=>{
 const extra={
  times:'времена, периоды',customers:'клиенты, посетители',table:'стол, таблица',trolley:'тележка',exit:'выход',finish:'заканчивать',tray:'поднос',helping:'помощь, помогая',person:'человек',clean:'чистый, убирать',
  inviting:'приглашая, приглашение',sunday:'воскресенье',ana:'Ана',parents:'родители',moving:'переезд, движение',promised:'обещал, обещала',please:'пожалуйста',"don't":'не (do not)',count:'считать, учитывать',food:'еда',use:'использовать',house:'дом',
  hi:'привет',enjoyed:'получил удовольствие от',article:'статья, артикль',school:'школа',opening:'начало, открытие',want:'хотеть',visit:'посетить',say:'говорить',watering:'полив',system:'система',saves:'экономит, спасает',lot:'много (a lot)',reader:'читатель',wondering:'задаваясь вопросом',much:'много',caretaker:'завхоз, смотритель',figures:'цифры, показатели',both:'оба, обе',years:'годы',happy:'счастливый, рад',share:'делиться',single:'единственный, один',those:'те',numbers:'числа, номера',enough:'достаточно',revised:'исправленный, пересмотренный',
  anna:'Анна',ben:'Бен',yes:'да',"i'm":'я (I am)',working:'работающий, работаю',"there's":'есть, имеется',outside:'снаружи, перед',"i'd":'я бы (I would)',hate:'ненавидеть, очень не хотеть',shall:'в Shall I…? — предложить свою помощь',big:'большой',thanks:'спасибо',
  maya:'Майя',six:'шесть',"o'clock":'часов (о времени)',film:'фильм',wants:'хочет',showing:'сеанс, показ',fifteen:'пятнадцать',website:'сайт',late:'поздний, поздно',show:'показ, сеанс, показывать',finishes:'заканчивается',past:'после, мимо',sister:'сестра',might:'возможно, может',able:'способный',drive:'вести машину, отвезти',great:'отлично, отличный',"let's":'давай, давайте',tickets:'билеты',
  mine:'мой, моя, моё, мои',left:'налево, левый, покинул',drawing:'рисунок, чертёж',more:'ещё, больше, более',try:'попытка, пытаться',journey:'путь, поездка, путешествие',
  cold:'холодный, холодно',put:'класть, положил',looked:'посмотрел, выглядел',gloves:'перчатки',car:'машина',never:'никогда',carry:'носить с собой',toys:'игрушки',holding:'держа, держащий',just:'только, как раз',like:'как, подобно, нравиться',looking:'глядя, в поисках',son:'сын',laughed:'рассмеялись',exchanged:'обменялись',coats:'пальто',this:'этот, это',
  'put on':'надеть','looked for':'искал, искала','looking for':'в поисках','just like':'точно как','toy car':'игрушечная машинка',
  teacher:'учитель',gave:'дал, дала',maps:'карты',town:'город',street:'улица',names:'названия, имена',buildings:'здания',partner:'напарник, партнёр',leo:'Лео',all:'все, весь',turn:'поворачивать',bank:'банк, берег',ask:'спрашивать, просить',used:'использовал',library:'библиотека',
  'turn left':'повернуть налево','back to back':'спиной друг к другу','on my first try':'с первой попытки',
  science:'наука, естествознание',class:'занятие, класс',plant:'растение, завод',gets:'получает',water:'вода',knew:'знал, знала',well:'хорошо',recording:'запись',given:'данный, выданный',speaking:'говорение, разговор',faster:'быстрее',until:'пока не, до',brother:'брат',slow:'медленный, замедлять',down:'вниз',word:'слово',follow:'следовать, понимать ход мысли',reading:'чтение',sheet:'лист',paper:'бумага',drop:'капля, падать',roots:'корни',leaf:'лист растения',version:'вариант, версия',seconds:'секунды',including:'включая',pauses:'паузы',finished:'закончил, закончила',picture:'рисунок, изображение',
  'slow down':'замедлиться','sheet of paper':'лист бумаги','drop of water':'капля воды','the drawing':'рисунок, чертёж',
  bakery:'пекарня',delivers:'доставляет',hotel:'гостиница',friday:'пятница',send:'отправлять',rolls:'булочки, рулоны',weekend:'выходные',thursday:'четверг',sent:'отправил, отправила',message:'сообщение',asking:'спрашивая, с просьбой',already:'уже',packed:'упаковал, упакованный',because:'потому что',group:'группа',cyclists:'велосипедисты',staying:'проживание, пребывание',adding:'добавление',called:'позвонил, назвал',total:'общее количество, итог',wanted:'хотел, хотела',ones:'те, которые',order:'заказ, порядок',changes:'меняется, изменения',box:'коробка',
  'in all':'всего','twelve more':'ещё двенадцать','was staying':'остановился, проживал','check the total':'уточнить общее количество',
  'take':'брать, занимать', 'leave':'уезжать, оставлять','leaving':'уезжая, покидая','monday':'понедельник','melbourne':'Мельбурн',
  'at':'у, в, на','by':'к сроку, рядом с','seven':'семь','eight':'восемь','station':'станция','train':'поезд, тренироваться',
  'platform':'платформа','doors':'двери','open':'открытый, открывать','run':'бежать','towards':'по направлению к',
  'noticed':'заметил','sign':'знак, указатель','usual':'обычный','five':'пять','that':'тот, который, что',
  'asked':'спросил, попросил','woman':'женщина','blue':'синий','help':'помощь, помогать','showed':'показал',
  'short':'короткий','across':'через, поперёк','get':'получать, добираться','now':'сейчас','always':'всегда','signs':'знаки, указатели',
  'need':'нуждаться, требоваться','needed':'нуждался, требовалось','see':'видеть','joined':'присоединился','handover':'передача смены, передача дел',
  'less':'меньше','minute':'минута','tell':'говорить, рассказывать','everything':'всё','fine':'хорошо, в порядке','pump':'насос',
  'soft':'тихий, мягкий','clicking':'щёлкающий','nearly':'почти','forget':'забывать','about':'о, около','instead':'вместо этого',
  'time':'время, раз','number':'число, номер','notes':'заметки, записи','returned':'вернулся, повторился','during':'во время',
  'technician':'техник','checked':'проверил','loose':'незакреплённый, свободный','cover':'крышка, накрывать',
  'since':'с тех пор как, с','log':'журнал, запись','unusual':'необычный','sounds':'звуки','takes':'занимает, берёт',
  'little':'мало, маленький','longer':'дольше, длиннее','nobody':'никто','start':'начинать','scratch':'царапина, царапать',
  'council':'совет, муниципалитет','moved':'переместил, переехал','stops':'остановки, останавливается',
  'speed':'скорость','month':'месяц','average':'средний, среднее значение','shorter':'короче','described':'описал',
  'as':'как, в качестве','success':'успех','residents':'жители','nearby':'близлежащий, поблизости',
  'estate':'жилой комплекс, поместье','convinced':'убеждённый','several':'несколько','an':'неопределённый артикль',
  'extra':'дополнительный','reach':'достигать, добираться до','nearest':'ближайший','survey':'опрос, исследование',
  'measured':'измерил','board':'доска, борт','either':'любой из двух','second':'второй, секунда',
  'passengers':'пассажиры','record':'записывать, запись','journeys':'поездки','door':'дверь','most':'большинство',
  'commuters':'люди, регулярно ездящие на работу','saved':'сэкономили, сохранили','some':'некоторые, немного',
  'shortest':'самые короткие','trips':'поездки','become':'становиться','added':'добавил','footpath':'пешеходная дорожка',
  'park':'парк, парковаться','whether':'ли','everyone':'каждый, все','remains':'остаётся',
  'work':'работа, работать','repair':'ремонт, ремонтировать','stop':'остановка, останавливать','walk':'идти пешком, пеший путь',
  'busy':'оживлённый, занятый','no longer':'больше не','two more':'ещё два','by eight':'к восьми',
  'get to work':'добираться до работы','got to work':'добрался до работы','for help':'за помощью',
  'went quiet':'затих','less than':'меньше чем','since then':'с тех пор','from scratch':'с нуля','start from scratch':'начинать с нуля',
  'had to':'пришлось','speed up':'ускорить','bus stops':'автобусные остановки','on board':'на борту, в транспорте',
  'leaving out':'не учитывая','door to door':'от двери до двери','remains to be seen':'ещё предстоит выяснить',
  'a little longer':'немного дольше','kept a short log':'вела краткий журнал',
  'fill':'наполнять', 'apply':'подать заявление, применять','switch on':'включать','switch off':'выключать',
  'take care of':'заботиться о','come back':'возвращаться','on the way':'по дороге',
  'on the way home':'по дороге домой','go to the gym':'ходить в спортзал','ask for':'просить',
  'asks me for directions':'спрашивает у меня дорогу','thank you':'спасибо','first day':'первый день',
  'comes out':'появляется, выходит','take a break':'сделать перерыв','by the river':'у реки','in english':'по-английски',
  'have to':'быть вынужденным','used to':'раньше делал', 'look for':'искать','look after':'присматривать за',
  'instead of':'вместо','because of':'из-за','even though':'хотя','as soon as':'как только','as long as':'при условии что, пока',
  'a few':'несколько','a little':'немного','at least':'по крайней мере','at first':'сначала','in the end':'в конце концов',
  'in front of':'перед','next to':'рядом с','turn out':'оказаться','find out':'выяснить','give up':'сдаваться, бросать',
  'get up':'вставать','pick up':'забирать, поднимать','run out of':'исчерпать запас','take off':'снимать, взлетать',
  'turn on':'включать','turn off':'выключать','take part in':'участвовать в','set up':'настраивать, организовывать',
  'ready':'готовый','bring':'приносить','think':'думать','different':'другой, отличный','still':'всё ещё','finally':'наконец',
  'return':'возвращаться','keep':'сохранять, держать','card':'карточка','almost':'почти','often':'часто','every':'каждый',
  'speak':'говорить','write':'писать','understand':'понимать','learn':'учить, узнавать','tried':'попытался',
  'has':'имеет, вспомогательный глагол','was':'был, была','were':'были','would':'бы','could':'мог бы, умел',
  'there':'там','only':'только','through':'через','better':'лучше','without':'без','very':'очень','long':'длинный, долго',
  'not':'не','you':'ты, вы','she':'она','they':'они','him':'ему, его','her':'её, ей','them':'им, их','their':'их',
  'our':'наш','his':'его','us':'нас, нам','your':'твой, ваш','what':'что, какой','where':'где, куда','when':'когда',
  'why':'почему','which':'который','who':'кто, который','how':'как','later':'позже','each':'каждый',
  'morning':'утро','evening':'вечер','night':'ночь','year':'год','people':'люди','place':'место','hour':'час',
  'before':'до, прежде чем','from':'из, от','between':'между','near':'рядом с','than':'чем','if':'если','or':'или',
  'have':'иметь','do':'делать','be':'быть','am':'форма be для I','are':'форма be для we, you, they','but':'но',
  'can':'мочь, уметь','will':'вспомогательный глагол будущего времени','later on':'позже',
  'last':'последний, прошлый','break':'перерыв, ломать','go home':'идти домой','feel more confident':'чувствовать себя увереннее',
  'after work':'после работы','strange sound':'странный звук','small shop':'небольшой магазин','team':'команда',
  'stay':'оставаться','same':'тот же','change':'менять, изменение','another':'ещё один, другой','end':'конец',
  'up':'вверх','no':'нет','back':'назад','away':'прочь','three':'три','one':'один','four':'четыре','old':'старый',
  'every day':'каждый день','out of order':'не работает','on time':'вовремя','in time':'заблаговременно, вовремя',
  'rather than':'вместо того чтобы','as a result':'в результате','by the time':'к тому времени как'
 }
 const entries=new Map([...Object.entries(CourseLexicon),...Object.entries(dict),...Object.entries(extra)])
 function terms(text){
  return [...String(text||'').matchAll(new RegExp(WORD_RE.source,'g'))].map(m=>({word:m[0],key:norm(m[0]),from:m.index,to:m.index+m[0].length}))
 }
 function blanked(text,target){
  const words=terms(text),keys=terms(target).map(t=>t.key)
  if(!keys.length)return null
  const places=[]
  for(let i=0;i<=words.length-keys.length;i++){
   if(keys.every((k,j)=>k===words[i+j].key)){
    const start=words[i].from,end=words[i+keys.length-1].to
    if(keys.length>1&&/[.!?;\n]/.test(text.slice(start,end)))continue
    places.push([start,end]);i+=keys.length-1
   }
  }
  if(!places.length)return null
  let out=text
  for(const [start,end] of places.reverse())out=out.slice(0,start)+'___'+out.slice(end)
  return out
 }
 const usable=t=>!!String(t??'').trim()&&!/^введи перевод вручную[.!]?$/i.test(String(t).trim())
 const normalize=t=>norm(String(t||'').normalize('NFKC')).replace(/‘/g,"'").trim().replace(/[.?!…,]+$/,'').replace(/\s+/g,' ')
 function get(text,ctx=''){
  const key=phraseKey(text),exact=entries.get(key)
  if(exact)return {tr:exact}
  if(!key||key.includes(' '))return {tr:''}
  const lemma=IRR.get(key)
  if(lemma&&entries.has(lemma)&&!key.includes("'"))return {tr:entries.get(lemma),lemma}
  return {tr:''}
 }
 function pairs(k,ctx){
  if(!k||!ctx||k.includes(' '))return []
  const tokens=terms(ctx),out=new Map()
  for(let i=0;i<tokens.length;i++){
   if(tokens[i].key!==k)continue
   for(let n=4;n>1;n--)for(let a=Math.max(0,i-n+1);a<=i&&a+n<=tokens.length;a++){
    const part=ctx.slice(tokens[a].from,tokens[a+n-1].to)
    if(/[.!?,;:\n]/.test(part))continue
    const phrase=phraseKey(part)
    if(entries.has(phrase)&&!S.words.has(phrase))out.set(phrase,entries.get(phrase))
   }
  }
  return [...out].sort((a,b)=>b[0].length-a[0].length).slice(0,2)
 }
 function lineHelp(text){
  const words=new Map()
  for(const {key} of terms(text)){
   if(statusOf(key)===-1||words.has(key))continue
   const saved=S.words.get(senseAt(key,text))
   if(!saved&&key.length<3)continue
   const tr=saved?.tr||get(key).tr
   if(tr)words.set(key,tr)
  }
  const rows=[...words].sort(([a],[b])=>Number(S.words.has(b))-Number(S.words.has(a)))
  return rows.length?rows.slice(0,10).map(([k,v])=>k+' — '+v).join('\n'):'Нажми на слово в предложении, чтобы добавить свой перевод.'
 }
 // Rebuild distractor pools only when keys, translations or labels change. Rating the
 // next card updates its schedule, not the vocabulary used to construct other questions.
 let groups=null
 function invalidate(old,w){
  if(!old||!w||['k','tr','w','pos','phrase','lemma','solo'].some(k=>old[k]!==w[k]))groups=null
 }
 function kind(x){
  if(x.phrase)return 'p'
  const p={verb:'v',adjective:'a',noun:'n',adverb:'d'}[x.pos]
  if(p)return p
  const f=String(x.tr||'').split(',')[0].trim().toLowerCase()
  return /(ть|ться|чь|тись|ти)$/.test(f)?'v':/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(f)?'a':'n'
 }
 function pool(){
  if(groups&&groups.source===S.words&&groups.count===S.words.size)return groups
  const all=[],types=new Map(),single=[],phrases=[]
  for(const x of S.words.values()){
   if(!usable(x.tr)||x.status===-1)continue
   const type=kind(x)
   if(!types.has(type))types.set(type,[])
   types.get(type).push(x.k)
   all.push(x.k);(x.phrase?phrases:single).push(x.k)
  }
  return groups={source:S.words,count:S.words.size,all,types,single,phrases}
 }
 function meanings(text){
  return String(text).toLowerCase().replace(/ё/g,'е').replace(/\s*\([^)]*\)/g,'').split(/[,;\/]/).map(t=>t.trim()).filter(Boolean)
 }
 function choice(w,dir){
  if(!usable(w.tr))return null
  const label=x=>dir==='ru'?(x.w||x.k):shortTr(x.tr)
  const right=label(w),groups=pool(),out=[],seen=new Set([normalize(right)]),keys=new Set([w.k])
  const translations=new Set(meanings(w.tr)),families=new Set([famKey(w.k)])
  for(const group of [groups.types.get(kind(w))||[],w.phrase?groups.phrases:groups.single,groups.all]){
   // Sample without copying or shuffling a full dictionary.
   const n=group.length,swaps=new Map()
   for(let left=n;left>0&&out.length<3;left--){
    const j=Math.floor(Math.random()*left),idx=swaps.get(j)??j
    swaps.set(j,swaps.get(left-1)??(left-1))
    const k=group[idx]
    if(keys.has(k))continue
    keys.add(k)
    const x=S.words.get(k);if(!x||!usable(x.tr))continue
    const a=label(x),form=normalize(a),family=famKey(k),terms=meanings(x.tr)
    if(!form||seen.has(form)||families.has(family)||terms.some(t=>translations.has(t)))continue
    out.push(a);seen.add(form);families.add(family);for(const t of terms)translations.add(t)
   }
   if(out.length===3)break
  }
  if(out.length!==3)return null
  return shuffle([right,...out]).map(t=>({t,ok:t===right}))
 }
 return {terms,blanked,normalize,usable,get,pairs,invalidate,choice,entries,lineHelp}
})()
