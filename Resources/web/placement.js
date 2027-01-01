/* A short starting-point check using two curated variants per skill.
   Separate from the units' scores, final exams and spaced review queues. */
const Placement=(()=>{
 const levels=['A1','A2','B1','B2','C1','C2'],course=['a','a','b','c','d','e']
 const outline=[
  ['be1.0 be1.38','ps1.0 ps1.39','pron.0 pron.37','art.1 art.2','prep.6 prep.7'],
  ['pastcs.6 pastcs.8','comp.6 comp.8','pp1.0 pp1.37','must.0 must.37','if1.0 if1.2'],
  ['indq.1 indq.2','if2.6 if2.8','forsince.0 forsince.36','pastperf.0 pastperf.36','rel.0 rel.41'],
  ['mixcond.0 mixcond.37','invers.7 invers.8','passrep.7 passrep.8','partcl.0 partcl.37','pmod.0 pmod.38'],
  ['invers2.1 invers2.2','prepc1.1 prepc1.2','partc1.7 partc1.9','subj.7 subj.8','vpat3.1 vpat3.2'],
  ['condfor.7 condfor.9','subjfix.7 subjfix.8','cleft2.0 cleft2.37','idstruct.9 idstruct.8','idstruct.0 idstruct.2']
 ].map(arr=>arr.map(ids=>ids.split(' ')))
 const width=5,pass=4
 const valid=new Map()
 outline.forEach((sets,lv)=>sets.forEach((ids,i)=>ids.forEach(id=>valid.set(id,{lv,i}))))
 const group=k=>Math.floor(k/width)
 const intro='Это ориентир для выбора тем в курсе. Проверка охватывает часть грамматики и не определяет общий уровень английского.'
 const button=(id,label,p='')=>`<button class="btn ${p}" id="${id}">${esc(label)}</button>`
 function validAnswer(r,i){
  return !!(r&&valid.get(r.id)?.lv===group(i)&&ITEMS.has(r.id)&&typeof r.response==='string'&&r.response.length<=120&&typeof r.ok==='boolean')
 }
 function result(){
  const p=S.placement?.result
  if(!p||!Array.isArray(p.answers)||!p.answers.length||p.answers.length%width||p.answers.length>30||!p.answers.every(validAnswer))return null
  return p
 }
 function run(){
  const p=S.placement?.run
  if(!p||!Array.isArray(p.q)||p.q.length!==30||!Array.isArray(p.answers)||p.answers.length>=30||!p.answers.every((r,i)=>validAnswer(r,i)&&r.id===p.q[i])||new Set(p.q).size!==30)return null
  if(!p.q.every((id,i)=>valid.get(id)?.lv===group(i)&&ITEMS.has(id)))return null
  return p
 }
 function summary(r){
  const blocks=[]
  for(let i=0;i<r.answers.length;i+=width){
   const rows=r.answers.slice(i,i+width),n=rows.filter(x=>x.ok).length
   blocks.push({level:levels[group(i)],n,passed:n>=pass})
  }
  const last=blocks.at(-1),start=blocks.length-1,met=start-Number(!last.passed)
  return {blocks,start,met,level:levels[met]||'',score:r.answers.filter(x=>x.ok).length}
 }
 function begin(){
  if(!run()){
   const prev=result(),used=new Set((prev?.answers||[]).map(r=>r.id))
   const q=outline.flatMap(sets=>shuffle(sets).map(ids=>ids.some(k=>used.has(k))?ids.find(k=>!used.has(k)):shuffle(ids)[0]))
   S.placement={...(prev?{result:prev}:{}),run:{q,answers:[]}}
   saveNow()
  }
  go('level','check')
 }
 function assess(id,typed){
  const p=run()
  if(!p||p.q[p.answers.length]!==id||view.name!=='level'||view.arg!=='check')return
  const it=ITEMS.get(id),response=typed.trim().slice(0,120)
  const score=!response?'bad':it.t==='mc'?(it.o[it.c]===response?'ok':'bad'):courseCheck(it,response).res
  p.answers.push({id,response,ok:score==='ok'||score==='typo',typo:score==='typo'})
  delete p.draft;delete p.order
  if(p.answers.length%width===0){
   const passed=p.answers.slice(-width).filter(x=>x.ok).length>=pass
   if(!passed||p.answers.length===p.q.length){
    const finished={answers:p.answers,date:dayKey()}
    finished.level=summary(finished).level
    S.placement={result:finished}
    saveNow();go('level','result');return
   }
  }
  saveNow();go('level','check')
 }
 function question(){
  const p=run()
  if(!p)return go('level')
  const i=p.answers.length,it=ITEMS.get(p.q[i]),choice=it.t==='mc'
  if(choice&&(!Array.isArray(p.order)||new Set(p.order).size!==it.o.length||p.order.length!==it.o.length||!it.o.every((_,j)=>p.order.includes(j)))){
   p.order=shuffle(it.o.map((_,j)=>j));save()
  }
  const [before,after]=it.q.split('___')
  const prompt=choice?`<div class="ppOptions">${p.order.map(j=>`<button class="btn" data-check-choice="${j}">${esc(it.o[j]==='—'?'Без слова':it.o[j])}</button>`).join('')}</div>`:
   `<form id="levelForm"><label for="levelText">Впиши пропущенное слово или фразу</label>
    <input id="levelText" class="inp" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="120" enterkeyhint="next" required>
    <button class="btn primary" type="submit">Дальше →</button></form>`
  $('#view').innerHTML=`<section class="panel pp"><div class="ppLegend"><strong>Блок ${levels[group(i)]}</strong><small>${i%width+1} / ${width}</small></div>
    <div class="track"><i style="width:${i%width*100/width}%"></i></div><div class="ppQuestion" lang="en">${esc(before)}<b>___</b>${esc(after)}</div>
    ${prompt}${button('levelSkip','Не знаю')}<div class="muted small">Разбор ответов появится в конце проверки. Можно выйти и продолжить позже.</div></section>`
  $('#levelSkip').onclick=()=>assess(it.id,'')
  if(choice){
   document.querySelectorAll('[data-check-choice]').forEach(b=>b.onclick=()=>assess(it.id,it.o[+b.dataset.checkChoice]))
  }else{
   const field=$('#levelText')
   field.value=typeof p.draft==='string'?p.draft.slice(0,120):''
   field.oninput=()=>{p.draft=field.value;save()}
   $('#levelForm').onsubmit=e=>{e.preventDefault();if(field.value.trim())assess(it.id,field.value);else field.focus()}
  }
 }
 function overview(){
  const p=run(),r=result()
  const resume=p?'Продолжить · '+levels[group(p.answers.length)]+' · '+(p.answers.length%width+1)+'/5':r?'Пройти заново':'Начать проверку'
  const s=r&&summary(r)
  $('#view').innerHTML=`<section class="panel pp"><div class="ppKicker">Грамматика · A1–C2</div>
   <h2>С какого уровня начать?</h2>
   <div>Выбирай варианты и вписывай короткие ответы. В каждом блоке пять заданий. Четыре верных ответа открывают следующий блок.</div>
   <div>От 5 до 30 вопросов. Если сомневаешься, нажми «Не знаю».</div>
   ${button('levelStart',resume,'primary')}
   ${r?button('levelLast','Последний разбор · '+(s.level||'начни с A1')):''}
   <div class="small muted">${intro} Баллы за темы и экзамены не изменятся.</div></section>`
  $('#levelStart').onclick=begin
  if(r)$('#levelLast').onclick=()=>go('level','result')
 }
 function answerText(it){
  const word=it.ans[0]==='—'?'':it.ans[0]
  return it.q.replace('___',word).replace(/\s+\([^()]*\)\s*$/,'').replace(/ {2,}/g,' ').trim()
 }
 function report(){
  const r=result()
  if(!r)return go('level')
  const {blocks,start,met,level,score}=summary(r)
  const rows=r.answers.filter(a=>!a.ok||a.typo),target=levels[start]
  const header=met<0?'Начни с основ A1':met===5?'Пройдены все шесть блоков':'Пройден блок '+level+' · дальше '+target
  const note=rows.length&&rows.every(a=>!a.response)&&rows.length===r.answers.length?'Все вопросы пропущены. Данных для оценки пока нет. Попробуй задания с разбором.':met===5?'Закрепи сложные конструкции и проверь их в своей речи.':'Сначала разбери трудные вопросы, затем переходи к темам '+target+'.'
  const targets=new Map()
  for(const a of rows){
   const it=ITEMS.get(a.id),key=skillKey(it)
   if(!a.ok&&trackable(it)&&!targets.has(key))targets.set(key,{key,u:UNIT(it.u),h:clinicHistory()[key]||[]})
  }
  const practice=[...targets.values()].slice(0,3)
  const list=rows.map(a=>{
   const it=ITEMS.get(a.id),u=UNIT(it.u),rule=u.rules[it.rule],hint=a.response&&!a.typo?Coach.detect(it,a.response):null
   return `<article class="levelAnswer"><small class="ppKicker">${levels[valid.get(a.id).lv]} · ${esc(u.en)}</small>
    <div class="ppSentence" lang="en">${esc(answerText(it))}</div>
    <div class="muted small">${a.typo?'Зачтено с опечаткой':a.response?'Твой ответ':'Ответ пропущен'}${a.response?' · '+esc(a.response):''}</div>
    <div>${esc(rule?.[S.lang]||rule?.ru||u.ru)}</div>
    ${hint?Coach.explain(hint):''}
    <div class="ppActions">${CAN_SPEAK?`<button class="btn sm" data-level-say="${a.id}">Послушать</button>`:''}
    ${unlocked(u)?`<button class="btn sm" data-level-open="${u.id}">К теме →</button>`:''}</div></article>`
  }).join('')
  $('#view').innerHTML=`<section class="panel pp"><div class="ppKicker">${esc(r.date)} · ${score} из ${r.answers.length}</div><h2>${header}</h2>
   <div class="levelGrid">${levels.map((lv,i)=>`<div class="${blocks[i]?.passed?'passed':''}"><b>${lv}</b><span>${blocks[i]?blocks[i].n+'/5':'—'}</span></div>`).join('')}</div>
   <div>${note}</div>
   ${practice.length&&!clinicCheckpoint()?'<div class="muted small">Сначала повтори · '+practice.map(x=>esc(x.u.en)).join(', ')+'</div>':''}
   ${practice.length?button('levelPractice',clinicCheckpoint()?'Продолжить разбор ошибок':'Потренироваться · до 5 заданий','primary'):''}${button('levelCourse','К темам '+(start<2?'A1–A2':target),practice.length?'':'primary')}
   <div class="small muted">${intro}</div></section>
   ${list?`<section class="panel pp"><h2>Что повторить</h2>${list}</section>`:''}
   ${button('levelBack','К проверке уровня')}`
  if($('#levelPractice'))$('#levelPractice').onclick=()=>targetedDrill(practice,new Set(r.answers.map(a=>a.id)))
  $('#levelBack').onclick=()=>go('level')
  $('#levelCourse').onclick=()=>{S.lv=course[start];filterMode='all';courseQuery='';saveNow();go('course')}
  document.querySelectorAll('[data-level-open]').forEach(b=>b.onclick=()=>{unitPane='rule';go('unit',b.dataset.levelOpen)})
  document.querySelectorAll('[data-level-say]').forEach(b=>b.onclick=()=>speak(answerText(ITEMS.get(b.dataset.levelSay))))
 }
 function render(){
  $('#title').textContent='Проверка уровня'
  if(view.arg==='check')return question()
  if(view.arg==='result')return report()
  overview()
 }
 function banner(){
  const p=run(),latest=result()
  const label=p?'Продолжить · '+levels[group(p.answers.length)]:latest?'К разбору · '+(summary(latest).level||'старт A1'):'От A1 до C2'
  return `<button id="placementBtn" class="quickLesson"><b>Проверка уровня</b><span>${label}</span><i aria-hidden="true">›</i></button>`
 }
 return {render,banner,open:()=>go('level',!run()&&result()?'result':null),active:()=>view.arg==='check'&&!!run(),back:()=>go(view.arg?'level':'course'),outline,summary}
})();
