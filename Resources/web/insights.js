/* Per-study-day counters. No answer text, word identifiers, network calls or separate store. */
const StudyInsights=(()=>{
 const skills={read:'Перевод на русский',recall:'Вспоминание',hear:'На слух',write:'Правописание',talk:'Устный ответ',text:'Задания по тексту',grammar:'Грамматика'}
 const fields=['choice','self','production',...Object.keys(skills).filter(k=>k!=='grammar')]
 const useful=(a,n)=>Number.isSafeInteger(a)&&Number.isSafeInteger(n)&&n>0&&a>=0&&a<=n&&n<=1e7
 const pair=(item)=>Array.isArray(item)&&useful(item[0],item[1])?[item[0],item[1]]:[0,0]
 const percent=(hit,n)=>n?Math.round(hit/n*100)+'%':'—'
 const dateAt=(n,now=Date.now())=>today(new Date(dayStart(now,-n)))
 function observe(key,ok){
  if(mode==='loading'||!fields.includes(key)||typeof ok!=='boolean')return
  const d=dayRec()
  if(!d.checks||typeof d.checks!=='object'||Array.isArray(d.checks))d.checks={}
  const [a,n]=pair(d.checks[key])
  d.checks[key]=[a+Number(ok),n+1]
  // Older recall totals can include multiple choice. Keep them intact.
  if(key==='recall'){
   const [hits,total]=pair(d.checks.production)
   d.checks.production=[hits+Number(ok),total+1]
  }
  saveDay()
 }
 function review(w,ok,counted,kind,skill,now=Date.now()){
  if(!counted)return
  if(skill!=='choice')observe(skill,ok)
  if(typeof w.last!=='number'||!(w.last>0&&w.last<dayStart(now))||!isDue(w,now))return
  observe(kind==='choice'?'choice':'self',ok)
 }
 function merge(d,other){
  if(!other?.checks)return false
  let changed=false
  for(const key of fields){
   const incoming=pair(other.checks[key])
   if(incoming[1]<=pair(d.checks?.[key])[1])continue
   if(!d.checks||typeof d.checks!=='object'||Array.isArray(d.checks))d.checks={}
   d.checks[key]=incoming;changed=true
  }
  return changed
 }
 function aggregate(days,offset=0,now=Date.now(),grammar=grammarState()){
  const min=dateAt(offset+days-1,now),max=dateAt(offset,now),totals={}
  for(const k of fields)totals[k]=[0,0]
  totals.grammar=[0,0]
  for(const key of Object.keys(S.days)){
   if(key<min||key>max||key.length!==10||!S.days[key]?.checks)continue
   for(const k of fields){
    const [a,n]=pair(S.days[key].checks[k]);totals[k][0]+=a;totals[k][1]+=n
   }
  }
  for(const [date,d] of Object.entries(grammar?.days||{})){
   if(date<min||date>max||date.length!==10||!useful(d?.ok,d?.n))continue
   totals.grammar[0]+=d.ok;totals.grammar[1]+=d.n
  }
  const {choice,self}=totals
  totals.repeat=[choice[0]+self[0],choice[1]+self[1]]
  return totals
 }
 // The new day's allocation is stable once assigned. This can still recommend a
 // different activity if the learner has already finished the proposed one.
 const goals={clinic:6,level:6,read:3,recall:3,hear:2,write:3,talk:3,text:3,grammar:6,preps:6,cards:0,errors:5}
 const headings={...skills,clinic:'Повторить правило',level:'Выбрать стартовую тему',preps:'Английские предлоги',cards:'Карточки к повторению',errors:'Слова с ошибками'}
 function focus({hasLesson,usable,due,mistakes,hasWords},now=Date.now()){
  const grammar=grammarState(),stats=aggregate(14,0,now,grammar),candidates=[]
  const add=(key,score,note)=>candidates.push({key,goal:goals[key],title:headings[key],score,note})
  if(hasLesson){
   let difficult=0
   for(const [id,l] of S.lessons)if(l?.text)difficult+=TextPractice.dueCount(S.prog[id])
   if(difficult)add('text',0.66,'Повторить сложные места · '+difficult)
  }
  const date=dateAt(0,now),first=dateAt(13,now)
  let weak,waiting=false
  for(const hist of Object.values(grammar?.clinic||{})){
   if(!Array.isArray(hist))continue
   const h=hist.slice(-10).filter(x=>typeof x?.id==='string'&&typeof x.day==='string'&&x.day<=date)
   for(const row of practiceSignals(h,date)){
    if(row.wait){waiting=true;continue}
    if(!weak||row.score>weak.score)weak=row
   }
  }
  if(grammar?.clinicRun?.q?.length)add('clinic',.94,'Продолжить начатый разбор ошибок')
  else if(weak)add('clinic',weak.weak ? .84 : .48,weak.label+' · '+(weak.miss?'ошибок '+weak.miss+' из '+weak.n:'до 5 заданий'))
  const [a,n]=stats.repeat
  if(due>=20||due&&n>=8&&a/n<0.8)add('cards',due>=35?0.86:0.60,'На сегодня · '+due+(n>=8?' · за 14 дней верно '+a+' из '+n:''))
  if(mistakes&&n>=8&&a/n<0.7)add('errors',0.71,'На повторении верно '+a+' из '+n+' за 14 дней')
  const preps=Object.values(grammar?.preps?.stats||{}),wrong=preps.filter(c=>c?.wrong).length
  const ready=preps.filter(c=>c?.due&&c.due<=date).length
  if(wrong||ready)add('preps',wrong>=2?0.82:0.5,wrong?'Разобрать ошибки · '+wrong:'К повторению · '+ready)
  const recent=aggregate(3,0,now,grammar)
  for(const k of Object.keys(skills)){
   if(k==='grammar'&&(weak||waiting))continue
   const [hits,total]=stats[k], [correct,attempts]=recent[k]
   if(attempts>=8&&correct/attempts>=.85)continue
   if(total<6||total-hits<2||hits/total>=0.85)continue
   if(k==='text'&&!hasLesson||k==='hear'&&!hasLesson&&!hasWords||k==='talk'&&!hasWords||['read','recall','write'].includes(k)&&!usable)continue
   const score=1-(hits+2)/(total+3)
   add(k,score,k==='hear'?'Самооценка за 14 дней · получилось '+hits+' из '+total:'За 14 дней верно '+hits+' из '+total+' · '+percent(hits,total))
  }
  // A practice suggestion, never a due card. Do not infer failure from a missing sample.
  if(!candidates.length&&usable&&!due&&!grammar?.placement?.run&&stats.choice[0]>=6){
   const attempts=Math.max(stats.production[1],stats.recall[1]-stats.choice[1])
   if(attempts<3)add('recall',.15,'Выбор из вариантов уже был. Попробуй вспомнить английские слова без подсказки.')
  }
  if(!candidates.length){
   if(due)add('cards',.2,'Вспомни до подсказки · к повторению '+due)
   else if(grammar?.placement?.run)add('level',.2,'Продолжить проверку грамматики')
   else if(usable&&!Object.keys(skills).some(k=>stats[k][1])&&Object.entries(S.days).some(([d,r])=>d<first&&((r?.reviews||0)>0||Object.keys(r?.checks||{}).length)))
    add('recall',.15,'Вернись к знакомым словам · вспомни перевод без подсказки')
   else if(!grammar?.placement?.result&&!grammar?.days?.[date]?.n&&!stats.grammar[1]&&!weak&&!waiting&&!Object.keys(grammar?.items||{}).length&&!Object.keys(skills).some(k=>stats[k][1]))
    add('level',.1,'Начни с 5 вопросов по грамматике')
  }
  return candidates.sort((a,b)=>b.score-a.score)[0]
 }
 function pace(goal,now=Date.now()){
  const grammar=grammarState()?.days||{},minutes=[]
  for(let i=1;i<=14;i++){
   const k=dateAt(i,now),d=S.days[k],g=grammar[k]
   const time=key=>Math.max(0,Number(d?.study?.ms?.[key])||0)
   const ms=Math.max(time('read'),(d?.rsec||0)*1000)+Math.max(g?.activeMs||0,(g?.act||0)*1000)+['cards','listen','exercises','dialogue','mistakes'].reduce((t,k)=>t+time(k),0)
   if(Number.isFinite(ms)&&ms>=60000)minutes.push(ms/60000)
  }
  if(minutes.length<4)return null
  minutes.sort((a,b)=>a-b)
  const half=Math.floor(minutes.length/2),median=Math.round((minutes[half]+minutes[Math.floor((minutes.length-1)/2)])/2)
  const recommended=Math.min(360,Math.max(10,Math.round(median/5)*5))
  if(Math.abs(goal-recommended)<Math.max(5,goal*.15))return null
  return {median,n:minutes.length,recommended}
 }
 function report(){
  const now=Date.now(),grammar=grammarState()
  const records=[7,30,90].map(days=>({days,data:aggregate(days,0,now,grammar)}))
  const rows=records.map(({days,data})=>{
   const [a,n]=data.repeat
   return `<div class="recallWindow" data-window="${days}"><span>${days} дней</span><strong>${percent(a,n)}</strong>
   <div class="track"><i style="width:${n?100*a/n:0}%"></i></div><small>${n?a+' из '+n:'Нет данных'}</small></div>`
  }).join('')
  const week=records[0].data,[a,n]=week.repeat,[oldHit,oldN]=aggregate(7,7,now,grammar).repeat
  const delta=n>=10&&oldN>=10?Math.round(100*(a/n-oldHit/oldN)):null
  const desc=delta==null?'':`<div class="small">${delta?((delta>0?'+':'')+delta+' п. п.'):'Без изменений'} к предыдущим 7 дням · было ${oldHit} из ${oldN}</div>`
  const details=records.filter(r=>r.data.repeat[1]).map(({days,data})=>`<div class="recallSplit"><b>${days} дн.</b><span>${data.choice[1]?data.choice.join(' / '):'—'}</span><span>${data.self[1]?data.self.join(' / '):'—'}</span></div>`).join('')
  return `<section class="panel recallPanel"><h2>Как запоминаются карточки</h2><div class="small muted">Правильные ответы с первой попытки на плановых повторениях</div>
    <div class="recallWindows">${rows}</div>${desc}
    ${!details?'<div class="small">Здесь появятся результаты, когда повторишь карточки прошлых дней.</div>':''}
    <details class="how"><summary>Какие ответы учитываются</summary><div class="small muted">Берём знакомые карточки, которые пора повторить. Считаем первый ответ за учебный день без подсказки контекстом. Новые слова, занятия наперёд и повтор сразу после ошибки пропускаем. День начинается в 04:00. Статистика собирается с версии 1.9.</div>
     ${details?'<div class="recallSplit"><span>Срок</span><span>Выбор</span><span>Самооценка</span></div>'+details:''}
    </details></section>`
 }
 return {observe,review,merge,aggregate,focus,pace,report}
})();
