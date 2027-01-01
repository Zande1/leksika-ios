// Leksika 1.2. No credentials in web storage or backups.
const Studio=(()=>{
const models={'':'',OpenAI:'gpt-4.1-mini',Gemini:'gemini-2.5-flash',DeepSeek:'deepseek-chat',OpenRouter:'openai/gpt-4.1-mini',Anthropic:''}
const presets={Apple:[],Kokoro:Array.from({length:11},(_,i)=>String(i)),OpenAI:['alloy','coral','sage','nova','onyx','shimmer','ash','echo','fable'],ElevenLabs:[],'Google Cloud':['en-US-Neural2-F','en-US-Neural2-D','en-GB-Neural2-A','en-AU-Neural2-B']}
const speakers=['Смешанный','Bella','Nicole','Sarah','Sky','Adam','Michael','Emma','Isabella','George','Lewis']
const skills={read:'Чтение',recall:'Вспоминание',hear:'На слух',write:'Правописание',talk:'Устный ответ'}
const settings=()=>({tts:'Apple',ai:'',day:0,month:0,unit:0,perK:0,fx:90,retention:90,gap:0,minutes:90,...LS.get('lx-studio',{})})
// Prepare the current answer or the start of the next reader page, locally only.
let wantedAudio=null,preparingAudio=false
async function prepareLocal(lines){
  if(!NATIVE)return
  const cfg=settings()
  wantedAudio=cfg.tts==='Kokoro'&&lines.length?{cfg,lines:lines.slice(0,3)}:null
  if(preparingAudio)return
  preparingAudio=true
  try{
    while(wantedAudio){
      const request=wantedAudio
      const text=request.lines.shift()
      try{await NB.call('preload',{...request.cfg,text,alternate:!!request.cfg.second&&/^[“"—]/.test(text)},120000)}
      catch{request.lines.length=0}
      if(wantedAudio===request&&!request.lines.length)wantedAudio=null
    }
  }finally{preparingAudio=false}
}
const direct=()=>NATIVE&&!!settings().ai
const chat=prompt=>NB.call('chatAPI',{...settings(),prompt},80000)
function mark(w,k,ok){
 const a=w.skills||{},[hit,n]=a[k]||[0,0]
 return {...w,skills:{...a,[k]:[hit+Number(ok),n+1]}}
}
function review(w,r,ok,counted,k){
 const s=settings()
 if(!ok||counted)r.w=mark(r.w,k,ok)
 if(s.fsrs&&window.FSRS&&(counted||!ok)){
  try{
   const f=FSRS.fsrs({request_retention:s.retention/100,enable_short_term:false})
   const now=new Date(),card=w.memory||FSRS.createEmptyCard(now)
   const next=f.next(card,now,ok?3:1).card
   r.w.memory=next
   if(ok){r.w.due=+next.due;r.w.interval=next.scheduled_days}
  }catch{toast('FSRS недоступен, применено обычное расписание')}
 }
 return r
}
let panel,stop=false,recording=false,run=0
const el=id=>panel.querySelector('#lx-'+id)
const btn=(id,t,primary=false)=>'<button type="button" class="btn '+(primary?'primary':'')+'" id="lx-'+id+'">'+esc(t)+'</button>'
const input=(id,t,v,type='text')=>'<label>'+esc(t)+'<input id="lx-'+id+'" type="'+type+'" '+(type==='number'?'step="any" min="0"':'')+' value="'+esc(v)+'"></label>'
const select=(id,t,opts,v)=>'<label>'+esc(t)+'<select id="lx-'+id+'">'+Object.entries(opts).map(([k,l])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'
const entries=a=>Object.fromEntries(a.map(x=>[x,x]))
function bind(id,action){
 const node=el(id);if(!node)return
 node.onclick=async()=>{node.disabled=true;try{await action()}catch(e){toast(e?.message||askErr(e)||'Не удалось выполнить действие')}finally{node.disabled=false}}
}
function close(replacing=false,hold=reading?.settingsPage!=null){
 stop=true;run++;if(!hold)spkTok++
 if(view==='read')practiceLabel()
 if(recording&&NATIVE){NB.post('recStop',{});recording=false}
 if(!hold){if(NATIVE)NB.post('stop');else window.speechSynthesis?.cancel()}panel?.remove();panel=null
 if(replacing!==true)StudyPlan.sync()
}
function show(title,html,activity=''){
 if(panel)close(true)
 if(reading?.settingsPage==null||view!=='settings')stopReading()
 stop=false
 panel=document.createElement('section');panel.id='lx-studio';panel.dataset.keepAi='';panel.dataset.activity=activity
 panel.innerHTML='<header>'+btn('back','‹ Назад')+'<b role="heading" aria-level="1" tabindex="-1" id="lx-heading">'+esc(title)+'</b>'+btn('exit','Закрыть')+'</header><main>'+html+'</main>'
 document.body.append(panel);StudyPlan.sync()
 const main=title==='Практика',prefs=view==='settings'
 if(main){el('heading').focus({preventScroll:true});el('back').hidden=true;el('exit').textContent='Настройки'}
 bind('exit',()=>{if(main)return config();close();if(view==='practice')jump('today')})
 bind('back',()=>prefs?close():home())
}
function attach(){
 if(!['today','read','cards'].includes(view)||session&&view==='cards')return
 const b=document.createElement('button');b.className='btn sm';b.textContent=view==='today'?'Тренировки и ИИ':'Практика';b.onclick=home;$('#topActions').prepend(b)
}
function config(){
 let s=settings(),p=s.ai,t=s.tts
 show('Голос и ИИ',(NATIVE?'':'<p>В браузере работает системный голос. Kokoro, облачные голоса и ИИ можно посмотреть в настройках. Подключение ключей доступно в приложении iOS.</p>')+'<h2>Озвучка</h2>'+select('tts','Движок',entries(Object.keys(presets)),t)+'<div id="lx-voices"></div>'+
 select('style','Манера речи OpenAI',{'Speak clearly, slowly, A2 English.':'A1–A2 · медленно','Use natural conversational English.':'B1–B2 · разговорно','Speak fluent English at native speed.':'C1–C2 · бегло','Speak as an IELTS examiner.':'IELTS','Speak with an Australian accent.':'Австралийский акцент'},s.style)+input('speed','Скорость • 0,5–2',rate,'number')+input('gap','Пауза между фразами • 0–5 с',s.gap,'number')+
 '<h2>Учебный ИИ</h2>'+select('ai','Провайдер',{'':'Без API · прежние настройки',...entries(Object.keys(models).filter(Boolean))},p)+input('model','ID модели',s.model||models[p])+
 '<h2>Расчётный бюджет</h2><p>Облачные сервисы получают текст задания или озвучки. Включай их только с согласия на передачу текста и оплату. Внеси свою оценку в долларах. Ноль блокирует новые платные запросы. Лимит действует на оценку, реальный счёт может быть выше.</p>'+
 input('unit','Один ответ ИИ • $',s.unit,'number')+input('perK','1000 символов речи • $',s.perK,'number')+input('day','В сутки • $',s.day,'number')+input('month','В месяц • $',s.month,'number')+input('fx','₽ за доллар',s.fx,'number')+
 '<div id="lx-used"></div><h2>Повторения</h2>'+select('fsrs','Расписание',{'off':'Обычное','on':'FSRS 6 · с нового ответа'},s.fsrs?'on':'off')+input('retention','Цель FSRS • 75–97 %',s.retention,'number')+input('minutes','Занятия в день • мин',s.minutes,'number')+
 '<div class="row">'+btn('save','Сохранить',true)+btn('test',NATIVE?'Проба голоса':'Голос браузера')+btn('ping','Проверить ИИ')+'</div><p>Проверки используют сохранённые настройки и могут стоить денег.</p>'+btn('clear','Очистить кеш аудио и ответов')+'<h2>Ключи iOS</h2><p>Ключ OpenAI общий для речи и заданий. Нажми на провайдера, чтобы добавить, заменить или удалить ключ.</p><div id="lx-keys"></div>')
 const headings=[...panel.querySelectorAll('main>h2')]
 for(const title of headings){
  const block=document.createElement('details'),label=document.createElement('summary')
  label.textContent=title.textContent;block.append(label);title.before(block)
  block.open=title===headings[0]
  while(title.nextElementSibling&&!title.nextElementSibling.matches('h2,.row,#lx-clear'))block.append(title.nextElementSibling)
  title.remove()
 }
 const keyPanel=el('keys').closest('details')
 if(keyPanel){el('save').parentNode.before(keyPanel);if(!NATIVE)keyPanel.hidden=true}
 function voicesUI(){
  el('style').parentElement.hidden=t!=='OpenAI'
  let list=presets[t],a=s.profiles?.[t]||{}
  const options=t==='Kokoro'?Object.fromEntries(list.map(i=>[i,speakers[i]+(i<7?' · США':' · Британия')])):entries(list)
  el('voices').innerHTML=t==='Apple'?'<p>Голос Apple выбирается в настройках читалки.</p>':
  (list.length?select('voice','Голос',options,a.voiceID):input('voice','Voice ID',a.voiceID||''))+
  (list.length?select('second','Для реплик с кавычками или тире',{'':'Тот же голос',...options},a.second):input('second','Второй Voice ID при необходимости',a.second||''))
  el('perK').value=a.perK||0
 }
 voicesUI()
 el('tts').onchange=e=>{t=e.target.value;voicesUI()}
 el('ai').onchange=e=>{p=e.target.value;el('model').value=s.models?.[p]?.id||models[p];el('unit').value=s.models?.[p]?.unit||0}
 const info=async()=>{
  if(!NATIVE)return
  const {keys,usage}=await NB.call('serviceInfo',{},5000)
  if(!panel||!el('keys'))return
  el('used').textContent='Оценка за день / месяц: '+usage.map(n=>(n*s.fx).toFixed(2)+' ₽').join(' / ')
  const names=[...new Set([...Object.keys(models),...Object.keys(presets)])].filter(x=>x&&!['Apple','Kokoro'].includes(x))
  el('keys').innerHTML=names.map((n,i)=>btn('key'+i,n+(keys.includes(n)?' ✓':''))).join(' ')
  names.forEach((name,i)=>bind('key'+i,async()=>{await NB.call('vault',{name});await info()}))
 }
 info().catch(()=>toast('Связка ключей недоступна'))
 bind('save',()=>{
  const number=(k,min=0,max=1e6)=>{const v=Number(el(k).value);if(!Number.isFinite(v)||v<min||v>max)throw Error('Проверь поле «'+el(k).parentElement.textContent+'»');return v}
  const a={voiceID:el('voice')?.value.trim()||'',second:el('second')?.value.trim()||'',perK:number('perK')}
  const model=el('model').value.trim(),unit=number('unit'),speed=number('speed',.5,2)
  if((p&&!model)||(t!=='Apple'&&!a.voiceID))throw Error('Укажи модель и голос')
  s={...s,...a,tts:t,ai:p,model,unit,profiles:{...s.profiles,[t]:a},models:{...s.models,[p]:{id:model,unit}},style:el('style').value,day:number('day'),month:number('month'),fx:number('fx',1),gap:number('gap',0,5),minutes:number('minutes',10,360),fsrs:el('fsrs').value==='on',retention:number('retention',75,97)}
  if(!LS.set('lx-studio',s))throw Error('Не удалось сохранить')
  rate=speed;LS.set('lx-rate',rate);StudyPlan.resize();renderView();toast('Сохранено');info()
 })
 bind('test',()=>speak('I thought it would be difficult, but I was wrong.'))
 if(!NATIVE){for(const id of ['ping','clear','keys'])el(id).hidden=true;el('keys').previousElementSibling.textContent='Ввод ключей отключён.'}bind('ping',async()=>{if(!direct())throw Error('Выбери и сохрани провайдера');toast(await chat('Reply OK. '+Date.now()));await info()})
 bind('clear',async()=>{if(confirm('Удалить кеш? Повторный синтез в облаке может стоить денег.')){await NB.call('clearMedia',{});toast('Кеш очищен')}})
}
function words(){
 return [...S.words.values()].filter(w=>w.k&&w.status!==-1).sort((a,b)=>(b.lapses||0)-(a.lapses||0)||(a.status||1)-(b.status||1))
}
function trial(){
 const enrolled=words().filter(w=>w.trial),pending=enrolled.filter(w=>!w.trial.start)
 const due=enrolled.filter(w=>w.trial.start&&!w.trial.tested&&Date.now()-w.trial.start>=30*864e5)
 const result=group=>{
  const tested=enrolled.filter(w=>w.trial.group===group&&w.trial.tested)
  return tested.length?tested.filter(w=>w.trial.hit).length+' из '+tested.length:'пока нет данных'
 }
 const pool=words().filter(w=>w.tr&&(w.status||1)<5&&!w.trial&&!w.phrase)
 show('Через 30 дней','<h2>Как лучше запоминаются слова?</h2><p>До 20 слов случайно делятся поровну. Для одной группы вспомни перевод, для другой напиши фразу. Через 30 дней вернись сюда и введи английское слово по переводу без подсказок. Обычные повторения продолжаются, поэтому сравнение ориентировочное.</p><div class="panel">Карточки · '+result(0)+'<br>Предложения · '+result(1)+'</div><p>Первое занятие · '+pending.length+' осталось. Контроль сегодня · '+due.length+'. Ждут проверки · '+enrolled.filter(w=>w.trial.start&&!w.trial.tested&&!due.includes(w)).length+'.</p>'+btn('trialStart',due.length?'Пройти контроль':pending.length?'Продолжить':'Набрать слова',true))
 bind('trialStart',()=>{
  if(due.length)return task(due[0],true)
  if(pending.length)return task(pending[0],false)
  const n=Math.min(20,2*Math.floor(pool.length/2))
  if(n<2)throw Error('Нужно хотя бы два изучаемых слова с переводом')
  shuffle(pool).slice(0,n).forEach((w,i)=>saveWord({...w,trial:{group:i%2}}))
  trial()
 })
 function task(w,test){
  const word=w.w||w.k
  show(test?'Контроль':'Запоминание','<h2>'+esc(test?w.tr:word)+'</h2><p>'+(test?'Напиши слово по-английски':w.trial.group?'Составь предложение с этим словом. '+esc(w.tr):'Вспомни перевод')+'</p><textarea id="lx-guess" autocorrect="off" spellcheck="false"></textarea>'+btn('commit',test?'Проверить':'Сверить и запомнить',true)+'<p id="lx-verdict"></p>','exercises')
  bind('back',trial)
  bind('commit',()=>{
   const value=el('guess').value.trim(),cur=S.words.get(w.k)
   if(!value&&!test)throw Error('Введи ответ')
   if(!test&&w.trial.group&&!ReaderWords.blanked(value,word))throw Error('Используй слово в исходной форме')
   const hit=ReaderWords.normalize(value)===ReaderWords.normalize(word)
   saveWord({...cur,trial:{...cur.trial,...(test?{tested:Date.now(),hit}:{start:Date.now()})}})
   el('commit').hidden=true
   el('verdict').innerHTML=esc((test?(hit?'Верно. ':'Нет точного совпадения. '):'')+word+' · '+w.tr)+'<br>'+btn('resume','Далее')
   bind('resume',trial)
  })
 }
}

function practiceText(id,selection,shortcut){
 return TextPractice.open(id,selection,{show,el,btn,bind,close,home,mark,shortcut})
}
function rolePractice(){
 const roles=[
  ['Запись к врачу','Ты звонишь в клинику. Попроси записать тебя к врачу на пятницу после обеда.',
   'Could I see a doctor on Friday afternoon?', 'Do you have any appointments with a doctor on Friday afternoon?',
   'Понятно, что нужна запись к врачу? Указаны и пятница, и вторая половина дня?'],
  ['Уточнить адрес','Курьер продиктовал адрес пункта выдачи. Улицу ты расслышал, а номер дома нет. Попроси повторить только номер.',
   'I got the street name. Could you repeat the building number, please?', 'Sorry, what was the building number again?',
   'Курьер поймёт, какую часть адреса повторить? Просьба звучит вежливо?'],
  ['Проблема на работе','Ты не можешь открыть файл с расписанием. Объясни это коллеге и попроси прислать расписание в виде фото.',
   'I can’t open the schedule. Could you send me a photo of it?', 'The file won’t open. Can you send me a picture of the schedule instead?',
   'Коллега поймёт, что не открывается и в каком виде прислать расписание?'],
  ['Помощь на вокзале','Твой поезд уходит с платформы 6. У тебя тяжёлый чемодан. Попроси сотрудника показать, где лифт к этой платформе.',
   'Excuse me, where’s the lift to platform six?', 'Could you show me the way to the elevator for platform six?',
   'Сотрудник поймёт, что нужен именно лифт и к какой платформе? Про чемодан говорить необязательно.'],
  ['Связный ответ · Ошибка в приглашении','Скажи коллеге 3–5 связанных предложений. В приглашении на встречу ты указал зал 12 вместо зала 20. Встреча через полчаса. Объясни, чем это грозит и как ты исправишь ошибку.',
   'I put room twelve in the invitation, but we’re meeting in room twenty. People might go to the wrong room. We only have half an hour, so I’ll send everyone a quick message now.',
   'The meeting starts in half an hour. I told everyone to go to room twelve instead of room twenty. Some people might miss the start. I’ll put a sign on the door of room twelve to show them where to go.',
   'Коллега поймёт, какой зал указан по ошибке и куда нужно идти? Ты связал риск с конкретным действием, которое успеешь выполнить за полчаса?'],
  ['Связный ответ · Где поговорить','Ты давно не видел друга и хочешь спокойно поговорить. В парке тихо, но прохладно. В кафе тепло, но обычно шумно. В 3–5 связанных предложениях предложи место, объясни выбор и учти один минус.',
   'Let’s meet in the park. We haven’t seen each other for ages, and I’d love to catch up. It’s a bit cold outside, but at least we’ll be able to hear each other.',
   'I’d rather go to the café because it’s warm. I know it can get noisy there. We could go early and find a quiet corner so we can talk.',
   'Друг поймёт, что ты предлагаешь и почему? Ты учёл, что может помешать разговору, и объяснил, почему всё же выбираешь это место?']
 ]
 const followUps=[
  ['Would three o’clock work for you?', 'В три ты ещё на работе. Попроси время после четырёх.',
   'I’m still at work at three. Is there anything after four?', 'Three is too early for me. Could I come in after four?',
   'Понятно, что три часа не подходят и нужна запись после четырёх?'],
  ['It’s number fourteen. Would you like me to text you the address?', 'Согласись и попроси прислать ещё и код двери.',
   'Yes, please. Could you send me the door code too?', 'That would be great. Can you include the door code?',
   'Ты согласился получить адрес по SMS и попросил добавить код двери?'],
  ['Do you need the whole week or just one day?', 'Тебе нужно расписание только на субботу. Уточни это и поблагодари.',
   'Just Saturday, please. Thanks!', 'I only need Saturday’s schedule. Thank you!',
   'Коллега поймёт, что нужна только суббота? Ты поблагодарил за помощь?'],
  ['Would you like a hand with your suitcase?', 'Прими предложение и попроси помочь донести чемодан до лифта.',
   'Yes, please. Could you carry it to the lift?', 'Thanks! Can you help me get it to the elevator?',
   'Ты принял помощь и указал, до какого места нужно донести чемодан?'],
  ['How can we avoid this next time?', 'Предложи одну проверку перед отправкой следующего приглашения. Кто её сделает?',
   'I’ll check the room number against the booking before I send the invitation.',
   'Could you double-check the room number for me before I send it?',
   'Ты предложил способ предупредить ошибку в следующий раз? Ясно, кто проверит номер зала и когда?'],
  ['What if we can’t find a seat there?', 'Предложи конкретный запасной вариант и объясни, как вы сможете спокойно поговорить.',
   'We could go for a walk by the river. It’s usually quiet there.',
   'Let’s go back to my place. We can talk over tea without any noise.',
   'Твой запасной вариант отличается от первого? Друг поймёт, где вы сможете поговорить и почему там будет удобно?']
 ]
 let second=false
 const canPlay=!NATIVE||['Apple','Kokoro'].includes(settings().tts)
 show('Скажи вслух',select('role','Выбери ситуацию',roles.map(r=>r[0]),'0')+
  '<p>Скажи по-английски своими словами. Не спеши, ограничения по времени нет. Без записи и баллов.</p><div id="lx-partner"></div><h2 tabindex="-1" id="lx-situation"></h2>'+
  btn('compareRole','Сверить после ответа',true)+'<div id="lx-roleResult"></div>'+btn('skipRole','Пропустить вопрос и сменить ситуацию'))
 const choice=el('role'),result=el('roleResult'),compare=el('compareRole')
 function reset(follow=false){
  second=follow
  if(result.childElementCount||el('partner').childElementCount){
   spkTok++
   if(NATIVE)NB.post('stop');else window.speechSynthesis?.cancel()
  }
  result.replaceChildren()
  compare.hidden=false
  const [question,goal]=followUps[choice.value]
  el('partner').innerHTML=second?'<b>Вопрос по сценарию</b><p tabindex="-1" lang="en">'+esc(question)+'</p>'+(canPlay?btn('playPartner','Слушать вопрос'):''):''
  bind('playPartner',()=>speak(question))
  el('skipRole').hidden=!second
  el('situation').textContent=second?goal:roles[choice.value][1]
 }
 choice.onchange=()=>reset()
 function next(){choice.selectedIndex=(choice.selectedIndex+1)%roles.length;reset();choice.focus()}
 bind('skipRole',next)
 reset()
 bind('compareRole',()=>{
  const [,,a,b,check]=(second?followUps:roles)[choice.value]
  el('skipRole').hidden=true
  compare.hidden=true
  result.innerHTML='<h2 tabindex="-1">Проверь смысл</h2><p>'+esc(check)+'</p>'+(second?'':btn('continueRole','Продолжить диалог · по желанию'))+'<b>Два возможных ответа</b>'+
   [a,b].map((line,i)=>'<p lang="en">'+esc(line)+'</p>'+(canPlay?btn('roleAudio'+i,'Слушать вариант '+(i+1)):'')).join('')+
   '<p>Другие формулировки тоже подходят. Попробуй ещё раз без образца.</p>'+btn('retryRole','Сказать ещё раз',true)+btn('nextRole','Другая ситуация')
  result.querySelector('h2').focus()
  for(const [i,line] of [a,b].entries())bind('roleAudio'+i,()=>speak(line))
  bind('continueRole',()=>{reset(true);el('partner').querySelector('p').focus()})
  bind('retryRole',()=>{reset(second);el('situation').focus()})
  bind('nextRole',next)
 })
}
function home(){
 const list=words()
 const totals=Object.keys(skills).map(k=>list.reduce(([a,b],w)=>{const [h,n]=w.skills?.[k]||[0,0];return [a+h,b+n]},[0,0]))
 const ids=[...S.lessons.keys()].filter(id=>S.lessons.get(id)?.text)
 const sorted=ids.map(id=>[id,coverage([id]).pct]).sort((a,b)=>Math.abs(a[1]-97)-Math.abs(b[1]-97))
 show('Практика','<span hidden>'+btn('config','Настройки')+'</span>'+StudyPlan.board(list)+'<h2>Материал</h2>'+
 (ids.length?select('lesson','Ближе к 97 % знакомых слов — выше',Object.fromEntries(sorted.map(([id,n])=>[id,n+'% · '+S.lessons.get(id).title])),curLesson||sorted[0][0]):'<p>Импортируй текст в библиотеку или создай историю.</p>')+
 '<div class="grid">'+btn('story','История из слов')+btn('adapt','Упростить до A2')+btn('phrase','Сочетания')+btn('offline','Озвучить заранее')+'</div><button class="pr-entry" id="lx-preps"><span><b>Английские предлоги</b><small>Схемы, примеры и работа над ошибками</small></span>'+glyph('arrow')+'</button><h2>Навыки</h2><p>Успешные попытки / все ответы. Нажми для тренировки.</p>'+Object.entries(skills).map(([k,l],i)=>'<div class="line">'+btn(k,l)+'<b>'+totals[i].join(' / ')+'</b></div>').join('')+'<p>Вспоминание, аудирование и устная речь включают самооценку. Выбор английского ответа из списка сюда не входит.</p>'+btn('trial','Эксперимент · 30 дней'))
 const due=gramInfo()?.due
 if(due&&el('plan6'))el('plan6').querySelector('b').textContent='Грамматика · к повторению '+due
 const stories=ids.filter(id=>StoryShelf.forText(S.lessons.get(id).text)?.questions.length)
 const unfinished=stories.find(id=>{
  const key='lx-reading-recall:'+id+':'+StoryShelf.forText(S.lessons.get(id).text).slug
  try{return localStorage.getItem(key)||sessionStorage.getItem(key)}catch{return false}
 })
 const nextAudio=TextPractice.nextListening()
 const quick=document.createElement('section')
 quick.className='practice-shortcuts'
 quick.innerHTML='<b>По желанию · без долга</b><div class="grid">'+
  (stories.length?btn('quickRead',unfinished?'Продолжить · Своими словами':'Своими словами'):'')+btn('quickHear',nextAudio?'Понять на слух · '+nextAudio.level:'На слух · повтор')+
  btn('quickWrite','Письмо')+btn('roles','Скажи вслух')+'</div><small>На слух учитывается первый выбор ответа. Остальное — самопроверка.</small>'
 const rows=el('plan').querySelector('.study-list')
 rows.before(quick)
 if(due&&el('plan6'))quick.before(el('plan6'))
 bind('roles',rolePractice)
 bind('quickWrite',()=>{close();openWorkshop('message')})
 for(const button of el('plan').querySelectorAll('[data-listen]')){
  button.onclick=()=>practiceText(null,null,{listen:button.dataset.listen})
 }
 bind('quickHear',()=>practiceText(lesson(),null,nextAudio?{listen:nextAudio.id}:ids.length?'messages':{listen:'key'}))
 bind('quickRead',()=>practiceText(unfinished||(stories.includes(lesson())?lesson():stories[0]),null,'recall'))
 StudyPlan.bindBoard(home)
 if(el('lesson')){
  el('lesson').parentNode.insertAdjacentHTML('afterend','<button class="pr-entry" id="lx-textPractice"><span><b>Упражнения по тексту</b><small id="lx-textNote"></small></span>'+glyph('arrow')+'</button>')
  function refresh(){
   const p=S.prog[el('lesson').value],r=p?.textPractice
   const difficult=TextPractice.dueCount(p)
   el('textNote').textContent=r?.queue?.length?'Продолжить · '+(r.i+1)+' из '+r.queue.length:difficult?'Повторить сложные места · '+difficult:TextPractice.summary(p)||'Пропуски, порядок слов и диктант'
  }
  el('lesson').onchange=refresh;refresh()
  bind('textPractice',()=>practiceText(el('lesson').value))
 }
 const lesson=()=>{let id=el('lesson')?.value;if(!id)throw Error('Сначала добавь текст');return id}
 bind('config',config);bind('trial',trial)
 if(!NATIVE){
  for(const id of ['story','adapt','phrase','offline'])el(id).disabled=true
  const group=el('story').parentNode,more=document.createElement('details')
  more.innerHTML='<summary>В приложении iOS</summary>';group.before(more);more.append(group)
 }
 bind('focus',()=>{
  const key=el('focus').dataset.key
  if(['clinic','preps','level'].includes(key)){close();return openWorkshop(key==='preps'?'prepReview':key)}
  if(key==='text'){
   const due=ids.map(id=>[id,TextPractice.dueCount(S.prog[id])]).filter(v=>v[1]).sort((a,b)=>b[1]-a[1])
   return practiceText(due[0]?.[0]||lesson())
  }
  if(key==='errors')return drill('recall',true)
  if(key==='cards'||key==='grammar'){close();return jump(key)}
  if(key==='hear'&&!list.length)return listen(lesson())
  if(Object.hasOwn(skills,key))return drill(key)
 })
 bind('preps',()=>{close();openWorkshop('preps')})
 bind('plan6',()=>{close();openWorkshop('reviewPlan')})
 bind('plan0',()=>{close();jump('cards')})
 bind('plan1',()=>{const id=lesson();close();openLesson(id)})
 bind('plan2',()=>listen(lesson()))
 bind('plan3',()=>!list.some(w=>ReaderWords.usable(w.tr))&&ids.length?practiceText(lesson()):drill('auto'))
 bind('plan4',()=>dialogue())
 bind('plan5',()=>drill('recall',true))
 Object.keys(skills).forEach(k=>bind(k,()=>drill(k)))
 bind('story',()=>generate('story'))
 bind('adapt',()=>generate('adapt',lesson()))
 bind('phrase',()=>generate('phrase',lesson()))
 bind('offline',async()=>{
  if(!NATIVE)throw Error('Предзагрузка доступна в iOS');const cfg=settings(),lines=sentences(lesson()),token=run
  if(cfg.tts==='Apple')throw Error('Голос Apple уже доступен офлайн')
  if(!confirm(lines.length+' фраз · '+cfg.tts+'. Оценка до учёта кеша: $'+(cfg.tts==='Kokoro'?0:lines.join('').length*cfg.perK/1000).toFixed(3)+'. Закрытие остановит очередь.'))return
  for(const [i,text] of lines.entries()){
   if(stop||token!==run)return
   el('offline').textContent=(i+1)+' / '+lines.length
   await NB.call('preload',{...cfg,text,alternate:!!cfg.second&&/^[“"—]/.test(text.trim())},120000)
  }
  if(token===run)toast('Готово. Кеш может быть очищен системой.')
 })
}
const sentences=id=>S.lessons.get(id).text.split(/\n+/).flatMap(x=>splitSentences(x)).map(x=>x.trim()).filter(Boolean)
function requireAI(){if(!canAsk())throw Error('Задания с ИИ доступны в приложении iOS')}
async function generate(mode,id){
 requireAI()
 const weak=words().slice(0,12).map(w=>w.w||w.k).join(', ')
 const src=id?S.lessons.get(id).text:''
 if(src.length>12000)throw Error('Выбери главу короче 12 000 символов')
 const task=mode==='story'?'Write an original A2 story, 180 words, about work or travel in Australia. Include these words naturally: '+weak:
 mode==='adapt'?'Rewrite in A2 English, keep the meaning: '+src:'Extract up to ten useful English collocations with Russian translations. Return only a JSON object {"items":[{"en":"take care","ru":"заботиться"}]}. Text: '+src
 const token=run,out=await ask((mode==='phrase'?'':'Return only plain English prose. ')+task)
 if(token!==run)return
 if(mode==='phrase'){
  const items=parseJsonLoose(out).items.filter(x=>typeof x.en==='string'&&typeof x.ru==='string'&&src.toLowerCase().includes(x.en.toLowerCase())&&x.en.trim().includes(' ')).slice(0,10)
  show('Сочетания',items.map((x,i)=>'<div class="panel">'+esc(x.en)+' · '+esc(x.ru)+btn('add'+i,'В словарь')+'</div>').join('')||'Сочетаний не найдено')
  items.forEach((x,i)=>bind('add'+i,()=>{const k=norm(x.en);if(S.words.has(k)||S.kn.has(k))return toast('Уже есть');saveWord({k,w:x.en,tr:x.ru,phrase:true,status:1,created:Date.now(),ctx:sentences(id).find(t=>t.toLowerCase().includes(k))||''});el('add'+i).textContent='Добавлено'}))
 }else{
  const key='l'+Date.now().toString(36)
  await putLesson(key,{title:id?'A2 · '+S.lessons.get(id).title:'История · '+today(),text:out,created:Date.now()})
  close();openLesson(key)
 }
}
const controls=()=>'<textarea id="lx-answer" placeholder="Ответ по-английски"></textarea><div class="row">'+btn('record','Записать')+btn('play','Моя запись')+btn('check','Проверить с ИИ')+'</div><div class="feedback" id="lx-feedback"></div>'
function mic(target,task){
 if(!NATIVE)for(const id of ['record','play','check'])el(id).hidden=true
 bind('record',async()=>{
  if(!NATIVE)throw Error('Запись доступна в iOS')
  const token=run
  if(!recording){
   await NB.call('recStart',{},60000)
   if(run!==token){NB.post('recStop');return}
   recording=true;el('record').textContent='Завершить'
  }else{
   recording=false;el('record').textContent='Записать'
   const r=await NB.call('recStop',{},100000)
   if(token!==run)return
   if(!r.text)throw Error('Речь не распознана. Прослушай запись или введи ответ.')
   el('answer').value=r.text
   if(target){
    const tokens=x=>x.toLowerCase().match(/[a-z']+/g)||[]
    const got=tokens(r.text),miss=tokens(target).filter(x=>{const i=got.indexOf(x);if(i<0)return true;got.splice(i,1);return false})
    el('feedback').textContent='Распознавание · '+Math.round(tokens(r.text).length*60/Math.max(1,r.seconds))+' слов/мин. Не распознано: '+(miss.join(', ')||'—')+'. Это не оценка акцента.'
   }
  }
 })
 bind('play',()=>NB.call('recPlay',{},5000))
 bind('check',async()=>{requireAI();const f=el('feedback');if(!el('answer').value.trim())throw Error('Сначала ответь');f.textContent=await ask('Коротко проверь ответ ученика A2 по-русски. Дай исправление и пример. Задание: '+task+' '+(el('taskText')?.textContent||'')+'\nОтвет: '+el('answer').value)})
}
function listen(id){
 const lines=sentences(id)
 if(!lines.length)throw Error('Текст пуст')
 let i=0,retry=[],revisiting=false
 function step(n){
  const line=lines[i]
  show('Аудирование','<p>Фраза '+(i+1)+' / '+lines.length+'</p><h2>'+['Слушай без текста','Слушай и повторяй','Снова без текста'][n]+'</h2><p>'+(n===1?esc(line):'Что ты услышал?')+'</p>'+btn('again','▶ Повторить')+(n<2?btn('next','Дальше',true):btn('yes','Понял',true)+btn('no','Вернуться позже'))+controls(),'listen')
  bind('again',()=>speak(line));bind('next',()=>step(n+1));mic(line,'Передай смысл или повтори: '+line)
  for(const flag of [true,false])bind(flag?'yes':'no',()=>{
   if(!revisiting)StudyInsights.observe('hear',flag)
   for(const k of new Set((line.match(WORD_RE)||[]).map(norm))){const w=S.words.get(k);if(w)saveWord(mark(w,'hear',flag))}
   if(!flag)retry.push(i)
   if(++i>=lines.length){
    if(!retry.length){home();return}
    const again=retry.map(j=>lines[j]);lines.splice(0,lines.length,...again);retry=[];i=0;revisiting=true
   }
   step(0)
  })
  speak(line)
 }
 step(0)
}
function drill(mode,errors=false){
 const step=w=>Math.min(5,w.practiceStep||0)
 const auto=['read','recall','write','translate','compose','talk']
 const skill=w=>mode==='auto'?auto[step(w)]:mode
 const category=k=>({translate:'recall',compose:'write'}[k]||k)
 const score=w=>{let [a,b]=w.skills?.[category(skill(w))]||[0,0];return (a+1)/(b+2)}
 const list=words().filter(w=>ReaderWords.usable(w.tr)||['hear','talk'].includes(skill(w))||skill(w)==='write'&&ReaderWords.blanked(w.ctx||'',w.w||w.k)).filter(w=>!errors||w.lapses||Object.values(w.skills||{}).some(([a,b])=>a<b)).sort((a,b)=>score(a)-score(b)).slice(0,10)
 if(!list.length)throw Error(errors?'Пока нет ошибок в словах с переводом':'Добавь в словарь слово с переводом')
 const total=list.length
 function next(){
  const w=list.shift()
  if(!w){home();return}
  const k=skill(w),word=w.w||w.k,tr=w.tr||'',ctx=w.ctx||'',masked=ReaderWords.blanked(ctx,word)
  const gap=masked||tr
  const guide={read:['Переведи на русский','Перевод на русском'],recall:['Вспомни английское слово','Ответ на английском'],write:[!masked?'Напиши слово по-английски':'Вставь пропущенное слово','Слово на английском'],translate:['Составь фразу по-английски','Предложение на английском'],compose:['Придумай свой пример','Предложение на английском'],talk:['Ответь по-английски','Текст или запись ответа'],hear:['Послушай и запиши','Что ты услышал?']}[k]
  const prompt={compose:'Напиши своё предложение со словом '+word,translate:'Используй слово со значением «'+tr+'»',read:ctx&&otherSenses(w.senseOf||w.k)?word+' · '+ctx:word,recall:tr,write:gap,hear:'Запиши услышанное',talk:'Составь предложение со словом '+word}[k]
  show(mode==='auto'?'Этап '+(step(w)+1)+' из 6':skills[k],(k==='translate'&&canAsk()?btn('task','Получить фразу от ИИ'):'')+'<h2 id="lx-taskText">'+esc(prompt||'Вспомни слово')+'</h2>'+btn('hearIt','▶ Слушать')+controls()+btn('reveal','Сверить',true)+'<div id="lx-result"></div>',errors?'mistakes':mode==='hear'?'listen':'exercises')
  el('answer').placeholder=guide[1]
  el('answer').setAttribute('aria-label',guide[1])
  el('answer').lang=k==='read'?'ru':'en'
  el('answer').autocapitalize='none';el('answer').spellcheck=false
  el('answer').setAttribute('autocorrect','off')
  el('taskText').insertAdjacentHTML('beforebegin','<div class="pr-position">Слово '+(total-list.length)+' из '+total+'</div>')
  el('taskText').insertAdjacentHTML('beforebegin','<p class="promptLead">'+guide[0]+'</p>')
  bind('task',async()=>{requireAI();const h=el('taskText');h.textContent=await ask('Придумай одно предложение A2 по-русски для перевода на английский со словом '+word+' ('+tr+'). Верни только русское предложение.')})
  const canHint=['recall','write','translate'].includes(k)
  let assisted=false
  if(canHint)el('hearIt').textContent='▶ Подсказка · услышать ответ'
  mic('',guide[0]+' · '+prompt+' · '+word+' / '+tr);bind('hearIt',()=>{
   if(!canHint||el('reveal').hidden)return speak(word)
   const current=run
   const pending=speak(word,null,undefined,()=>{
    if(current!==run||!panel||el('reveal').hidden)return
    assisted=true
    el('hearIt').textContent='▶ Повторить · без зачёта'
   })
   if(pending){
    const reveal=el('reveal')
    reveal.disabled=true
    return pending.finally(()=>{reveal.disabled=false})
   }
  })
  if(k==='hear'||!prompt)speak(word)
  let graded=false
  function gradeOne(ok){if(graded)return;graded=true;const cur=S.words.get(w.k);if(cur){StudyInsights.observe(category(k),ok);let changed=mark(cur,category(k),ok);if(mode==='auto')changed.practiceStep=Math.max(0,Math.min(5,step(w)+(ok?1:-1)));saveWord(changed)}next()}
  el('answer').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!el('reveal').hidden&&['write','hear','recall','read'].includes(k)){e.preventDefault();el('reveal').click()}}
  bind('reveal',()=>{
   const value=ReaderWords.normalize(el('answer').value),exact=value===ReaderWords.normalize(word)
   el('answer').readOnly=true;el('reveal').hidden=true
   const formal=['write','hear','recall'].includes(k)
   const diff=formal&&value?(exact?'<p class="pr-correct">Точное совпадение</p>':'<p class="pr-correction">Сравни со словом из своего словаря. Подходящий синоним можно зачесть самостоятельно.</p>'):''
   if(assisted){
    el('result').innerHTML='<p>'+esc(word)+' · '+esc(tr)+'</p><p>'+esc(ctx)+'</p><p>С подсказкой. Попытка не меняет результат и этап.</p>'+btn('continue','Дальше',true)
    bind('continue',next)
    el('result').scrollIntoView?.({block:'nearest'})
    return
   }
   el('result').innerHTML='<p>'+esc(word)+' · '+esc(tr)+'</p><p>'+esc(ctx)+'</p>'+diff+'<div class="row">'+btn('bad','Ещё учить',formal&&!!value&&!exact)+btn('good',k==='recall'&&!value?'Вспомнил до сверки':formal&&value&&!exact?'Зачесть свой ответ':'Получилось',!formal||!value||exact)+'</div>'
   el('result').scrollIntoView?.({block:'nearest'})
   bind('good',()=>gradeOne(true));bind('bad',()=>gradeOne(false))
  })
 }
 next()
}
function dialogue(){
 requireAI()
 const history=[]
 show('Разговор A2','<p>Tell me about your day at work.</p><div id="lx-log" class="feedback"></div>'+controls()+btn('send','Ответить',true)+btn('repeat','Повторить'),'dialogue')
 mic('','Короткий ответ в разговоре о работе')
 const lines=['Tell me about your day at work.']
 bind('repeat',()=>speak(lines.at(-1)))
 bind('send',async()=>{
  const answer=el('answer').value.trim(),token=run
  if(!answer)throw Error('Запиши или введи ответ')
  const r=parseJsonLoose(await ask('A2 English tutor. Answer in English with a follow-up question and brief correction in Russian. JSON only {"reply":"...","feedback":"..."}. Conversation: '+JSON.stringify([...history.slice(-5),{question:lines.at(-1),answer}])))
  if(token!==run)return
  if(!r.reply)throw Error('Нет ответа')
  history.push({question:lines.at(-1),answer});lines.push(String(r.reply))
  el('log').textContent=answer+'\n'+(r.feedback||'')+'\n\n'+r.reply;el('answer').value='';speak(String(r.reply))
 })
 speak(lines[0])
}
return {settings,direct,chat,home,attach,review,close,config,practiceText,prepareLocal,prepareGrammar:prepareLocal}
})()
