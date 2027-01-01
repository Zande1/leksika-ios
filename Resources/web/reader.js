// Text coordinates are absolute word offsets, including when only one page is mounted.
const ReaderText=(()=>{
 const limit=160,soft=Math.floor(limit*1.4)
 function parts(text){
  // Keep ordinary sentence borders. Limit exceptionally long unpunctuated transcripts as well.
  const words=[...text.matchAll(new RegExp(WORD_RE.source,'g'))]
  if(words.length<=soft)return [[text,words.length]]
  const out=[]
  for(let i=0;i<words.length;i+=limit){
   out.push([text.slice(i?words[i].index:0,words[i+limit]?.index),Math.min(limit,words.length-i)])
  }
  return out
 }
 function index(text){
  const lines=[],sentences=[],offsets=[],pages=[]
  let count=0,page
  function paragraph(first,end){
   if(first===end)return
   const from=offsets[first],to=offsets[end]??count
   if(!page||page.to>page.from&&to-page.from>limit){
    page={first,from,to,end,blocks:[],el:null}
    pages.push(page)
   }
   page.blocks.push([first,end])
   page.to=to;page.end=end
  }
  for(const p of text.replace(/\r\n?/g,'\n').split(/\n+/)){
   if(!p.trim())continue
   let first=lines.length
   for(const s of splitSentences(p.trim())){
    for(const [line,n] of parts(s)){
     offsets.push(count);lines.push(line);sentences.push(line.trim());count+=n
    }
   }
   // Preserve normal page boundaries from 1.6, including a short paragraph allowed to run over.
   if(count-offsets[first]>soft){
    for(let i=first+1;i<lines.length;i++){
     if(offsets[i]>offsets[first]&&(offsets[i+1]??count)-offsets[first]>limit){paragraph(first,i);first=i}
    }
   }
   paragraph(first,lines.length)
  }
  offsets.push(count)
  return {lines,sentences,offsets,pages,total:count}
 }
 function html(model,page){
  let n=0
  return page.blocks.map(([first,end])=>{
   let out='<p>'
   for(let i=first;i<end;i++){
    const s=model.lines[i]
    out+='<span class="sent" data-i="'+i+'">'
    let last=0
    for(const match of s.matchAll(new RegExp(WORD_RE.source,'g'))){
     const word=match[0],k=norm(word)
     out+=esc(s.slice(last,match.index))+'<span role="button" tabindex="-1" aria-haspopup="dialog" class="w s'+statusOf(k)+'" data-n="'+(n++)+'" data-k="'+esc(k)+'">'+esc(word)+'</span>'
     last=match.index+word.length
    }
    out+=esc(s.slice(last))+'</span>'
    if(model.story)out+='<span class="sent-ru" lang="ru">'+esc(StoryShelf.translation(s))+'</span>'
   }
   return out+'</p>'
  }).join('')
 }
 function mount(model,page){
  const el=document.createElement('div')
  el.className='pg';el.lang='en'
  el.innerHTML=html(model,page)
  $('#text').replaceChildren(el)
  // Never keep references to detached pages filled with word nodes.
  if(model.active)model.active.el=null
  page.el=el;model.active=page
  return Array.from(el.getElementsByClassName('w'))
 }
 function pageFor(pages,n){
  let lo=0,hi=pages.length-1
  while(lo<hi){const mid=(lo+hi)>>1;if(n<pages[mid].to)hi=mid;else lo=mid+1}
  return lo
 }
 function sentenceFor(model,n){
  let lo=0,hi=model.sentences.length-1
  while(lo<hi){const mid=(lo+hi)>>1;if(n<model.offsets[mid+1])hi=mid;else lo=mid+1}
  return lo
 }
 // rd is the contiguous prefix stored by 1.6. Keep disjoint ranges separately
 // so that a jump to the last page never marks skipped words as read.
 function ranges(p,total,extra=[]){
  const spans=[[0,p?.rd],...(Array.isArray(p?.portions)?p.portions:[]),extra]
    .filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&Number.isInteger(r[1])&&r[1]>r[0]&&r[0]>=0&&r[0]<total)
    .sort((a,b)=>a[0]-b[0])
  const merged=[]
  for(const [from,end] of spans){
   const last=merged.at(-1),to=Math.min(end,total)
   if(last&&last[1]>=from)last[1]=Math.max(last[1],to)
   else merged.push([from,to])
  }
  const size=merged.reduce((n,[a,b])=>n+b-a,0)
  const rd=merged[0]?.[0]===0?merged.shift()[1]:0
  return {rd,portions:merged,size}
 }
 const key=s=>norm(s).trim().replace(/\s+/g,' ')
 function marks(){
  const saved=S.prog[curLesson]?.bookmarks
  return Array.isArray(saved)?[...new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<parsed.total))].sort((a,b)=>a-b):[]
 }
 function marked(i){return marks().includes(parsed.offsets[i])}
 function toggle(i){
  if(parsed.offsets[i+1]<=parsed.offsets[i])return
  const n=parsed.offsets[i],list=marks(),has=list.includes(n)
  setProg(curLesson,{bookmarks:has?list.filter(x=>x!==n):[...list,n]})
  sync();listResults()
  toast(has?'Закладка удалена':'Предложение в закладках')
 }
 function goTo(n,focus=true){
  if(view!=='read'||!parsed||!Number.isFinite(n))return
  n=Math.min(Math.max(0,Math.trunc(n)),Math.max(0,parsed.total-1))
  stopReading();closeSheet()
  const nav=$('#readingNav');if(nav)nav.open=false
  const index=pageFor(pages,n)
  if(index!==pageIdx)showPage(index,n)
  const i=sentenceFor(parsed,n),node=$('#text .sent[data-i="'+i+'"]')
  if(LS.get('lx-onesent',false)){
   oneIdx=pageSentEls().indexOf(node);applyModes()
  }
  $('#text .jumped')?.classList.remove('jumped')
  if(focus)node?.classList.add('jumped')
  lastPos=n;setProg(curLesson,{pos:n})
  pausedAt=i;playIdx=-1;syncPlayer();sync()
  if(focus)node?.scrollIntoView?.({block:'center'})
  else scrollTo(0,0)
 }
 function currentSentence(){
  const selected=$('#text .playing')||oneSent()||$('#text .jumped')
  return selected?+selected.dataset.i:sentenceFor(parsed,firstVisibleSpan())
 }
 function sync(){
  if(!$('#readingNav')||!parsed)return
  const count=marks().length
  $('#readingLocation').textContent='Стр. '+(pageIdx+1)+' из '+pages.length
  $('#readingCount').textContent=count?'закладки · '+count:'закладки'
  $('#readingProgress').style.width=((pages[pageIdx]?.to||0)/Math.max(1,parsed.total)*100)+'%'
  $('#readingPage').value=pageIdx+1
  const selected=new Set(marks())
  for(const node of document.querySelectorAll('#text .sent'))node.classList.toggle('bookmarked',selected.has(parsed.offsets[+node.dataset.i])&&node.querySelector('.w')!==null)
 }
 function listResults(){
  if(!$('#readingNav')?.open)return
  const box=$('#readingResults'),query=key($('#readingQuery').value),answer=[]
  if(query){
   for(const [i,text] of parsed.sentences.entries()){
    if(parsed.offsets[i+1]>parsed.offsets[i]&&key(text).includes(query))answer.push(i)
   }
  }else for(const pos of marks())answer.push(sentenceFor(parsed,pos))
  $('#readingInfo').textContent=query?(answer.length?'Совпадений · '+answer.length:'Совпадений нет. Попробуй часть слова.'):(answer.length?'Сохранённые предложения':'Нажми на слово в тексте и выбери «В закладки».')
  box.replaceChildren()
  let offset=0
  const append=()=>{
   for(const i of answer.slice(offset,offset+8)){
    const button=document.createElement('button'),line=parsed.sentences[i],n=parsed.offsets[i]
    const start=Math.max(0,key(line).indexOf(query)-50)
    button.className='reader-result'
    button.innerHTML='<small>Стр. '+(pageFor(pages,n)+1)+'</small><span lang="en">'+esc((start?'…':'')+line.slice(start,start+170)+(line.length>start+170?'…':''))+'</span>'
    button.onclick=()=>goTo(n)
    box.append(button)
   }
   offset+=8
   if(offset<answer.length){
    const more=document.createElement('button');more.className='btn sm';more.textContent='Показать ещё'
    more.onclick=()=>{more.remove();append()};box.append(more)
   }
  }
  append()
 }
 function tools(){
  if(!parsed.total)return ''
  return `<section class="read-tools">
   <div class="read-nav-head">
    <details id="readingNav"><summary><span id="readingLocation"></span><span class="readNavLabel"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>Поиск и <span id="readingCount"></span></span></summary>
     <div class="find-in-book"><input type="search" id="readingQuery" aria-label="Найти в тексте" placeholder="Слово или фраза" autocapitalize="none" autocomplete="off">
     ${parsed.pages.length>1?'<form id="goPage"><label>Страница <input type="number" inputmode="numeric" id="readingPage" min="1" max="'+parsed.pages.length+'" required></label><button class="btn sm">Перейти</button></form>':'<input id="readingPage" type="hidden">'}</div>
     <div class="reader-extra"><button class="btn sm" id="markHere">Закладка здесь</button><button class="btn sm" id="readFromHere">Слушать отсюда</button></div>
     <div id="readingInfo" class="small muted" role="status"></div><div id="readingResults"></div>
    </details>
   </div><div class="read-track"><b id="readingProgress"></b></div>
  </section>`
 }
 function bind(){
  const nav=$('#readingNav')
  if(!nav)return
  const q=$('#readingQuery')
  nav.ontoggle=()=>{if(nav.open){sync();listResults()}}
  q.oninput=listResults
  q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#readingResults .reader-result')?.click()}}
  $('#markHere').onclick=()=>toggle(currentSentence())
  $('#readFromHere').onclick=()=>{nav.open=false;readFrom(currentSentence())}
  if($('#goPage'))$('#goPage').onsubmit=e=>{
   e.preventDefault();const target=Number($('#readingPage').value)-1
   if(Number.isInteger(target)&&pages[target])goTo(pages[target].from,false)
  }
  sync()
 }
 return {index,mount,pageFor,sentenceFor,ranges,toggle,marked,goTo,tools,bind,sync}
})()
