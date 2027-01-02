const BookTools=(()=>{
 let active
 const writing=new Map()
 async function afterWrites(id){
  const pending=writing.get(id)
  if(pending)await Promise.allSettled([...pending])
 }
 function prepare(id){
  active=null
  const course=S.lessons.get(id)?.courseId
  if(!course)return
  const book=bookList().get(course)
  const state=active={id,words:null}
  state.ready=afterWrites(course).then(()=>BookCache.chapter(book,id)).then(words=>state.words=words).catch(()=>{state.failed=true})
 }
 function lookup(index,key,show){
  const state=active
  if(!state||state.id!==curLesson)return show()
  function finish(){
   if(active!==state)return
   if(state.failed)return show(null,"Кэш книги недоступен")
   const row=state.words.get(index)
   if(row?.word===key)return show(row.translations)
   show(null,row?"Кэш книги недоступен":"Нет перевода в кэше книги")
  }
  if(state.words)finish()
  else state.ready.then(finish)
 }
 function mount(book){
  const el=document.createElement('details')
  el.className='panel'
  el.innerHTML='<summary>Переводы книги · офлайн</summary><p>Скачай JSON и передай его ИИ вручную. Если ответ не помещается, попроси обработать часть порций и вернуть остальные отдельным файлом. Попроси выполнить инструкцию внутри и вернуть файл JSON. Файл содержит текст выбранных глав.</p>'+
    '<p id="bcCoverage" role="status"></p>'+
    '<button class="btn sm" id="bcAll">Снять выбор</button><div style="max-height:28vh;overflow:auto" id="bcList"></div>'+
    '<div class="row"><button class="btn" id="bcExport">Скачать главы</button><button class="btn" id="bcImport">Открыть ответ</button></div>'+
    '<input type="file" accept=".json,application/json" id="bcFile" hidden><div role="status" id="bcInfo"></div><div class="row" id="bcActions" hidden><button class="btn" id="bcCancel">Отмена</button><button class="btn primary" id="bcApply">В кэш книги</button></div>'
  $('#bkBack').after(el)
  const info=$('#bcInfo'),actions=$('#bcActions'),file=$('#bcFile')
  const boxes=book.lessons.map(([id,l],i)=>{
   const label=document.createElement('label'),input=document.createElement('input')
   label.style.cssText='display:block;padding:9px 0;overflow-wrap:anywhere'
   input.type='checkbox';input.checked=true
   label.append(input,' '+(i+1)+'. '+l.title)
   $('#bcList').append(label)
   return input
  })
  const status=$('#bcCoverage')
  let check=0
  async function refresh(){
   const ticket=++check
   status.textContent='Проверяю кэш книги…'
   for(const box of boxes)box.parentNode.querySelector('small')?.remove()
   try{
    await afterWrites(book.id)
    const counts=await BookCache.coverage(book)
    if(ticket!==check||!el.isConnected)return
    let hits=0,total=0
    book.lessons.forEach(([id],i)=>{
     const c=counts.get(id)
     hits+=c.covered
     total+=c.total
     const note=document.createElement('small')
     note.textContent=' · '+c.covered+' из '+c.total
     boxes[i].parentNode.append(note)
    })
    status.textContent='В кэше всей книги: '+hits+' из '+total+' словоупотреблений'
   }catch{if(ticket===check)status.textContent='Кэш книги недоступен'}
  }
  el.ontoggle=()=>{if(el.open)refresh()}
  const all=$('#bcAll')
  el.onchange=()=>all.textContent=boxes.every(b=>b.checked)?'Снять выбор':'Выбрать все'
  all.onclick=()=>{const on=!boxes.every(b=>b.checked);boxes.forEach(b=>b.checked=on);el.onchange()}
  let raw=null
  function reset(){raw=null;actions.hidden=true;info.textContent=''}
  async function run(fn){
   const controls=el.querySelectorAll('button')
   controls.forEach(b=>b.disabled=true)
   info.textContent='Проверяю…'
   try{await fn()}catch(e){
    reset()
    info.textContent=e.name==='Error'?e.message:'Не удалось обработать файл. Проверь JSON и доступность хранилища.'
   }finally{controls.forEach(b=>b.disabled=false)}
  }
  $('#bcExport').onclick=()=>{reset();run(async()=>{
   const ids=book.lessons.filter((_,i)=>boxes[i].checked).map(([id])=>id)
   const codec=await BookReview.open(bookList().get(book.id))
   const data=await codec.bundle(ids)
   info.textContent='Глав: '+ids.length+' · порций в одном файле: '+data.parts.length
   await saveFile('leksika-book-'+data.revision.slice(0,10)+'.json',JSON.stringify(data))
  })}
  $('#bcImport').onclick=()=>{reset();file.value='';file.click()}
  $('#bcCancel').onclick=reset
  async function review(write){
   const task=BookCache.review(book.id,raw,write)
   let r
   if(write){
    const pending=writing.get(book.id)||new Set()
    writing.set(book.id,pending)
    pending.add(task)
    info.textContent='Сохраняю и проверяю запись…'
    try{r=await task}
    catch(e){
     const message='Запись не подтверждена. '+(e.name==='Error'?e.message:'')+' Повторно открой тот же файл — дубликатов не будет.'
     if(!el.isConnected)toast(message)
     throw Error(message)
    }finally{
     pending.delete(task)
     if(!pending.size)writing.delete(book.id)
     if(el.isConnected)refresh()
    }
   }else r=await task
   info.textContent=(write?'Сохранено: ':'Будет добавлено: ')+r.added+
    '. Покрытие присланных порций после объединения: '+r.covered+' из '+r.total+
    '. Конфликты: '+r.conflicts+'. Сохранённые варианты остаются. Словарь не меняется.'
   if(!write&&r.samples.length){
    const example=document.createElement('p')
    example.textContent='Из файла: '+r.samples.join(' · ')
    info.append(example)
   }
   if(write)info.textContent+=" Запись проверена."
   actions.hidden=write||!r.added
   if(actions.hidden)raw=null
  }
  file.onchange=()=>run(async()=>{
   const f=file.files[0]
   if(!f)return reset()
   if(f.size>16777216)throw Error('Ответ больше 16 МБ. Раздели его по порциям.')
   raw=decodeText(await f.arrayBuffer())
   await review(false)
  })
  $('#bcApply').onclick=()=>run(()=>review(true))
  if(!BookReview.nativeFiles()&&(!window.crypto?.subtle||!window.indexedDB)){
   el.querySelectorAll('button').forEach(b=>b.disabled=true)
   info.textContent='На этом устройстве хранилище или проверка версии недоступны.'
  }
 }
 function fill(s){
  const main=$('#sheetMain'),panel=document.createElement('div')
  main.before(panel);main.hidden=true
  panel.innerHTML='<b>Из кэша книги</b><p>'+esc(s.ctx)+'</p>'
  const base=S.words.get(s.k)?.senseOf||s.k
  for(const tr of s.bookTranslations){
   const btn=document.createElement('button')
   btn.className='btn'
   btn.style.cssText='display:block;margin:8px 0;white-space:normal;overflow-wrap:anywhere'
   function sync(){
    btn.disabled=senses(base).some(w=>ReaderWords.normalize(w.tr)===ReaderWords.normalize(tr))
    btn.textContent=tr+(btn.disabled?' · в словаре':' · сохранить')
   }
   sync()
   btn.onclick=()=>{
    sync()
    if(btn.disabled)return
    const extra=senses(base).length>0
    const k=extra?newSenseKey(base):base
    saveWord(initialWord({k,display:s.display,ctx:s.ctx},{tr,...(extra?{senseOf:base}:{solo:true})}))
    bump('created')
    sync()
   }
   panel.append(btn)
  }
  const more=document.createElement('button')
  more.className='btn ghost sm';more.textContent='Обычная карточка'
  more.onclick=()=>{panel.hidden=true;main.hidden=false;setupSenses(s);updateSheet()}
  panel.append(more)
 }
 return {mount,prepare,lookup,fill}
})()
