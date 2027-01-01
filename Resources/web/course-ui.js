// Grammar uses the host's permanent tab bar. This toolbar only switches course views.
function courseChrome(due){
 const bar=$('#courseBar')
 bar.hidden=!!session||['unit','ielts','oral','preps','level'].includes(view.name)
 if(bar.hidden)return
 $('#title').textContent='Грамматика'
 $('#backBtn').hidden=true
 $('#topActions').innerHTML='<button class="btn sm" id="coursePrefs">'+(view.name==='settings'?'Готово':'Настройки')+'</button>'
 $('#coursePrefs').onclick=()=>go(view.name==='settings'?'course':'settings')
 bar.innerHTML=Object.entries({course:'Темы',review:'Повторение'+(due?' · '+due:''),stats:'Прогресс'}).map(([k,l])=>'<button data-section="'+k+'" aria-pressed="'+(view.name===k)+'">'+l+'</button>').join('')
 bar.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.section))
}
function summaryForCourse(){
 const mine=lvUnits(S.lv),chosen=mine.find(u=>curFor(u))||mine.find(u=>!unitDone(u)&&unlocked(u))
 const level=LEVELS.find(l=>l.id===S.lv).cefr
 LS.set('lx-course-summary',{title:level+' · '+(chosen?.en||'Уровень пройден')})
 return {mine,chosen,level}
}
let filterMode='all',courseQuery='',unitPane='rule'
const expandedTopics=new Set()
function topicGroups(v){
 const list=document.createElement('div'),groups=[]
 list.className='topicList'
 const sections=SECTIONS.filter(sec=>sec.lv===S.lv)
 const titles=[...v.querySelectorAll('.sec-title')]
 titles[0].before(list)
 list.insertAdjacentHTML('afterbegin','<div class="outlineLabel"><b>Разделы</b><span>Пройдено тем</span></div>')
 sections.forEach((sec,i)=>{
  const title=titles[i],key=S.lv+'-'+i
  const button=document.createElement('button'),body=document.createElement('div')
  button.className='groupToggle';body.className='topicBody';body.id='topics-'+key
  button.setAttribute('aria-controls',body.id)
  const count=sec.units.filter(unitDone).length
  button.setAttribute('aria-label',sec.ru+' · пройдено тем '+count+' из '+sec.units.length)
  button.innerHTML='<span>'+esc(sec.ru)+'</span><small>'+count+' / '+sec.units.length+'</small>'
  while(title.nextElementSibling&&!title.nextElementSibling.matches('.sec-title'))body.append(title.nextElementSibling)
  title.remove()
  list.append(button,body)
  function expand(open){
   body.hidden=!open
   button.setAttribute('aria-expanded',String(open))
  }
  button.onclick=()=>{
   if(body.hidden)expandedTopics.add(key);else expandedTopics.delete(key)
   expand(body.hidden)
  }
  groups.push(active=>{
   button.hidden=active&&!body.querySelector('[data-u]:not([hidden])')
   expand(!button.hidden&&(active||expandedTopics.has(key)))
  })
 })
 return active=>groups.forEach(update=>update(active))
}
function returnToTopic(id){
 go('course')
 const target=$('[data-u="'+id+'"]')
 if(!target||target.hidden)return $('#resumeTopic').focus()
 const body=target.closest('.topicBody')
 if(body?.hidden)$('[aria-controls="'+body.id+'"]').click()
 target.focus({preventScroll:true})
 target.scrollIntoView?.({block:'center'})
}
function arrangeCourse(){
 const v=$('#view'),{mine,chosen,level}=summaryForCourse(),hero=v.querySelector('.hero')
 v.querySelector('.corenote')?.remove()
 const done=mine.filter(unitDone).length,cur=chosen&&curFor(chosen)
 hero.outerHTML='<section class="focus-card" id="courseLead"><small>'+level+' · '+done+' из '+mine.length+' тем · '+coursePct()+'%</small><strong>'+esc(chosen?.en||'Уровень пройден')+'</strong><div>'+esc(chosen?.ru||'Закрепи изученные темы')+'</div><div class="track"><i style="width:'+coursePct()+'%"></i></div><button id="resumeTopic">'+(cur?'Продолжить шаг '+(cur.step+1):chosen?'Открыть тему':'Повторить')+' →</button></section>'
 $('#resumeTopic').onclick=()=>{if(!chosen)return go('review');unitPane=cur?'tasks':'rule';go('unit',chosen.id);if(cur)$('[data-step="'+cur.step+'"]')?.click()}
 if(chosen&&!cur){
  const btn=document.createElement('button')
  btn.textContent='Практика →';btn.id='quickStep'
  btn.onclick=()=>{unitPane='tasks';go('unit',chosen.id);$('.nextStep [data-step]').click()}
  const line=document.createElement('div');line.className='leadActions'
  line.append($('#resumeTopic'),btn);$('#courseLead').append(line)
 }
 const units=[...v.querySelectorAll('button[data-u]')]
 const start=v.querySelector('.sec-title')
 if(!start)return
 start.insertAdjacentHTML('beforebegin','<div class="findTopics"><input type="search" id="findTopic" placeholder="Найти тему" aria-label="Найти тему"><select id="topicMode" aria-label="Фильтр тем"><option value="all">Все темы</option><option value="open">Доступные</option><option value="core">Главные</option><option value="done">Пройденные</option></select></div><div class="muted" id="notFound" hidden>Темы не найдены. Проверь другой уровень или убери фильтр.</div>')
 const updateGroups=topicGroups(v)
 const q=$('#findTopic'),mode=$('#topicMode')
 q.value=courseQuery;mode.value=filterMode
 function filter(){
  filterMode=mode.value;courseQuery=q.value
  const term=q.value.toLowerCase().trim(),active=term||filterMode!=='all'
  for(const b of units){
   const u=UNIT(b.dataset.u)
   b.hidden=!(u.en+' '+u.ru).toLowerCase().includes(term)||(filterMode==='core'&&!CORE.has(u.id))||(filterMode==='open'&&!unlocked(u))||(filterMode==='done'&&!unitDone(u))
  }
  v.querySelectorAll('.unit.test,.soon').forEach(b=>b.hidden=!!active)
  updateGroups(!!active)
  v.querySelectorAll('.sec-title').forEach(t=>{
   let b=t.nextElementSibling,found=false
   while(b&&!b.matches('.sec-title')){if(!b.hidden&&b.matches('[data-u]'))found=true;b=b.nextElementSibling}
   t.hidden=!!active&&!found
  })
  $('#notFound').hidden=units.some(b=>!b.hidden)
  v.querySelector('.topicList').hidden=!$('#notFound').hidden
 }
 q.oninput=mode.onchange=filter;filter()
 for(const b of units)b.onclick=()=>{unitPane='rule';go('unit',b.dataset.u)}
}
function arrangeUnit(){
 const v=$('#view'),u=UNIT(view.arg),panes={rule:[],examples:[],tasks:[],write:[]}
 MeaningCards.attach(u,v)
 if(u.id==='requests')v.querySelector('#fw').closest('.panel').before(Writing.messagePanel())
 let key='rule'
 for(const node of [...v.children]){
  if(node.matches('.task'))key=node.textContent.startsWith('Практика')?'tasks':'write'
  const section=node.matches('.words')?'examples':key
  panes[section].push(node)
 }
 const prepTopic={prep:'when',prepmov:'to',vprep:'verbs',timeprep:'deadline',vprep2:'verbs',vprep3:'verbs',adjprep:'adjectives',nounprep:'adjectives',prepby:'travel',cprep:'compound',prepc1:'formal'}[u.id]
 if(prepTopic){
  const link=document.createElement('button')
  link.className='btn';link.textContent='Предлоги · сравнить и потренироваться →'
  link.onclick=()=>go('preps',prepTopic);v.append(link);panes.rule.push(link)
 }
 const cur=curFor(u),step=cur?.step??Math.min(stepsDone(u),u.steps.length-1)
 const active=v.querySelector('[data-step="'+step+'"]')
 if(active){
  const row=active.closest('.step'),first=v.querySelector('.step')
  row.classList.add('nextStep')
  const heading=panes.tasks[0]
  if(heading?.matches('.task'))heading.textContent=(cur?'Продолжить':unitFull(u)?'Повторить':'Следующий шаг')+' · '+(step+1)+' из '+u.steps.length
  if(first!==row)first.before(row)
  const action=document.createElement('button')
  action.className='startNow'
  action.innerHTML='<span>Шаг '+(step+1)+' из '+u.steps.length+(cur?' · '+cur.i+' / '+cur.q.length:'')+'</span><b>'+(cur?'Продолжить':unitFull(u)?'Повторить':'Практика')+' →</b>'
  action.onclick=()=>{unitPane='tasks';active.click()}
  v.prepend(action);panes.rule.unshift(action)
 }
 const titles={rule:'Правило',examples:'Примеры',tasks:'Задания',write:'Речь и текст'}
 const bar=document.createElement('div');bar.className='subnav unitSwitch'
 const end=document.createElement('button');end.className='btn primary big';end.textContent=cur?'Продолжить шаг '+(step+1)+' →':'К практике →'
 function select(k,reset=true){
  if(!panes[k]?.length)k='rule'
  if(reset)AiFold.close(v)
  unitPane=k
  Object.entries(panes).forEach(([name,nodes])=>nodes.forEach(n=>n.classList.toggle('paneOff',k!==name)))
  bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===k)))
  end.hidden=k==='tasks'||k==='write'
  if(reset){scrollTo(0,0);bar.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 }
 for(const [k,t] of Object.entries(titles))if(panes[k].length){
  const b=document.createElement('button');b.textContent=t;b.dataset.pane=k;b.onclick=()=>select(k);bar.append(b)
 }
 v.prepend(bar);v.append(end);end.onclick=()=>v.querySelector('.startNow')?.click()
 select(unitPane,false)
 bar.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
window.openWorkshop=target=>{
 if(target==='reviewPlan'){
  if(!session&&!REC.on&&['course','review'].includes(view.name))go(reviewPlan().ids.length?'review':'course')
  return
 }
 if(session||REC.on||view.name==='ielts'&&view.arg)return tip('Сначала заверши текущее занятие в грамматике.',4500)
 if(target==='message'){
  unitPane='write'
  go('unit','requests')
  const topic=$('#msgTopic'),back=document.createElement('button')
  back.className='btn';back.textContent='‹ К практике'
  back.onclick=()=>{saveNow();window.courseHome();PARENT.location.hash='practice'}
  topic.closest('.panel').prepend(back)
  back.scrollIntoView({block:'center'})
  back.focus({preventScroll:true})
  return
 }
 if(target==='clinic')return targetedDrill(clinicRanks().filter(row=>!row.wait))
 if(target==='prepReview')return Prepositions.review()
 if(target==='preps')go('preps')
 if(target==='level')Placement.open()
}
window.courseHome=()=>{if(!session){unitPane='rule';go('course')}}
window.leaveCourse=()=>{flushAct();saveNow();if(REC.on)REC.stop();stopGrammarSpeech();PARENT?.LXStudio?.prepareGrammar?.([])}
function addRuleHelp(it,s){
 if(s.kind==='test')return
 const u=UNIT(it.u),r=u?.rules?.[it.rule],text=it.contextHint||r?.[S.lang]||r?.ru
 if(!text)return
 const d=document.createElement('details')
 d.className='ruleHelp'
 const state=s.state
 function markHelp(){
  if(session!==s||s.state!==state||state.done||state.helped)return
  state.helped=true
  s.helpedAt=s.i
  keepCur(s.i)
 }
 d.addEventListener('toggle',()=>{if(d.open)markHelp()})
 d.innerHTML='<summary>'+(it.contextHint?'На что обратить внимание?':'Вспомнить правило · '+esc(u.en))+'</summary><div>'+esc(text)+'</div>'
 // The toggle event can arrive after submit or a page reload.
 d.querySelector('summary').addEventListener('click',()=>{if(!d.open)markHelp()})
 $('#view .sess-top')?.after(d)
}

// On short screens the answer bar moves into the document flow.
function revealGrammarCheck(){
 const input=document.activeElement
 if(innerHeight>490||input?.id!=='ans')return
 const check=$('#checkBtn')
 if(!check)return
 const delta=Math.ceil(check.getBoundingClientRect().bottom-innerHeight+8)
 if(delta>0&&input.getBoundingClientRect().top>=delta)window.scrollBy(0,delta)
}
window.addEventListener('resize',revealGrammarCheck)
document.addEventListener('focusin',e=>{
 if(innerHeight<=490&&e.target.id==='ans')requestAnimationFrame(revealGrammarCheck)
})
