// Exercises use the learner's own sentences. The reference is the text, not an
// automated judgement of whether another sentence would be grammatical.
const TextPractice=(()=>{
 const names={prep:'Предлоги в тексте',gap:'Слово в контексте',order:'Порядок слов',dictate:'Диктант',meaning:'Понимание текста'}
 const descriptions={
  prep:'Вспомни предлог в исходной фразе.',
  gap:'Восстанови пропущенное слово или фразу.',
  order:'Собери предложение из перемешанных слов.',
  dictate:'Прослушай фразу и запиши её по-английски.',
  meaning:'Ответь на вопросы и найди подтверждение в тексте.'
 }
 const audio=()=>NATIVE||!!(window.speechSynthesis&&window.SpeechSynthesisUtterance)
 const tokens=text=>String(text).normalize('NFKC').replace(/[‘’]/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)||[]
 const simplify=text=>tokens(text).map(norm).join(' ')
 const ignore=new Set('a an am are as at and be by for had has have he her him his i in is it its me my of on or our she some so than that the their them then there they this to us we were was will with you your would been more very from into what when where why which who whose how about while through after'.split(' '))
 function diff(typed,wanted){
  const a=tokens(typed).slice(0,80),b=tokens(wanted).slice(0,80)
  const dp=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i&&j?0:i+j))
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
   dp[i][j]=norm(a[i-1])===norm(b[j-1])?dp[i-1][j-1]:1+Math.min(dp[i-1][j-1],dp[i-1][j],dp[i][j-1])
  }
  let i=a.length,j=b.length
  const out=[]
  while(i||j){
   if(i&&j&&norm(a[i-1])===norm(b[j-1])){i--;j--;continue}
   if(i&&j&&dp[i][j]===dp[i-1][j-1]+1)out.push(['change',a[--i],b[--j]])
   else if(i&&dp[i][j]===dp[i-1][j]+1)out.push(['extra',a[--i],''])
   else out.push(['missing','',b[--j]])
  }
  return out.reverse()
 }
 function correction(value,right){
  const rows=diff(value,right)
  const label={change:'В тексте',extra:'Лишнее',missing:'Пропущено'}
  return rows.slice(0,5).map(([type,a,b])=>'<div class="pr-fix"><small>'+label[type]+'</small><span lang="en">'+
   (a?'<s>'+esc(a)+'</s> ':'')+(b?'<strong>'+esc(b)+'</strong>':'')+'</span></div>').join('')+
   (rows.length>5?'<small>И ещё отличий · '+(rows.length-5)+'</small>':'')
 }
 // Limit gaps to common, identifiable contexts. In particular, do not blank the
 // infinitive marker in "to read" as if it were a preposition.
 const relation=/\b(in|on|at|to|from|into|onto|through|across|along|under|above|behind|between|near|with|without|for|by|during|before|after|about)\s+(the|an?|this|that|these|those|my|your|our|their|his|her|its|them|him|me|us|you|home|school|work|bed|lunch|dinner|night|noon|midnight|sunset|sunrise|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|\d{1,4})\b/gi
 const notes={
  in:'In часто отмечает пространство внутри границ или период времени.',
  on:'On может указывать на поверхность, конкретный день или дату.',
  at:'At часто указывает на точку встречи или момент времени.',
  to:'Сравни движение к цели (to the door) и положение у неё (at the door).',
  from:'From часто показывает отправную точку или источник.',
  into:'Into обычно передаёт движение внутрь, in — положение внутри.',
  onto:'Onto обычно подчёркивает движение на поверхность.',
  through:'Through — сквозь что-либо, например through the tunnel.',
  across:'Across — с одной стороны на другую, например across the street.',
  along:'Along — вдоль, например along the river.',
  during:'During указывает, во время какого события что-то происходит.',
  for:'For может обозначать длительность, цель или получателя.',
  with:'With может обозначать спутника или инструмент.',
  by:'By может указывать на автора, способ, место рядом или крайний срок.'
 }
 function findPrepositions(line,t){
  const result=[]
  for(const [,word,object] of line.matchAll(relation)){
   const k=word.toLowerCase(),n=object.toLowerCase()
   if(k==='to'&&['home','work','lunch','dinner','sunset','sunrise'].includes(n))continue
   if(t.filter(w=>norm(w)===k).length!==1)continue
   if(!ReaderWords.blanked(line,word)?.includes('___'))continue
   result.push({word,line,k})
  }
  return result
 }
 const blank=k=>k==='gap'||k==='prep'
 function savedErrors(progress){
  return Array.isArray(progress?.practiceErrors)?progress.practiceErrors.filter(r=>r&&Object.hasOwn(names,r.kind)&&typeof r.line==='string'&&r.line.length<500).slice(-32):[]
 }
 const dueNow=r=>r.open||r.due<=today()
 const dueCount=progress=>savedErrors(progress).filter(dueNow).length
 const identity=q=>JSON.stringify([q.line,q.k||''])
 function track(id,kind,q,pass){
  const history=savedErrors(S.prog[id])
  const index=history.findIndex(r=>r.kind===kind&&r.line===q.line&&(r.k||'')===(q.k||''))
  if(pass&&index<0)return
  const old=index<0?null:history.splice(index,1)[0]
  const day=today(),ready=old?.last!==day&&old?.due<=day
  const step=!pass?0:ready?(old?.step||0)+1:old?.step||0
  if(step<2){
   const due=pass&&old&&!ready?old.due:today(new Date(dayStart(Date.now(),step?3:1)))
   history.push({line:q.line,k:q.k||'',kind,open:!pass,last:day,due,step})
  }
  setProg(id,{practiceErrors:history})
 }
 function reviewSets(progress,pools){
  const target=new Map(),sets={}
  for(const r of savedErrors(progress)){
   if(!dueNow(r)||r.kind==='dictate'&&!audio())continue
   if(!target.has(r.kind))target.set(r.kind,new Set())
   target.get(r.kind).add(identity(r))
  }
  for(const [kind,wanted] of target){
   const selected=[]
   for(const q of pools[kind]){
    if(wanted.delete(identity(q)))selected.push(q)
    if(!wanted.size||selected.length===6)break
   }
   if(selected.length)sets[kind]=selected
  }
  return sets
 }
 function candidates(lines,meaning=[]){
  const pool={gap:[],prep:[],order:[],dictate:[],meaning}
  const unique=new Set(),byFirst=new Map()
  for(const w of S.words.values())if(w.phrase&&w.k&&w.status!==-1){
   const first=w.k.split(' ')[0]
   if(!byFirst.has(first))byFirst.set(first,[])
   byFirst.get(first).push(w)
  }
  for(const line of lines){
   if(line.length>220||!/[a-z]/i.test(line)||/https?:|www\.|[а-яё]/i.test(line))continue
   const t=tokens(line),id=simplify(line)
   if(!t.length||t.length>24||unique.has(id))continue
   unique.add(id)
   // Keep word-order and sound prompts short, without ambiguous numerical readings.
   if(t.length>=3&&t.length<=12&&new Set(t.map(norm)).size>1)pool.order.push({line})
   if(t.length>=2&&t.length<=16&&!/[\d@&%+]/.test(line))pool.dictate.push({line})
   if(t.length<3)continue
   pool.prep.push(...findPrepositions(line,t))
   const seen=new Set()
   function offer(k,form,w,phrase){
    if(seen.has(k)||statusOf(k)===-1)return
    seen.add(k)
    const tr=w?.tr||ReaderWords.get(k).tr
    if(!w&&(!tr&&k.length<5||ignore.has(k)))return
    if(!phrase&&k.length<2)return
    const priority=(w&&w.status!==5?8:0)+(phrase?3:0)+(tr?2:0)+(w?.lapses?3:0)-(statusOf(k)===5?3:0)
    if(phrase){
     const masked=ReaderWords.blanked(line,form)
     if(!masked||!/[a-z]/i.test(masked.replaceAll('___','')))return
    }else if(t.every(item=>norm(item)===k))return
    pool.gap.push({line,word:form,k,priority})
   }
   for(const tok of ReaderWords.terms(line)){
    for(const phrase of byFirst.get(tok.key)||[])offer(phrase.k,phrase.w||phrase.k,phrase,true)
    offer(tok.key,tok.word,S.words.get(tok.key),false)
   }
  }
  return pool
 }
 function pick(kind,pool){
  const items=shuffle(pool.slice())
  if(kind==='prep'){
   const queue=[],lines=new Set()
   for(const q of items){
    if(lines.has(q.line))continue
    lines.add(q.line);queue.push({...q})
    if(queue.length>=6)break
   }
   return queue
  }
  if(kind!=='gap')return items.slice(0,6).map(q=>({...q}))
  const queue=[],seen=new Set(),sources=new Set()
  items.sort((a,b)=>b.priority-a.priority)
  for(const pass of [0,1]){
   for(const {word,line,k} of items){
    if(seen.has(k)||!pass&&sources.has(line))continue
    queue.push({word,line,k});seen.add(k);sources.add(line)
    if(queue.length>=6)return queue
   }
  }
  return queue
 }
 function prepare(kind,questions){
  return questions.map(q=>{
   const job={...q}
   if(kind==='order'){
    const target=tokens(job.line)
    job.bank=shuffle([...target])
    if(simplify(job.bank.join(' '))===simplify(job.line)){
     const j=job.bank.findIndex(x=>norm(x)!==norm(job.bank[0]))
     if(j>0)[job.bank[0],job.bank[j]]=[job.bank[j],job.bank[0]]
    }
   }
   if(kind==='meaning')job.options=shuffle([...job.options])
   return job
  })
 }
 function summary(progress){
  const s=progress?.practiceStats
  if(!s||!s.attempts)return ''
  return 'Самостоятельно · '+s.correct+' из '+s.attempts+(s.assisted?' · с помощью '+s.assisted:'')
 }
 function open(id,section,ui){
  const {show,el,btn,bind,close,home,mark}=ui
  const lesson=S.lessons.get(id)
  if(!lesson?.text)throw Error('Добавь текст в библиотеку')
  const model=section?.model||ReaderText.index(lesson.text)
  const first=section?.first||0,end=section?.end??model.sentences.length
  const lines=model.sentences.slice(first,end)
  const hasStory=typeof StoryShelf!=='undefined'?StoryShelf.forText(lesson.text):null
  const questions=first===0&&end===model.sentences.length&&hasStory?hasStory.questions:[]
  const pools=candidates(lines,questions)
  const source=section?.title||'Весь текст'
  const fromReader=view==='read'
  const title=lesson.title||'Мой текст'
  let pending=S.prog[id]?.textPractice
  let confirm=false
  const valid=p=>p&&Object.hasOwn(names,p.kind)&&Array.isArray(p.queue)&&p.queue.length>0&&p.queue.length<=6&&
    Number.isInteger(p.i)&&p.i>=0&&p.i<p.queue.length&&p.queue.every(q=>q&&typeof q.line==='string'&&q.line.length<500&&
     (p.kind!=='order'||Array.isArray(q.bank)&&q.bank.length<=12)&&
     (!blank(p.kind)||typeof q.word==='string'&&typeof q.k==='string')&&
     (p.kind!=='meaning'||Array.isArray(q.options)&&q.options.includes(q.answer)))&&Array.isArray(p.results)
  if(!valid(pending)||!Array.isArray(pending.built)||!pending.results.every(r=>r&&typeof r.ok==='boolean')||pending.results.length<pending.i||pending.results.length>pending.i+1)pending=null
  if(pending?.kind==='order'){
   const q=pending.queue[pending.i]
   pending.built=[...new Set(pending.built.filter(n=>Number.isInteger(n)&&n>=0&&n<q.bank.length))]
  }
  function save(immediate=true){
   if(!S.lessons.has(id))return
   setProg(id,{textPractice:pending})
   if(immediate)persistNow()
  }
  const back=()=>fromReader?close():home()
  const label='<span class="pr-source">'+esc(title)+' · '+esc(source)+'</span>'
  function page(name,html,up=menu,activity=''){
   const active=document.activeElement
   if(active?.matches('input,textarea'))active.blur()
   show(name,html,activity)
   bind('back',up)
   if(fromReader){el('exit').textContent='К тексту';bind('exit',close)}
   else {el('exit').textContent='К практике';bind('exit',home)}
  }
  function menu(){
   confirm=false
   const repeats=reviewSets(S.prog[id],pools)
   const modes=['meaning','gap','prep','order','dictate'].filter(k=>pools[k].length)
   const items=modes.map(k=>{
    const disabled=k==='dictate'&&!audio()
    const n=blank(k)?Math.min(6,new Set(pools[k].map(q=>k==='prep'?q.line:q.k)).size):Math.min(6,pools[k].length)
    return '<button class="pr-mode" id="lx-mode-'+k+'" '+(disabled?'disabled':'')+'><span><b>'+names[k]+'</b><small>'+(disabled?'На устройстве недоступна озвучка.':descriptions[k])+'</small></span><strong>'+n+'</strong></button>'
   }).join('')
   const stats=summary(S.prog[id])
   page('По тексту',label+
    (pending?'<div class="pr-resume"><b>'+names[pending.kind]+'</b><small>'+esc(pending.source)+' · '+(pending.i+1)+' из '+pending.queue.length+'</small>'+btn('continue','Продолжить',true)+btn('restart','Завершить досрочно')+'</div>':'')+
    (!pending&&Object.keys(repeats).length?'<div class="pr-resume"><b>Повторить сложные места</b><small>Без повторного зачёта в общей статистике</small>'+Object.entries(repeats).map(([k,q])=>btn('fix-'+k,names[k]+' · '+q.length)).join('')+'</div>':'')+
    '<h2>Как потренируемся?</h2><div class="pr-modes">'+(items||'<p>Выбери отрывок с английскими предложениями от трёх слов.</p>')+'</div>'+
    '<p class="pr-help" id="lx-warning" role="status">'+(pending?'Сначала закончи начатую тренировку.':'Ответы сверяются с исходным текстом. Регистр и знаки препинания не влияют на результат.')+'</p>'+
    (stats?'<p class="pr-history">За всё время по этому тексту<br><b>'+esc(stats)+'</b></p>':''),back)
   bind('continue',()=>step(false))
   bind('restart',()=>{
    if(!confirm){confirm=true;el('restart').textContent='Закончить сейчас';el('warning').textContent='Выполненные задания останутся в статистике. Можно продолжить с этого же места.';return}
    pending=null;save();menu()
   })
   for(const [kind,list] of Object.entries(repeats))bind('fix-'+kind,()=>start(kind,shuffle(list),true,source))
   for(const kind of modes){
    const b=el('mode-'+kind)
    if(pending){b.disabled=true;continue}
    if(!b.disabled)bind('mode-'+kind,()=>start(kind,pick(kind,pools[kind])))
   }
  }
  function start(kind,list,retry=false,scope=source){
   pending={kind,queue:prepare(kind,list),i:0,source:scope,retry,results:[],value:'',built:[],hint:false}
   save();step(false)
  }
  function response(p,q){
   if(p.kind==='order')return p.built.map(n=>q.bank[n]).join(' ')
   return p.value||''
  }
  function right(p,q){return blank(p.kind)?q.word:p.kind==='meaning'?q.answer:q.line}
  function grade(skip=false){
   const p=pending
   if(!p||p.results.length>p.i)return
   const q=p.queue[p.i],answer=skip?'':response(p,q)
   if(!skip&&!answer.trim()){el('warn').textContent='Сначала введи ответ или нажми «Не помню».';return}
   if(!skip&&p.kind!=='meaning'&&!simplify(answer)){el('warn').textContent='Введи слова по-английски.';return}
   if(!skip&&p.kind==='order'&&p.built.length!==q.bank.length){el('warn').textContent='Добавь оставшиеся слова или открой ответ.';return}
   const ok=!skip&&(p.kind==='meaning'?answer===q.answer:!!simplify(answer)&&simplify(answer)===simplify(right(p,q)))
   p.results.push({ok,answer,hint:!!p.hint,skip})
   track(id,p.kind,q,ok&&!p.hint)
   if(!p.retry){
    StudyInsights.observe('text',ok&&!p.hint)
    const old=S.prog[id]?.practiceStats||{}
    const stats={attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(ok&&!p.hint),assisted:(old.assisted||0)+Number(ok&&p.hint)}
    setProg(id,{practiceStats:stats})
    if(!p.hint&&!skip&&p.kind==='gap'&&S.words.has(q.k))saveWord(mark(S.words.get(q.k),'write',ok))
   }
   save();step(true)
  }
  function progress(p){
   return '<div class="pr-position">'+esc(p.source)+' · '+(p.i+1)+' из '+p.queue.length+'</div><div class="pr-progress" aria-hidden="true">'+p.queue.map((_,i)=>{
    const result=p.results[i]
    return '<i class="'+(!result?(p.i===i?'active':''):result.ok?(result.hint?'hint':'hit'):'miss')+'"></i>'
   }).join('')+'</div>'
  }
  function report(p,q,result){
   const name=result.ok?(result.hint?'Верно с подсказкой':'Верно'):result.skip?'Посмотри ответ':'Сравни с текстом'
   const tr=q.k&&(S.words.get(q.k)?.tr||ReaderWords.get(q.k).tr)
   const original=p.kind==='meaning'?q.evidence:q.line
   const translation=typeof StoryShelf!=='undefined'&&StoryShelf.translation(original)
   return '<section class="pr-result '+(result.ok?'pr-correct':'')+'" role="status"><b>'+name+'</b>'+
     (!result.skip&&!result.ok?'<p class="pr-yours">Твой вариант · '+esc(result.answer)+'</p>':'')+
     (p.kind==='meaning'?'<h2>'+esc(q.answer)+'</h2><p>'+esc(q.why)+'</p>':
       !result.skip&&!result.ok?correction(result.answer,right(p,q)):'')+
     '<p class="pr-line" lang="en">'+(q.word?markCtx(original,q.word):esc(original))+'</p>'+
     (p.kind==='prep'?'<p>'+esc(notes[q.k]||'Запомни предлог вместе с соседними словами.')+'</p>':tr?'<p>'+esc(q.word)+' · '+esc(tr)+'</p>':'')+
     (translation?'<p class="pr-translation">'+esc(translation)+'</p>':'')+
     (audio()?btn('hearLine','Слушать фразу'):'')+'</section>'+
     '<div class="pr-actions">'+btn('forward',p.i+1<p.queue.length?'Дальше →':'Показать результат',true)+'</div>'
  }
  function finish(){
   const p=pending,missed=p.queue.filter((_,j)=>!p.results[j].ok||p.results[j].hint)
   const correct=p.results.filter(r=>r.ok&&!r.hint).length,assisted=p.results.filter(r=>r.ok&&r.hint).length
   pending=null;save()
   page('Результат','<section class="pr-total"><small>'+esc(names[p.kind])+(p.retry?' · повтор':'')+'</small>'+
    '<strong>'+correct+' из '+p.queue.length+'</strong><span>без подсказок</span>'+
    (assisted?'<p>С подсказкой · '+assisted+'</p>':'')+'</section>'+
    (missed.length?'<h2>Стоит повторить</h2>'+missed.map(q=>'<p class="pr-line">'+esc(right(p,q))+'</p>').join('')+btn('retry','Повторить трудное',true):'<h2>Все задания выполнены самостоятельно</h2>')+
    '<div class="pr-actions">'+btn('toMenu','К упражнениям')+btn('toText','К тексту')+'</div>')
   bind('retry',()=>start(p.kind,shuffle(missed),true,p.source))
   bind('toMenu',menu)
   bind('toText',()=>{close();if(!fromReader)openLesson(id)})
  }
  function step(showResult){
   const p=pending
   if(!p)return menu()
   const q=p.queue[p.i],answer=p.results[p.i],k=p.kind
   if(showResult||answer){
    page(names[k],progress(p)+report(p,q,answer),menu,k==='dictate'?'listen':'exercises')
    bind('hearLine',()=>speak(k==='meaning'?q.evidence:q.line))
    bind('forward',()=>{
     if(p.i+1===p.queue.length)return finish()
     p.i++;p.value='';p.built=[];p.hint=false;save();step(false)
    })
    return
   }
   const order=k==='order',meaning=k==='meaning',dictate=k==='dictate'
   const tr=q.k&&(S.words.get(q.k)?.tr||ReaderWords.get(q.k).tr)
   const title=meaning?q.line:order?'Собери фразу из текста':dictate?'Что ты услышал?':ReaderWords.blanked(q.line,q.word)
   const lead=k==='prep'?'Восстанови предлог из оригинала. Другой вариант может изменить смысл.':meaning?'Выбери один ответ':order?'Нажимай на слова по порядку. Чтобы вернуть слово, нажми на него ещё раз.':dictate?'Прослушай и запиши фразу. Можно слушать несколько раз.':(tr?'Подсказка по смыслу · '+tr:'Вспомни точное слово из текста.')
   const task=meaning?'<div class="pr-options">'+q.options.map((opt,i)=>btn('opt'+i,opt)).join('')+'</div>':
     order?'<div id="lx-made" class="pr-tiles pr-made" aria-live="polite"></div><div id="lx-bank" class="pr-tiles"></div>':
     (dictate?'<div class="pr-actions">'+btn('listen','▶ Слушать')+btn('slow','Медленнее')+'</div>':'')+
     '<label class="pr-field">'+(dictate?'Твой ответ':'Пропущенное слово или фраза')+'<textarea id="lx-entry" lang="en" rows="'+(dictate?3:1)+'" maxlength="320" autocomplete="off" autocapitalize="none" spellcheck="false" autocorrect="off" enterkeyhint="done"></textarea></label>'
   page(names[k],progress(p)+'<h2 class="pr-question" '+(blank(k)?'lang="en"':'')+'>'+esc(title)+'</h2><p>'+esc(lead)+'</p>'+
    task+'<div role="status" id="lx-warn"></div><div id="lx-clue" role="status"></div><div class="pr-actions">'+
    (meaning?'':btn('checkText','Проверить',true)+btn('clueBtn','Подсказка'))+btn('skip','Не помню')+'</div>',menu,k==='dictate'?'listen':'exercises')
   if(meaning)q.options.forEach((s,i)=>bind('opt'+i,()=>{p.value=s;grade()}))
   if(order){
    function draw(){
     const made=el('made'),bank=el('bank')
     made.replaceChildren();bank.replaceChildren()
     function tile(box,i,remove){
      const b=document.createElement('button');b.lang='en';b.textContent=q.bank[i]
      b.setAttribute('aria-label',(remove?'Убрать ':'Добавить ')+q.bank[i])
      if(!remove)b.disabled=p.built.includes(i)
      b.onclick=()=>{
       if(remove)p.built=p.built.filter(n=>n!==i)
       else if(!p.built.includes(i))p.built.push(i)
       el('warn').textContent='';draw();save(false)
      }
      box.append(b)
     }
     if(!p.built.length)made.textContent='Твоя фраза'
     for(const i of p.built)tile(made,i,true)
     q.bank.forEach((_,i)=>tile(bank,i,false))
    }
    draw()
   }
   if(!order&&!meaning){
    const field=el('entry');field.value=p.value||''
    field.oninput=()=>{p.value=field.value;el('warn').textContent='';save(false)}
    field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();p.value=field.value;grade()}}
   }
   function hint(){
    p.hint=true
    const words=tokens(right(p,q))
    el('clue').textContent=order?'Начало · '+words.slice(0,words.length>5?2:1).join(' '):'Первые буквы · '+words.map(w=>w[0]+'·'.repeat(Math.min(12,w.length-1))).join(' ')
    el('clue').hidden=false;el('clue').className='pr-clue';el('clue').lang='ru'
    if(el('clueBtn'))el('clueBtn').hidden=true
    save(false)
   }
   bind('clueBtn',hint)
   if(p.hint&&!meaning)hint()
   bind('skip',()=>grade(true))
   bind('checkText',()=>{if(el('entry'))p.value=el('entry').value;grade()})
   if(dictate){
    bind('listen',()=>speak(q.line))
    bind('slow',()=>speak(q.line,null,Math.max(.5,rate*.72)))
    if(audio())speak(q.line)
    else el('warn').textContent='Озвучка недоступна. Можно вернуться к заданию позже.'
   }
  }
  menu()
 }
 return {open,tokens,simplify,diff,candidates,pick,summary,dueCount}
})()
