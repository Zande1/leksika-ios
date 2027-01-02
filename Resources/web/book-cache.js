// One bounded record per validated packet. The packet digest covers book,
// revision, chapter, part, context text and absolute word coordinates.
const BookCache=(()=>{
 function connect(){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('leksika-book-cache',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('packets')
   request.onerror=()=>reject(request.error)
   request.onsuccess=()=>resolve(request.result)
  })
 }
 async function access(bookId,raw,write){
  const current=bookList().get(bookId)
  if(!current)throw Error('Книга не найдена')
  const codec=await BookReview.open(current)
  return (await batch([await codec.validate(raw)],write))[0]
 }
 function combine({packet,entries,total},saved){
      let added=0,conflicts=0
      if(entries)for(const [id,row] of entries){
       const old=saved.get(id)
       if(!old){saved.set(id,row);added++}
       else if(old.word!==row.word||JSON.stringify(old.translations)!==JSON.stringify(row.translations))conflicts++
      }
      return {packet,entries:saved,added,conflicts,covered:saved.size,total}
 }
 async function batch(rows,write){
  if(rows.length&&BookReview.nativeFiles()){
   const revision=rows[0].revision
   if(!revision||rows.some(r=>r.revision!==revision))throw Error('Разные версии книги')
   const packets=Object.fromEntries(rows.map(r=>[r.packet,Object.fromEntries(write&&r.entries||[])]))
   const text=JSON.stringify(packets)
   let previous
   try{
    previous=JSON.parse(await NB.call('bookFiles',{revision,text,write},60000))
   }catch(e){
    throw Error(e?.code==='timeout'?'Кэш книги не ответил вовремя.':'Не удалось открыть или записать кэш книги.')
   }
   return rows.map(r=>combine(r,new Map(Object.entries(previous[r.packet]).map(([i,v])=>[Number(i),v]))))
  }
  const db=await connect()
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction('packets',write?'readwrite':'readonly')
    const store=tx.objectStore('packets'),result=[]
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(tx.error||Error('Не удалось сохранить кэш книги'))
    for(const {packet,entries,total} of rows){
     const request=store.get(packet)
     request.onsuccess=()=>{
      const saved=request.result??new Map()
      const summary=combine({packet,entries,total},saved)
      if(write&&summary.added)store.put(saved,packet)
      result.push(summary)
     }
    }
   })
  }finally{db.close()}
 }
 return {
  async review(id,raw,write=false){
   const book=bookList().get(id),codec=await BookReview.open(book)
   const rows=await codec.validateBundle(raw)
   const result=await batch(rows,write)
   if(write){
    // A merge returns the expected snapshot. Verify via a separate, read-only
    // request without combining the proposed answers into the disk result.
    const disk=await batch(rows.map(({packet,revision})=>({packet,revision})),false)
    const byPacket=new Map(disk.map(r=>[r.packet,r.entries]))
    for(const r of result){
     const actual=byPacket.get(r.packet)
     for(const [id,value] of r.entries){
      const found=actual?.get(id)
      if(found?.word!==value.word||JSON.stringify(found.translations)!==JSON.stringify(value.translations))
       throw Error('Переводы не совпали при чтении из хранилища.')
     }
    }
   }
   const sum=k=>result.reduce((n,r)=>n+r[k],0)
   const added=sum('added'),samples=[]
   for(const r of rows){
    for(const value of r.entries.values()){
     samples.push(value.word+' — '+value.translations.join(', '))
     if(samples.length===3)break
    }
    if(samples.length===3)break
   }
   return {added,samples,conflicts:sum('conflicts'),covered:sum('covered'),total:sum('total')}
  },
  async coverage(book){
   const codec=await BookReview.open(book),rows=[]
   const chapters=new Map(book.lessons.map(([id])=>[id,{covered:0,total:0}]))
   for await(const {chapter,revision,packet,contexts} of codec.packets()){
    const stats=chapters.get(chapter)
    stats.total+=contexts.reduce((n,c)=>n+c.words.length,0)
    rows.push({revision,packet,stats})
   }
   if(rows.length){
    const sizes=new Map((await batch(rows,false)).map(r=>[r.packet,r.covered]))
    for(const row of rows)row.stats.covered+=sizes.get(row.packet)
   }
   return chapters
  },
  async chapter(book,id){
   const codec=await BookReview.open(book),rows=[],words=new Map()
   for await(const p of codec.packets([id]))rows.push({packet:p.packet,revision:p.revision})
   for(const r of await batch(rows,false))for(const [i,v] of r.entries)words.set(i,v)
   return words
  },
  merge:(bookId,raw)=>access(bookId,raw,true),
  read:({app,v,book,revision,chapter,part,packet})=>
   access(book,JSON.stringify({app,v,book,revision,chapter,part,packet,answers:[]}),false)
 }
})()
