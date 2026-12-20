// Browser practice accepts keyboard dictation or an edited transcript.
// Only confirmed category codes, word count and study date enter the statistics.
const SpeechReview=(()=>{
 let draft='',origin='',lastSaved=null
 const tasks=[
  'What do you normally do at work? What is different this week?',
  'Tell me about a problem you didn’t expect. How did you solve it?',
  'What can you do now that you couldn’t do a year ago?',
  'How long have you lived in your city? What has changed since you moved there?',
  'Which is better for you, studying alone or studying with a teacher? Why?'
 ]
 function open(text='',from=''){
  draft=text;origin=from;lastSaved=null;go('oral')
 }
 function back(){
  if(origin==='ielts')return go('ielts')
  if(origin&&UNIT(origin)){unitPane='write';return go('unit',origin)}
  go('course')
 }
 function records(){
  return Array.isArray(S.spokenLog)?S.spokenLog.filter(r=>r&&Array.isArray(r.codes)):[]
 }
 function stats(){
  const rows=records()
  if(!rows.length)return ''
  const counts=new Map()
  for(const row of rows)for(const code of new Set(row.codes)){
   if(Object.hasOwn(Coach.forms,code))counts.set(code,(counts.get(code)||0)+1)
  }
  const ranking=[...counts].sort((a,b)=>b[1]-a[1])
  return '<section class="panel voiceStats"><h2>Грамматика в речи</h2>'+
   '<div class="small muted">Сохранено ответов · '+rows.length+'</div>'+
   (ranking.length?ranking.map(([code,n])=>'<button class="reviewRow" data-drill="'+code+'"><span><b>'+esc(Coach.forms[code][0])+'</b><small>Ответов с ошибкой · '+n+' из '+rows.length+'</small></span><span>Практика</span></button>').join(''):'<p>В этих ответах пока нет подтверждённых ошибок.</p>')+
   '<div class="small muted">Учитываются только отмеченные тобой ошибки в последних 30 ответах. Каждый тип засчитывается один раз за ответ.</div></section>'
 }
 function bind(root){
  root.querySelectorAll('[data-drill]').forEach(b=>b.onclick=()=>Coach.train(b.dataset.drill))
 }
 function renderPage(){
  $('#title').textContent='Разбор речи'
  $('#backBtn').hidden=false
  $('#backBtn').setAttribute('aria-label','Назад')
  $('#backBtn').onclick=back
  const u=UNIT(origin),prompt=u?.say?.[0]
  let task=prompt?(Array.isArray(prompt)?prompt[0]:prompt):tasks[records().length%tasks.length]
  const v=$('#view')
  v.innerHTML='<section class="panel reviewPanel"><div class="eyebrow">Устная практика</div>'+
   '<h2 lang="en" id="oralQuestion"></h2><button class="linkbtn" id="oralNext">Другой вопрос</button>'+
   '<label for="oralText">Твой ответ на английском</label>'+
   '<div class="small muted" id="oralGuide">Нажми микрофон на английской клавиатуре или вставь расшифровку. Проверь, верно ли записаны слова.</div>'+
   '<textarea class="inp" id="oralText" aria-describedby="oralGuide" lang="en" rows="4" maxlength="8000" placeholder="I usually…" spellcheck="false" autocorrect="off"></textarea>'+
   '<button class="btn primary big" id="oralCheck">Разобрать ответ</button>'+
   '<div class="small muted">Проверка работает в браузере. Она ищет типичные конструкции и не оценивает произношение. Диктовка использует настройки телефона.</div>'+
   '</section><section id="oralResult" aria-live="polite"></section><div id="oralHistory">'+stats()+'</div>'
  bind(v)
  const input=$('#oralText'),check=$('#oralCheck'),result=$('#oralResult')
  input.value=draft
  $('#oralQuestion').textContent=origin==='ielts'?'IELTS Speaking':task
  $('#oralNext').onclick=()=>{
   task=tasks[(tasks.indexOf(task)+1)%tasks.length]
   $('#oralQuestion').textContent=task
  }
  input.oninput=()=>{
   draft=input.value
   check.disabled=!/[a-z]/i.test(draft)||lastSaved===draft.trim()
   result.replaceChildren()
  }
  input.oninput()
  check.onclick=()=>{
   const value=input.value.trim()
   if(!value||lastSaved===value)return
   const hits=Coach.scan(value)
   result.innerHTML='<div class="panel reviewPanel"><h2>'+(hits.length?'Что стоит проверить':'Знакомых ошибок не заметил')+'</h2>'+
    (hits.length?'<p>Отметь только то, что действительно прозвучало в ответе.</p>':'<p>Эта проверка охватывает лишь часть грамматики. Сверь время и форму глаголов с тем, что хотел сказать.</p>')+
    hits.map(h=>'<label class="finding"><input type="checkbox" value="'+h.code+'"><span><b>'+esc(Coach.forms[h.code][0])+'</b><span lang="en"><s>'+esc(h.part)+'</s> <strong>'+esc(h.fix)+'</strong></span><small>'+esc(Coach.forms[h.code][1])+'</small></span></label>').join('')+
    '<button id="oralSave" class="btn primary big">Сохранить результат</button><div class="small muted">В историю попадут дата, число слов и выбранные типы ошибок. Сам текст туда не записывается.</div></div>'
   result.scrollIntoView?.({block:'nearest'})
   $('#oralSave').onclick=()=>{
    if(lastSaved===value||input.value.trim()!==value)return
    const codes=[...result.querySelectorAll('input:checked')].map(x=>x.value)
    const previous=S.spokenLog
    S.spokenLog=[{day:dayKey(),words:nWords(value),codes},...records()].slice(0,30)
    if(!saveNow()){S.spokenLog=previous;return}
    lastSaved=value;check.disabled=true
    result.innerHTML='<div class="panel reviewPanel"><b>Ответ учтён · отмечено типов ошибок '+codes.length+'</b><button class="btn" id="tryAgain">Ответить ещё раз</button></div>'
    $('#tryAgain').onclick=()=>{lastSaved=null;input.value='';input.oninput();input.focus()}
    $('#oralHistory').innerHTML=stats();bind($('#oralHistory'))
   }
  }
 }
 return {open,renderPage,stats,bind}
})()
