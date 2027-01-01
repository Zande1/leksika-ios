/* Keep this practice separate from course tests. Stable IDs are group + source row. */
const Prepositions=(()=>{
 const bank=new Map(),groups=PrepGroups.map(([key,level,name,label,title,rule,rows])=>{
  const cards=rows.split('\n').map((line,i)=>{
   const [q,ru,answer,distractors,why]=line.split('|'),id=key+'.'+i
   const correct=q.replace('_',answer==='—'?'':answer).replace(/ +/g,' ')
   const card={id,key,q,ru,answer,options:[answer,...distractors.split(',')],why,correct}
   bank.set(id,card)
   return card
  })
  return {key,level,name,label,title,rule,cards}
 })
 const byKey=new Map(groups.map(g=>[g.key,g]))
 const levels=['A1','A2','B1','B2','C1']
 const orders=new Map(),ALL='mix',ERRORS='fix',DUE='due'
 const names={mix:'Вперемешку',fix:'Разбор ошибок',correction:'Исправление',due:'Повторение'}
 // Shared artwork keeps the landmark fixed while the location or direction changes.
 const scenes={
  place:[
   ['in','Внутри','The ball is in the box.','Мяч в коробке.'],
   ['on','На поверхности','The ball is on the box.','Мяч на коробке.'],
   ['at','У ориентира','Meet me at the gate.','Встретимся у ворот.'],
   ['to','По направлению к цели','Walk to the gate.','Подойди к воротам.'],
   ['into','Снаружи внутрь','It rolled into the box.','Он закатился в коробку.'],
   ['onto','На поверхность','It jumped onto the box.','Он запрыгнул на коробку.'],
   ['from','От исходной точки','Walk from the gate.','Иди от ворот.'],
   ['out of','Изнутри наружу','It rolled out of the box.','Он выкатился из коробки.']
  ],
  path:[
   ['across','С одного берега на другой','Swim across the river.','Переплыви реку.'],
   ['along','Вдоль берега','Walk along the river.','Иди вдоль реки.'],
   ['through','Сквозь пространство','Walk through the tunnel.','Пройди через тоннель.'],
   ['past','Мимо ориентира','Walk past the gate.','Пройди мимо ворот.'],
   ['over','Выше препятствия','Jump over the box.','Перепрыгни через коробку.'],
   ['under','Под препятствием','Walk under the bridge.','Пройди под мостом.']
  ],
  position:[
   ['under','Под предметом','It is under the table.','Он под столом.'],
   ['above','Выше, без касания','It is above the table.','Он над столом.'],
   ['between','Между отдельными предметами','It is between two boxes.','Он между двумя коробками.'],
   ['among','Среди группы предметов','It is among the boxes.','Он среди коробок.'],
   ['next to','Вплотную к предмету','It is next to the box.','Он рядом с коробкой.']
  ],
  when:[
   ['in','Весь период','I was born in May.','Я родился в мае.'],
   ['on','Конкретный день','We met on Monday.','Мы встретились в понедельник.'],
   ['at','Точное время','We met at ten.','Мы встретились в десять.']
  ],
  duration:[
   ['for','Длительность','I stayed for two hours.','Я пробыл там два часа.'],
   ['since','От начала до сих пор','I’ve been here since ten.','Я здесь с десяти.'],
   ['during','Внутри события','He called during lunch.','Он позвонил во время обеда.']
  ],
  deadline:[
   ['by','До срока, можно раньше','Send it by ten.','Отправь до десяти включительно.'],
   ['until','Непрерывно до конца','Stay until ten.','Останься до десяти.'],
   ['in','Через указанный промежуток','I’ll call in an hour.','Я позвоню через час.'],
   ['within','В любой момент в пределах срока','Reply within an hour.','Ответь в течение часа.']
  ]
 }
 function scene(k,kind,desc){
  const box=(x,y,w=90,h=51)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#9ad3bf" stroke="#146456" stroke-width="2.5"/><path d="M${x+6} ${y+6}h${w-12}" stroke="#dbf2dd" stroke-width="3"/>`
  const dot=(x,y,r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f58940" stroke="#87390c" stroke-width="2.2"/>`
  const arrow=d=>`<path d="${d}" fill="none" stroke="#a34713" stroke-width="3.5" stroke-linecap="round" marker-end="url(#ppArrow)"/>`
  const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#144f46" font-family="system-ui,sans-serif" font-weight="650" font-size="12">${s}</text>`
  const gate='<path d="M129 94V28H180V94M138 93V40H171V93M129 35H180M145 42V93M156 42V93M165 42V93" stroke-width="4" stroke="#166456" fill="none"/>'
  const table='<path d="M110 94V53H198V94M93 51H214" stroke-width="7" stroke="#166456" fill="none" stroke-linejoin="round"/>'
  const river='<path d="M114 3 C160 34 66 66 114 112 H199 C151 66 245 34 199 3Z" fill="#a2d8e6"/><path d="M141 11q6 6 12 0t12 0M141 92q6 6 12 0t12 0" fill="none" stroke="#fff" stroke-width="3"/>'
  const card=box(109,43)
  let pic=''
  if(kind==='when'){
   if(k==='at')pic='<circle cx="154" cy="55" r="42" stroke="#166456" stroke-width="3" fill="#fff"/><path d="M154 19V23M154 86V90M118 55H122M186 55H190M154 25V55L133 43" fill="none" stroke="#166456" stroke-width="4"/>'+dot(154,55,5)+text(226,58,'10:00')
   else{
    pic=box(67,9,174,94)+text(154,26,'MAY')+'<rect x="73" y="31" width="162" height="66" rx="4" fill="#fff"/>'
    for(let i=0;i<31;i++)pic+=`<rect x="${80+i%7*22}" y="${35+Math.floor(i/7)*12}" rx="2.5" width="16" height="9" fill="${k==='in'||i===14?'#df7135':'#dae5e1'}"/>`
    if(k==='on')pic+=arrow('M32 63H69')
   }
  }else if(kind==='deadline'||kind==='duration'){
   const [left,right,x]=({for:['10:00','12:00'],since:['10:00','сейчас'],during:['12:00','13:00',161],by:['08:00','10:00',176],until:['08:00','10:00'],in:['сейчас','+1 ч',250],within:['сейчас','+1 ч',116]})[k]
   pic='<path d="M24 55H284M58 42V69M250 42V69" stroke="#608e81" stroke-width="2.5"/>'+text(58,88,left)+text(250,88,right)
   pic+=text(154,26,({for:'2 часа',since:'с десяти',during:'обед',by:'крайний срок',until:'всё это время',in:'через час',within:'в течение часа'})[k])
   pic+=k==='in'?arrow('M58 55H233'):`<path d="M58 55H250" stroke="#218171" stroke-width="8" ${['by','within'].includes(k)?'stroke-dasharray="6 4"':''}/>`
   if(x)pic+=dot(x,55)
   if(k==='since')pic+=dot(58,55)
   if(k==='by'||k==='until')pic+='<path d="M250 35V70" stroke="#923b10" stroke-width="4"/>'
  }else{
   pic='<path d="M28 96H280" stroke="#9eccc0" stroke-width="2"/>'
   switch(k){
    case 'at':pic+=gate+dot(111,85);break
    case 'to':pic+=gate+dot(43,85)+arrow('M57 85H111');break
    case 'from':pic+=gate+dot(113,85)+arrow('M98 85H43');break
    case 'in':pic+=card+dot(154,73);break
    case 'on':pic+=card+dot(154,32);break
    case 'into':pic+=card+dot(43,72)+arrow('M57 72H154');break
    case 'out of':pic+=card+dot(154,72)+arrow('M140 72H43');break
    case 'onto':pic+=card+dot(42,86)+arrow('M48 72Q76 -21 147 32');break
    case 'across':pic+=river+dot(58,60)+arrow('M72 60H250');break
    case 'along':pic+=river+dot(80,100)+arrow('M72 87C52 54 100 48 90 14');break
    case 'through':pic+='<path d="M95 95V65a59 49 0 0 1 118 0V95Z" fill="#68ae98"/><path d="M114 95V68a40 35 0 0 1 80 0V95Z" fill="#d6ede3"/>'+dot(46,70)+arrow('M63 70H259');break
    case 'past':pic+=gate+dot(48,102)+arrow('M62 102H262');break
    case 'over':pic+=box(109,60,90,35)+dot(49,83)+arrow('M57 70Q150 -50 254 80');break
    case 'under':pic+=kind==='path'?table+dot(45,76)+arrow('M60 76H258'):table+dot(154,84);break
    case 'above':pic+=table+dot(154,22);break
    case 'next to':pic+=card+dot(214,84);break
    case 'between':pic+=box(56,43,60)+box(192,43,60)+dot(154,84);break
    case 'among':pic+=[[105,18],[150,10],[190,18],[127,69],[176,68],[80,55],[213,55]].map(([x,y])=>box(x,y,23,23)).join('')+dot(153,51);break
   }
  }
  return `<svg class="ppScene" viewBox="0 0 308 112" role="img" aria-label="${esc(k+' — '+desc)}"><defs><marker id="ppArrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#a34713"/></marker></defs>${pic}</svg>`
 }
 const button=(id,label,p='')=>`<button class="btn ${p}" id="${id}">${esc(label)}</button>`
 const audioButton=()=>CAN_SPEAK?button('ppHear','Послушать','sm'):''
 const modeOk=key=>byKey.has(key)||[ALL,ERRORS,DUE,'correction'].includes(key)
 function state(){
  if(!S.preps||typeof S.preps!=='object'||Array.isArray(S.preps))S.preps={}
  const p=S.preps
  for(const key of ['stats','runs'])if(!p[key]||typeof p[key]!=='object'||Array.isArray(p[key]))p[key]={}
  return p
 }
 function valid(run){
  return !!(run&&Array.isArray(run.q)&&run.q.length>0&&run.q.length<=20&&Array.isArray(run.answers)&&run.answers.length<=run.q.length&&Number.isInteger(run.i)&&run.i>=0&&run.i<run.q.length&&[run.i,run.i+1].includes(run.answers.length)&&new Set(run.q).size===run.q.length&&run.q.every((id,i)=>bank.has(id)&&(i>=run.answers.length||bank.get(id).options.includes(run.answers[i]))))
 }
 function paused(mode){
  if(!modeOk(mode))return
  const run=S.preps?.runs?.[mode]
  if(valid(run))return run
 }
 const stat=id=>S.preps?.stats?.[id]||{}
 const count=n=>n+' '+plural(n,'вопрос','вопроса','вопросов')
 const cards=[...bank.values()]
 const ready=c=>!!stat(c.id).due&&stat(c.id).due<=dayKey()
 const missed=c=>!!stat(c.id).wrong
 const passed=c=>!!stat(c.id).correct
 const streaks=c=>Number(stat(c.id).streak)||0
 const sequence=list=>shuffle(list).sort((a,b)=>+ready(b)-+ready(a)||+missed(b)-+missed(a)||streaks(a)-streaks(b))
 const getTitle=m=>byKey.get(m)?.name||names[m]
 // Keep a separate checkpoint for each set so reading a rule never discards a drill.
 function begin(mode){
  if(!modeOk(mode))return
  const p=state()
  if(!paused(mode)){
   let list=byKey.get(mode)?.cards
   if(mode===ERRORS)list=cards.filter(missed)
   if(mode===DUE)list=cards.filter(ready)
   if(mode===ALL){
    const ceiling=({a:1,b:2,c:3,d:4,e:4})[S.lv]??1
    const scope=groups.filter(g=>levels.indexOf(g.level)<=ceiling)
    const ranked=shuffle(scope).map(g=>sequence(g.cards))
    list=ranked.map(rows=>rows[0])
    if(list.length<10)list.push(...ranked.map(rows=>rows[1]).slice(0,10-list.length))
   }
   if(!list?.length)return go('preps')
   const q=sequence(list).slice(0,byKey.has(mode)?20:10).map(c=>c.id)
   p.runs[mode]={q,i:0,answers:[]}
  }
  p.last=mode
  saveNow();go('preps','drill')
 }
 function diagram(kind,first=0){
  const pool=scenes[kind],box=$('#ppAtlas')
  if(!box||!pool)return
  box.innerHTML=`<div class="ppChips" role="group" aria-label="Сравнить предлоги">${pool.map(([word],i)=>`<button type="button" data-scene="${i}" aria-pressed="false" lang="en">${word}</button>`).join('')}</div><div id="ppPic" aria-live="polite"></div>`
  function select(index){
   stopGrammarSpeech()
   const [label,desc,line,ru]=pool[index]
   box.querySelectorAll('button[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
   $('#ppPic').innerHTML=scene(label,kind,desc)+`<div class="ppLegend"><strong>${esc(label)} · ${esc(desc)}</strong>${audioButton()}</div><div lang="en" class="ppSentence">${esc(line)}</div><div class="muted">${esc(ru)}</div>`
   if($('#ppHear'))$('#ppHear').onclick=()=>speak(line)
  }
  box.querySelectorAll('[data-scene]').forEach((b,i)=>b.onclick=()=>select(i))
  select(first)
 }
 let query=''
 function searchText(g){
  return [g.name,g.label,g.title,g.rule,g.level,...g.cards.flatMap(c=>[c.answer,c.correct,c.ru])].join(' ').toLowerCase().replace(/ё/g,'е')
 }
 const searchable=new Map(groups.map(g=>[g.key,searchText(g)]))
 function home(){
  const last=S.preps?.last,ongoing=paused(last),due=cards.filter(ready).length,fix=cards.filter(missed).length,n=cards.filter(passed).length
  const shelf=levels.map(l=>`<section class="ppGroup"><h2 class="section-name">${l}</h2><div class="stack">${groups.filter(g=>g.level===l).map(g=>{
   const ok=g.cards.filter(passed).length,left=g.cards.filter(missed).length,run=paused(g.key)
   return `<button class="ppTopic" data-prep="${g.key}"><span><strong>${g.name}</strong><small>${g.label}</small>${run||left?`<small class="ppHint">${run?'Продолжить · '+(run.i+1)+' из '+run.q.length:'Разобрать · '+left}</small>`:''}</span><span class="ppScore">${ok===g.cards.length?'✓ ':''}${ok}/${g.cards.length} ›</span></button>`
  }).join('')}</div></section>`).join('')
  const action=(key,id,title,n)=>n||paused(key)?button(id,(paused(key)?'Продолжить · ':'')+title+(n?' · '+n:'')):''
  $('#view').innerHTML=`<section class="panel pp"><div class="ppLegend"><h2>Английские предлоги</h2><small>${n} / ${bank.size}</small></div>
    <div class="track"><i style="width:${n*100/bank.size}%"></i></div>
    <div class="muted small">${groups.length} тем · выбери предлог, чтобы сравнить примеры.</div><div id="ppAtlas"></div>
    ${ongoing?button('ppResume','Продолжить · '+getTitle(last)+' · '+(ongoing.i+1)+'/'+ongoing.q.length,'primary'):''}
    <div class="ppActions">${last!==ALL||!ongoing?button('ppMix','Вперемешку · 10',ongoing?'':'primary'):''}${last!==ERRORS||!ongoing?action(ERRORS,'ppFix','Ошибки',fix):''}${last!==DUE||!ongoing?action(DUE,'ppDue','Повторить',due):''}</div></section>
    <input id="ppSearch" type="search" aria-label="Поиск по предлогам и примерам" placeholder="Например, to, next week, место"><div class="muted" id="ppNone" hidden>Ничего не нашлось. Попробуй другое слово.</div>${shelf}`
  diagram('place')
  const search=$('#ppSearch')
  function filter(){
   query=search.value
   const words=query.toLowerCase().replace(/ё/g,'е').match(/[а-яa-z0-9]+/g)||[]
   let any=false
   for(const section of document.querySelectorAll('.ppGroup')){
    let visible=false
    section.querySelectorAll('[data-prep]').forEach(b=>{
     const text=searchable.get(b.dataset.prep)
     b.hidden=words.some(w=>/^[a-z]+$/.test(w)?!new RegExp('\\b'+w+'\\b').test(text):!text.includes(w))
     visible=visible||!b.hidden
    })
    section.hidden=!visible;any=any||visible
   }
   $('#ppNone').hidden=any
  }
  search.value=query;search.oninput=filter;filter()
  for(const [id,m] of [['ppResume',last],['ppMix',ALL],['ppFix',ERRORS],['ppDue',DUE]])if($('#'+id))$('#'+id).onclick=()=>begin(m)
  document.querySelectorAll('[data-prep]').forEach(b=>b.onclick=()=>go('preps',b.dataset.prep))
 }
 function lesson(g){
  const run=paused(g.key)
  const kind=({where:'place',to:'place'})[g.key]||g.key,visual=!!scenes[kind]
  const labels=new Set(),examples=g.cards.filter(c=>{
   if(labels.has(c.answer)&&c.answer!=='—')return false
   labels.add(c.answer);return true
  })
  const startLabel=run?'Продолжить · '+(run.i+1)+' / '+run.q.length:'Практика · '+count(g.cards.length)
  $('#view').innerHTML=`<section class="panel pp"><div class="ppKicker">${g.level} · ${g.name}</div>
   <h2>${g.title}</h2><div>${esc(g.rule)}</div>${button('ppStart',startLabel,'primary')}${visual?'<div id="ppAtlas"></div>':''}</section>
   <section class="panel pp"><h2>Примеры</h2>${examples.map(c=>{
    const [before,after]=c.q.split('_')
    return `<div class="ppExample"><div class="ppSentence" lang="en">${esc(before)}<b>${c.answer==='—'?'':esc(c.answer)}</b>${esc(after)}</div><div class="muted">${esc(c.ru)}</div>
     <details><summary>Почему так?</summary>${esc(c.why)}</details>${CAN_SPEAK?`<button class="btn sm" data-say="${c.id}">Послушать</button>`:''}</div>`
   }).join('')}${button('ppAgain',startLabel,'primary')}</section>`
  if(visual)diagram(kind,g.key==='to'?3:0)
  $('#ppStart').onclick=$('#ppAgain').onclick=()=>begin(g.key)
  document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>speak(bank.get(b.dataset.say).correct))
 }
 const positive=n=>Number.isSafeInteger(n)&&n>0?n:0
 function record(card,choice,helped){
  const stats=state().stats,id=card.id,prev=stat(id),ok=card.answer===choice&&!helped,today=dayKey()
  const fresh=prev.date!==today,early=ok&&!prev.wrong&&prev.due>today
  const streak=ok?Math.min(5,positive(prev.streak)+(fresh&&!early?1:0)):0
  // Count the first daily answer, but extend spacing only on a due review.
  // Correcting a mistake on the same day schedules tomorrow, never a long interval.
  if(fresh){
   const rec=dayRec();rec.n=positive(rec.n)+1;rec.ok=positive(rec.ok)+Number(ok)
  }
  stats[id]={n:positive(prev.n)+Number(fresh),ok:positive(prev.ok)+Number(ok&&fresh),streak,
   wrong:card.answer===choice?'':choice,correct:ok,date:today,due:early?prev.due:addDays([1,1,3,7,14,30][streak])}
 }
 function wrongHint(c,choice){
  if(choice===c.answer)return 'Верно'
  if(choice==='—')return 'Здесь нужен предлог '+c.answer
  if(c.answer==='—')return 'Убери '+choice+' — здесь нет предлога'
  const contrast={
   when:{at:'точный момент',in:'более длинный период',on:'день или дата'},
   where:{at:'ориентир',in:'внутри',on:'на поверхности'},
   to:{in:'положение внутри',into:'движение внутрь',on:'положение на поверхности',onto:'движение на поверхность',from:'откуда',to:'куда',at:'где'},
   duration:{for:'как долго',since:'с какого момента',during:'во время чего'},
   deadline:{by:'крайний срок',until:'продолжение действия',within:'в пределах срока',in:'через промежуток'},
   purpose:{to:'адресат передачи',for:'в чьих интересах'},
   path:{through:'сквозь',along:'вдоль',across:'поперёк',past:'мимо',over:'над',under:'под'}
  }[c.key]?.[choice]
  return choice+(contrast?' — '+contrast:'')+'. Здесь подходит '+c.answer
 }
 function drill(){
  const p=state(),mode=p.last,run=paused(mode)
  if(!run)return go('preps')
  const card=bank.get(run.q[run.i]),answer=run.answers[run.i],done=answer!==undefined,ok=answer===card.answer
  const [before,after]=card.q.split('_')
  if(!orders.has(card.id))orders.set(card.id,shuffle(card.options))
  const options=orders.get(card.id),length=run.q.length
  $('#view').innerHTML=`<section class="panel pp"><div class="ppLegend"><strong>${getTitle(mode)}</strong><small>${run.i+1} / ${length}</small></div>
    <div class="track"><i style="width:${(run.i+Number(done))*100/length}%"></i></div>
    <div class="ppQuestion" lang="en">${esc(before)}<b>${done?(card.answer==='—'?'':card.answer):'___'}</b>${esc(after)}</div>
    <div class="muted">${esc(card.ru)}</div>
    <div class="ppOptions">${options.map((opt,i)=>{
     const right=done&&opt===card.answer,bad=done&&!ok&&opt===answer
     return `<button data-pp-opt="${i}" class="btn ${right?'ppYes':bad?'ppNo':''}" ${done?'disabled':''}>${right?'✓ ':bad?'✕ ':''}${opt==='—'?'Без предлога':esc(opt)}</button>`
    }).join('')}</div>
    ${done?`<div role="status" class="ppFeedback ${ok?'ppYes':'ppNo'}"><strong>${run.hints?.[run.i]&&ok?'Верно с подсказкой · повтори завтра':esc(wrongHint(card,answer))}</strong><div>${esc(card.why)}</div></div>
     <div class="ppActions">${audioButton()}${button('ppNext',run.i+1===length?'Итоги':'Дальше →','primary')}</div>
     <button id="ppRule" class="btn">К правилу · ${byKey.get(card.key).name}</button>`:run.hints?.[run.i]?esc(byKey.get(card.key).rule):button('ppHint','Подсказка · правило')}</section>`
  if(done){
   if($('#ppHear'))$('#ppHear').onclick=()=>speak(card.correct)
   $('#ppNext').onclick=()=>{
    if(view.arg!=='drill'||paused(mode)!==run||run.q[run.i]!==card.id)return
    if(++run.i<length){saveNow();go('preps','drill');return}
    const wrong=run.q.filter((id,i)=>bank.get(id).answer!==run.answers[i])
    p.result={n:length,wrong,mode,helped:run.q.filter((id,i)=>run.hints?.[i]&&!wrong.includes(id)).length};delete p.runs[mode]
    p.last=Object.keys(p.runs).find(m=>paused(m))||''
    saveNow();go('preps','done')
   }
   $('#ppRule').onclick=()=>go('preps',card.key)
  }else{
   if($('#ppHint'))$('#ppHint').onclick=()=>{
    if(run.answers.length!==run.i)return
    if(!Array.isArray(run.hints))run.hints=[]
    run.hints[run.i]=true;saveNow();drill()
   }
   if(S.sound&&CAN_SPEAK)PARENT?.LXStudio?.prepareGrammar?.(spokenParts(card.correct))
   document.querySelectorAll('[data-pp-opt]').forEach(b=>b.onclick=()=>{
    if(view.arg!=='drill'||paused(mode)!==run||run.q[run.i]!==card.id||run.answers.length!==run.i)return
    const choice=options[Number(b.dataset.ppOpt)]
    run.answers.push(choice);record(card,choice,run.hints?.[run.i]);saveNow()
    drill()
    if(S.sound)speak(card.correct)
   })
  }
 }
 function done(){
  const r=S.preps?.result
  if(!r||!modeOk(r.mode)||!Array.isArray(r.wrong)||!r.wrong.every(id=>bank.has(id))||!positive(r.n)||r.wrong.length>r.n)return go('preps')
  const focus=[...new Set(r.wrong.map(id=>bank.get(id).key))]
  const retry=r.wrong.filter(id=>missed(bank.get(id)))
  $('#view').innerHTML=`<section class="panel pp"><div class="ppKicker">${getTitle(r.mode)}</div><h2>Без подсказки · ${r.n-r.wrong.length-positive(r.helped)} из ${r.n}</h2><div class="muted">${r.wrong.length||r.helped?'Повтори сложные примеры. Следующая проверка по ним появится завтра.':'Все ответы верны. Следующая проверка появится в разделе «Предлоги».'}</div>
   ${retry.length?button('ppRetry','Исправить ошибки · '+retry.length,'primary'):''}${focus.map(k=>`<button class="btn" data-rule="${k}">${byKey.get(k).name} · к правилу</button>`).join('')}
   ${button('ppHome','Ко всем предлогам',retry.length?'':'primary')}</section>`
  if($('#ppRetry'))$('#ppRetry').onclick=()=>{
   const p=state()
   const mode=paused(ERRORS)?'correction':ERRORS
   if(!paused(mode))p.runs[mode]={q:shuffle(retry),i:0,answers:[]}
   begin(mode)
  }
  document.querySelectorAll('[data-rule]').forEach(b=>b.onclick=()=>go('preps',b.dataset.rule))
  $('#ppHome').onclick=()=>go('preps')
 }
 function render(){
  $('#title').textContent='Предлоги'
  if(view.arg==='drill')return drill()
  if(view.arg==='done')return done()
  if(byKey.has(view.arg))return lesson(byKey.get(view.arg))
  return home()
 }
 function back(){
  const key=S.preps?.last
  if(view.arg==='drill'&&byKey.has(key))go('preps',key)
  else if(view.arg)go('preps')
  else go('course')
 }
 function banner(){
  const due=cards.filter(ready).length,fix=cards.filter(missed).length,active=paused(S.preps?.last)
  return `<button id="prepsBtn" class="quickLesson"><b>Предлоги</b><span>${active?'Продолжить · '+(active.i+1)+'/'+active.q.length:due?'К повторению · '+due:fix?'Ошибки · '+fix:'in · on · at · to · ещё'}</span><i aria-hidden="true">›</i></button>`
 }
 function review(){
  if(cards.some(missed))return begin(ERRORS)
  if(cards.some(ready))return begin(DUE)
  if(paused(S.preps?.last))return begin(S.preps.last)
  go('preps')
 }
 return {render,back,banner,review,active:()=>byKey.has(view.arg)||view.arg==='drill'&&!!paused(S.preps?.last),bank,groups}
})();
