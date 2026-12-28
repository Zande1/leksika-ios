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
function arrangeCourse(){
 const v=$('#view'),{mine,chosen,level}=summaryForCourse(),hero=v.querySelector('.hero')
 v.querySelector('.corenote')?.remove()
 const done=mine.filter(unitDone).length,cur=chosen&&curFor(chosen)
 hero.outerHTML='<section class="focus-card" id="courseLead"><small>'+level+' · '+done+' из '+mine.length+' тем · '+coursePct()+'%</small><strong>'+esc(chosen?.en||'Уровень пройден')+'</strong><div>'+esc(chosen?.ru||'Закрепи изученные темы')+'</div><div class="track"><i style="width:'+coursePct()+'%"></i></div><button id="resumeTopic">'+(cur?'Продолжить шаг '+(cur.step+1):chosen?'Открыть тему':'Повторить')+' →</button></section>'
 $('#resumeTopic').onclick=()=>{if(!chosen)return go('review');unitPane=cur?'tasks':'rule';go('unit',chosen.id);if(cur)$('[data-step="'+cur.step+'"]')?.click()}
 const units=[...v.querySelectorAll('button[data-u]')]
 const start=v.querySelector('.sec-title')
 if(!start)return
 start.insertAdjacentHTML('beforebegin','<div class="findTopics"><input type="search" id="findTopic" placeholder="Найти тему" aria-label="Найти тему"><select id="topicMode" aria-label="Фильтр тем"><option value="all">Все темы</option><option value="open">Доступные</option><option value="core">Главные</option><option value="done">Пройденные</option></select></div><div class="muted" id="notFound" hidden>Темы не найдены. Проверь другой уровень или убери фильтр.</div>')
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
  v.querySelectorAll('.sec-title').forEach(t=>{
   let b=t.nextElementSibling,found=false
   while(b&&!b.matches('.sec-title')){if(!b.hidden&&b.matches('[data-u]'))found=true;b=b.nextElementSibling}
   t.hidden=!!active&&!found
  })
  $('#notFound').hidden=units.some(b=>!b.hidden)
 }
 q.oninput=mode.onchange=filter;filter()
 for(const b of units)b.onclick=()=>{unitPane='rule';go('unit',b.dataset.u)}
}
function arrangeUnit(){
 const v=$('#view'),u=UNIT(view.arg),panes={rule:[],examples:[],tasks:[],write:[]}
 MeaningCards.attach(u,v)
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
 const titles={rule:'Правило',examples:'Примеры',tasks:'Задания',write:'Речь и текст'}
 const bar=document.createElement('div');bar.className='subnav unitSwitch'
 const end=document.createElement('button');end.className='btn primary big';end.textContent='К заданиям →'
 function select(k,reset=true){
  if(!panes[k]?.length)k='rule'
  unitPane=k
  Object.entries(panes).forEach(([name,nodes])=>nodes.forEach(n=>n.classList.toggle('paneOff',k!==name)))
  bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===k)))
  end.hidden=k==='tasks'||k==='write'
  if(reset)scrollTo(0,0)
 }
 for(const [k,t] of Object.entries(titles))if(panes[k].length){
  const b=document.createElement('button');b.textContent=t;b.dataset.pane=k;b.onclick=()=>select(k);bar.append(b)
 }
 v.prepend(bar);v.append(end);end.onclick=()=>select('tasks')
 select(unitPane,false)
}
window.openWorkshop=target=>{
 if(session||REC.on||view.name==='ielts'&&view.arg)return tip('Сначала заверши текущее занятие в грамматике.',4500)
 if(target==='preps')go('preps')
 if(target==='level')Placement.open()
}
window.courseHome=()=>{if(!session){unitPane='rule';go('course')}}
window.leaveCourse=()=>{flushAct();saveNow();if(REC.on)REC.stop();stopGrammarSpeech();PARENT?.LXStudio?.prepareGrammar?.([])}
function addRuleHelp(it,s){
 if(s.kind==='test')return
 const u=UNIT(it.u),r=u?.rules?.[it.rule],text=r?.[S.lang]||r?.ru
 if(!text)return
 const d=document.createElement('details')
 d.className='ruleHelp'
 d.addEventListener('toggle',()=>{if(d.open&&!s.state.done)s.state.helped=true})
 d.innerHTML='<summary>Вспомнить правило · '+esc(u.en)+'</summary><div>'+esc(text)+'</div>'
 $('#view .sess-top')?.after(d)
}
