// Each code describes an observable form, not a presumed reason for the mistake.
// The last field points to an existing practice pool with stable question IDs.
const Coach=(()=>{
 const forms={
  be:['Форма be','Подбери форму к подлежащему. I am, she is, they are.','be1.a'],
  was:['Прошедшее время be','В обычном рассказе о прошлом говорим I was, she was, но you were, they were.','was.a'],
  third:['Окончание в Present Simple','Сравни I work и she works. В утверждении с he, she, it окончание получает сам глагол.','ps1.a'],
  does:['Выбор do или does','В Present Simple с he, she, it используй does, с I, you, we, they используй do. В отрицании добавь not, а основной глагол оставь в начальной форме.','ps2.b'],
  double:['Лишнее окончание после does','Форма does уже показывает третье лицо. Сравни She works и She doesn’t work. После does нужен глагол в начальной форме.','ps2.c'],
  did:['Форма после did','Прошедшее время уже выражено словом did. Сравни I went и I didn’t go. В вопросе тоже нужна начальная форма.','past2.c'],
  modal:['Глагол после can или could','Поставь начальную форму сразу после can или could. Сравни She swims и She can swim.','can.a'],
  have:['Выбор have или has','В Present Perfect проверяй подлежащее. She has finished, но they have finished.','pp1.a'],
  perfect:['Третья форма глагола','После have или has в Present Perfect нужна третья форма. Сравни I saw it и I have seen it.','pp1.b'],
  sound:['Первый звук после артикля','Выбирай по первому звуку следующего слова. Сравни an hour с немой h и a university с начальным звуком /j/.','art.a'],
  duration:['Период или точка отсчёта','Спроси себя, сколько времени прошло или с какого момента оно идёт. For two years задаёт период, since 2020 задаёт начало.','forsince.a'],
  start:['Начало отсчёта','Когда указан момент начала, подходит since. Сравни since Monday и for three days.','forsince.b'],
  future:['Будущее после if и when','В этом условии или придаточном времени нужна форма настоящего. Сравни If it rains и we will stay home.','if1.a'],
  would:['Условие и результат','Для воображаемого условия используй прошедшую форму, а would оставь для результата. If I had time, I would help.','if2.b'],
  negProcess:['Действие сейчас','Если действие сейчас не происходит, перед формой на -ing ставь am/is/are + not. Сравни I don’t work on Sundays и I’m not working right now.','pcps.a'],
  negState:['Мнение или знание','Believe, know и understand здесь описывают состояние. Используй don’t или doesn’t с глаголом. Сравни I’m not sure и I don’t believe it.','pcps.c'],
  state:['Состояние и процесс','В этом значении глагол описывает состояние. Даже со словом now обычно говорим Now I understand.','pcps.c'],
  compare:['Двойное сравнение','Better и worse уже выражают сравнение. Скажи better than или more useful than.','comp.c'],
  agree:['Лишний глагол be','В английском agree и depend уже глаголы. Сравни I agree with you и It depends on the price.','rusmist.a'],
  mass:['Неисчисляемые слова','В обычной речи advice, information и furniture не получают множественного числа. Для одного совета подойдёт a piece of advice.','rusmist.b'],
  plural:['Согласование с people','Когда речь о людях, используй people are. Со словом news, наоборот, нужен глагол в единственном числе.','agree.a'],
  pointTime:['Момент, день или период','Представь календарь. Месяц — in May, один день — on 3 May, точное время — at six. Часть дня без даты обычно требует in, но говорят at night.','prep.a'],
  bareDate:['Лишний предлог перед датой','Убери on, in или at перед last, next, this и every в обычном указании времени. Сравни on Friday и next Friday.','prep.b'],
  fixedPlace:['Место или поверхность','At обозначает ориентир, in помещает что-то внутрь, on показывает поверхность. Сравни at the door, in the room и on the wall.','prep.c'],
  movement:['Где или куда','In the room — уже внутри комнаты. Into the room — пересечь границу и оказаться внутри. Сравни Sit in the car и Get into the car.','prepmov.c'],
  crossing:['Через или сквозь','У across важны две стороны, как в across the street. Through подчёркивает путь через внутреннее пространство, как в through the tunnel.','prepmov.d'],
  verbLink:['Предлог после глагола','Проверь, как глагол присоединяет дополнение. Сохраняй короткую связку целиком, например listen to music, wait for a friend или depend on the result.','vprep.a'],
  directObject:['Глагол без предлога','Сравни talk about a problem и discuss a problem. У discuss, enter и reach дополнение стоит прямо после глагола.','vprep.c'],
  adjectiveLink:['Предлог после прилагательного','Повтори пару целиком, например good at chess, proud of a friend, interested in art. Смена предлога может изменить смысл. Сравни good at running и good for your health.','vprep.b'],
  traffic:['Вид транспорта или место','By train отвечает на вопрос «как добрались?». On the train говорит, где ты находишься. Внутри легковой машины — in the car, пешком — on foot.','prepby.a'],
  limit:['Срок или продолжение','У действия есть крайний срок? Send it by six. Действие продолжается до границы? Wait until six.','timeprep.b'],
  timely:['По расписанию или вовремя для цели','On time — в назначенное время. In time — достаточно рано, чтобы успеть сделать что-то ещё. Сравни The bus was on time и We got there in time to eat.','timeprep.c'],
  viaIng:['Форма после предлога','После предлога действие принимает форму на -ing. Сравни I want to meet you и I look forward to meeting you. Во второй фразе to входит в устойчивое сочетание.','vprep.d'],
  contentOrder:['Порядок слов в косвенном вопросе','Оставь вопросительный порядок только во вводной части. Сравни Where is she? и Do you know where she is?','indq.a'],
  pastIf:['Условие в прошлом','Для нереализованного условия поставь had + третью форму после if. В результате используй would have + третью форму. If I had known, I would have called.','if3.b'],
  invert:['Вспомогательный глагол перед подлежащим','После отрицательного оборота в начале предложения вспомогательный глагол уходит перед подлежащим. I have never seen this → Never have I seen this.','invers.a'],
  boundary:['Граница предложений','Проверь границу частей предложения. Сравни It was cold, so we left и It was cold. However, we stayed.','sentb.d']
 }
 const base={goes:'go',has:'have',does:'do',studies:'study',watches:'watch',teaches:'teach',tries:'try',plays:'play',works:'work',likes:'like',lives:'live',speaks:'speak',knows:'know',eats:'eat',drinks:'drink',swims:'swim',runs:'run',wants:'want',drives:'drive',needs:'need',reads:'read',gets:'get',starts:'start',opens:'open',finishes:'finish'}
 const past={went:'go',saw:'see',ate:'eat',came:'come',bought:'buy',took:'take',made:'make',said:'say',wrote:'write',was:'be',were:'be',spoke:'speak',did:'do',had:'have',got:'get',thought:'think',knew:'know',left:'leave',met:'meet',ran:'run',drank:'drink',broke:'break',gave:'give',called:'call',watched:'watch',arrived:'arrive',played:'play',worked:'work',studied:'study',liked:'like'}
 const participle={went:'gone',saw:'seen',ate:'eaten',took:'taken',wrote:'written',did:'done',spoke:'spoken',knew:'known',drank:'drunk',broke:'broken',gave:'given'}
 function bare(word){return base[word]||word.replace(/ies$/,'y').replace(/(sh|ch|ss|x|o)es$/,'$1').replace(/s$/,'')}
 function detect(it,given){
  if(!given||!trackable(it))return
  const key=skillKey(it),actual=canon(given),expected=canon(it.ans[0])
  const focus=negativeFocus(it.id)
  if(focus==='negProcess'&&/\b(?:do|does) not (?:working|riding|watching)\b/.test(actual))return focus
  if(focus==='negState'&&/\b(?:am|is|are) not (?:believe|know|understand|like)\b/.test(actual))return focus
  if(key==='prep.b'&&/^(in|on|at)\b/.test(actual)&&!expected)return 'bareDate'
  if(!actual)return
  if(it.u==='sentb'&&it.ans.some(answer=>actual===canon(answer)))return 'boundary'
  if(key==='rusmist.a'&&/\b(?:am|are|is) (?:agree|depends?)\b/.test(actual))return 'agree'
  if(key==='rusmist.b'&&/\b(?:advices|informations|furnitures|an advice|an information)\b/.test(actual))return 'mass'
  if(key==='agree.a'&&/\b(?:people|news|police)\b/i.test(it.q||'')&&(/^(is|are)$/.test(actual)&&/^(is|are)$/.test(expected)||/^(was|were)$/.test(actual)&&/^(was|were)$/.test(expected)))return 'plural'
  const a=actual.split(' '),e=expected.split(' ')
  // Compare the first differing word, including inside a translated sentence.
  let i=0
  while(i<a.length&&a[i]===e[i])i++
  const got=a[i],want=e[i]
  if(key==='prep.b'&&['in','on','at'].includes(got)&&(!want||['last','next','this','every'].includes(want)))return 'bareDate'
  if(key==='vprep.c'&&['about','in','to','at','into','on'].includes(got)&&(!want||a[i+1]===want))return 'directObject'
  if(!got||!want)return
  const pair=words=>words.includes(got)&&words.includes(want)
  if(pair(['in','on','at'])){
   if(key==='prep.a')return 'pointTime'
   if(key==='prep.c')return 'fixedPlace'
   if(key==='timeprep.c')return 'timely'
  }
  if(it.u==='prepmov'&&pair(['in','into']))return 'movement'
  if(it.u==='prepmov'&&pair(['through','across']))return 'crossing'
  if(key==='timeprep.b'&&pair(['by','until','till']))return 'limit'
  if(key==='prepby.a'&&pair(['by','on','in','at','with']))return 'traffic'
  if(['vprep.d','vprep3.d','prepc1.d','cprep.d'].includes(key)&&/ing$/.test(want)&&!got.endsWith('ing'))return 'viaIng'
  if(pair(['in','on','at','of','to','for','from','with','about','after','by'])){
   if(key==='vprep.b'||it.u==='adjprep')return 'adjectiveLink'
   if(key==='vprep.a'||it.u==='vprep2'||it.u==='vprep3')return 'verbLink'
  }
  if(it.u==='indq'&&/^(is|are|was|were|do|does|did|can|will|have|has)$/.test(got)&&!actual.startsWith('do you know'))return 'contentOrder'
  if(it.u==='if3'&&got==='would'&&want==='had')return 'pastIf'
  if(['invers','invers2'].includes(it.u)&&/^(i|we|you|he|she|they|it)$/.test(got)&&/^(is|are|have|has|had|does|did|do|should|can|will)$/.test(want))return 'invert'
  if(['be1','be2','pc1','pc2'].includes(it.u)&&pair(['am','is','are']))return 'be'
  if(pair(['was','were'])&&['was','past2','pastc'].includes(it.u))return 'was'
  if(['ps2','ps3'].includes(it.u)&&pair(['do','does']))return 'does'
  if(it.u==='ps1'&&(bare(got)===want||bare(want)===got))return 'third'
  if(['ps2','ps3'].includes(it.u)&&bare(got)===want&&(/does\b/.test(expected)||/does\b/.test(canon(it.q||''))))return 'double'
  if(it.u==='past2'&&(past[got]===want||bare(got)===want)&&(/\bdid\b/.test(expected)||/\bdid\b/.test(canon(it.q||''))))return 'did'
  if(key==='can.a'&&(got==='to'&&a[i+1]===want||bare(got)===want||got===want+'ing'))return 'modal'
  if(['pp1','pp2','ppc'].includes(it.u)){
   if(pair(['have','has']))return 'have'
   if(participle[got]===want)return 'perfect'
  }
  if(pair(['a','an'])&&['art','art2','art3','artnames','be1'].includes(it.u))return 'sound'
  if(it.u==='forsince'&&pair(['for','since']))return want==='for'?'duration':'start'
  if((key==='if1.a'||key==='if2.d')&&got==='will')return 'future'
  if(it.u==='if2'&&got==='would'&&['a','b','c'].includes(it.rule)&&!expected.startsWith('would'))return 'would'
  if(key==='pcps.c'&&/\b(am|is|are)\b.*ing\b/.test(actual))return 'state'
  if(it.u==='comp'&&/\bmore (better|worse)\b/.test(actual))return 'compare'
 }
 // Build these once. A single have/has mistake belongs to either simple
 // agreement or the perfect, even if a different sentence has the other one.
 const singular='he|she|it|my brother|my sister|my friend|my mother|my father'
 const perfectForms='been|gone|done|taken|said|finished|seen|worked|had|lived|studied|written|known|visited|made|met|learned|learnt|started|eaten|spoken|tried|read|bought|found|come|left|called|played'
 const perfectTail='(?:(?:already|just|never|always) )?(?:'+perfectForms+')'
 const simpleHave=new RegExp('^('+singular+') have\\b(?! (?:'+perfectTail+')\\b)','im')
 const perfectHave=new RegExp('^('+singular+') have ('+perfectTail+')\\b','im')
 const perfectHas=new RegExp('^(i|they|we|you) has ('+perfectTail+')\\b','im')
 const presentMistake='('+Object.keys(base).join('|')+')\\b'
 const pastMistake='('+Object.keys(past).filter(v=>v!=='was'&&v!=='were').join('|')+')\\b'
 const wrongDo=new RegExp("^("+singular+") (?:don't|do not)\\b(?: "+presentMistake+")?",'im')
 const doubleNeg=new RegExp("\\b(doesn't|does not) "+presentMistake,'i')
 const doubleQuestion=new RegExp('^does ('+singular+') '+presentMistake,'im')
 const didNeg=new RegExp("\\b(didn't|did not) "+pastMistake,'i')
 const didQuestion=new RegExp('^did ('+singular+'|you|we|they|i) '+pastMistake,'im')
 // Match narrow, high-confidence fragments. The learner confirms each kind
 // before it contributes to speech history. Keep at most one example per kind.
 function scan(input){
  const text=input.replace(/[’‘]/g,"'").replace(/([.?!])\s+/g,'$1\n').trim(),hits=[]
  const match=(code,re,fix)=>{
   const m=text.match(re)
   if(!m||hits.some(h=>h.code===code))return
   if(code==='bareDate'&&/\b(depends?|relies|rely) $/i.test(text.slice(0,m.index)))return
   let suggestion=fix(...m.slice(1).map(x=>x?.toLowerCase()))
   if(/^[A-Z]/.test(m[0]))suggestion=suggestion[0].toUpperCase()+suggestion.slice(1)
   hits.push({code,part:m[0],fix:suggestion})
  }
  // Start-of-sentence checks avoid treating questions like "Does she work?" as affirmative.
  // Modal need has no -s in phrases such as 'She need not go'.
  match('negProcess',/^i (?:don't|do not) (working|using|watching|riding)\b/im,v=>"I'm not "+v)
  match('negState',/^i(?:'m| am) not (believe|know|understand)\b/im,v=>"I don't "+v)
  match('third',/^(he|she|it|my brother|my sister|my friend) (work|play|study|live|drive|need(?!\s+(?:not|never|only|hardly)\b|n['’]t)|speak|like|go|want)\b/im,(p,v)=>p+' '+({go:'goes',study:'studies'}[v]||v+'s'))
  match('third',simpleHave,p=>p+' has')
  match('be',/^(he|she|it) (?:are|am)\b/im,p=>p+' is')
  match('does',wrongDo,(p,v)=>p+" doesn't"+(v?' '+base[v]:''))
  match('agree',/\b(i am|i'm|we are|we're|they are|they're|you are|you're) agree\b/i,p=>p.split(/[ ']/)[0]+' agree')
  match('agree',/\b(it is|it's) depends\b/i,()=> 'it depends')
  match('mass',/\b(advices|informations|furnitures)\b/i,v=>v.slice(0,-1))
  // The article may belong to a head noun, as in "an information desk".
  match('mass',/\ban (advice|information)(?=[ \t]*(?:$|[.!?,;:]|\b(?:about|on|from|regarding|concerning|for)\b))/im,v=>'a piece of '+v)
  match('plural',/^(people|the police) is\b/im,p=>p+' are')
  match('plural',/^the news are\b/im,()=> 'the news is')
  match('double',doubleNeg,(aux,v)=>aux+' '+base[v])
  match('double',doubleQuestion,(p,v)=>'does '+p+' '+base[v])
  match('did',didNeg,(aux,v)=>aux+' '+past[v])
  match('did',didQuestion,(p,v)=>'did '+(p==='i'?'I':p)+' '+past[v])
  match('modal',/^(he|she|it|you|we|they|i) (can|could) to (go|work|play|speak|drive|help|come|read|swim|study|see|do|buy|learn)\b/im,(p,aux,v)=>p+' '+aux+' '+v)
  match('perfect',/\b(have|has|had) (went|saw|ate|took|wrote|did|spoke|knew|drank|broke|gave)\b/i,(aux,v)=>aux+' '+participle[v])
  match('duration',/\bsince ((?:\d+|two|three|four|five|six|seven|eight|nine|ten) (?:years|months|weeks|days|hours))(?=[ \t]*(?:$|[.!?,;:]|\b(?:now|already|without)\b))/im,t=>'for '+t)
  match('compare',/\bmore (better|worse)\b/i,adj=>adj)
  match('sound',/\ba (hour|honest|honour|honor|apple|orange|engineer)\b/i,v=>'an '+v)
  match('sound',/\ban (university|useful|European|uniform|user)\b/i,v=>'a '+(v==='european'?'European':v))
  match('have',perfectHave,(p,v)=>p+' has '+v)
  match('have',perfectHas,(p,v)=>(p==='i'?'I':p)+' have '+v)
  match('was',/^(we|you|they) was\b/im,p=>p+' were')
  match('start',/\b(have|has) (lived|worked|studied) (here|there) for ((?:19|20)\d{2})\b/i,(aux,v,p,y)=>aux+' '+v+' '+p+' since '+y)
  // The learner can accept or dismiss each suggestion before saving.
  match('pointTime',/\b(?:on|at) (the (?:morning|evening|afternoon))(?=[ \t]*(?:$|[.?!,]))/im,x=>'in '+x)
  match('bareDate',/\b(?:in|on|at) ((?:last|next|this|every) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month|year|summer|winter))(?=[ \t]*(?:$|[.?!,]))/im,x=>x.replace(/\b([a-z])([a-z]+day)$/,(m,a,b)=>a.toUpperCase()+b))
  match('verbLink',/\b(depends?|depended|depending) (?:from|of) ((?:the|my|your|our|their|his|her) (?:weather|price|cost|answer|schedule|result|results|decision|plan))\b/i,(v,x)=>v+' on '+x)
  match('verbLink',/\b(listen|listens|listened|listening) (music|the radio|my favourite song|my favorite song)(?=[ \t]*(?:$|[.?!,]|\b(?:every|at|on|in|while|and)\b))/im,(v,x)=>v+' to '+x)
  match('adjectiveLink',/\binterested (?:on|at|for) (music|art|history|learning|studying|reading|science)\b/i,x=>'interested in '+x)
  match('directObject',/\b(discuss|discussed|discusses|discussing) about (the|my|your|our|their|this|that|a) (problem|issue|plan|idea|project|schedule|question|matter|results)\b/i,(v,x,n)=>v+' '+x+' '+n)
  match('traffic',/\b(go|went|travel|travelled|traveled|come|came) by foot(?=[ \t]*(?:$|[.?!,]|\b(?:to|from|every)\b))/im,v=>v+' on foot')
  match('viaIng',/\b(look|looks|looking|looked) forward to (meet|see|visit|hear|work|travel|speak|join) (you|them|him|her|us|with|from|again|there)\b/i,(v,act,x)=>v+' forward to '+(act==='travel'?'travelling':act+'ing')+' '+x)
  return hits
 }
 function explain(code){
  if(!Object.hasOwn(forms,code))return ''
  const [title,body]=forms[code]
  return '<div class="cause"><b>'+esc(title)+'</b><div>'+esc(body)+'</div></div>'
 }
 function train(code){
  const key=forms[code][2],u=UNIT(key.split('.')[0])
  if(clinicCheckpoint()){go('review');tip('Сначала заверши начатую тренировку по ошибкам.',3500);return}
  startSession({kind:'clinic',q:clinicQueue([{key,u,cause:code,h:clinicHistory()[key]||[]}],5)})
 }
 return {forms,detect,scan,explain,train}
})()
