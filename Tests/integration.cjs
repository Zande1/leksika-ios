// Exercise the actual script order in separate global scopes, as in the two HTML files.
const {JSDOM}=require('jsdom'),vm=require('node:vm'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'../Resources/web',name),'utf8')
function open(file,before){
 const dom=new JSDOM(read(file),{url:'https://example.test/'+file,runScripts:'outside-only',pretendToBeVisual:true})
 const w=dom.window,errors=[]
 w.scrollTo=()=>{}
 w.addEventListener('error',e=>errors.push(String(e.error)))
 before?.(w)
 const ctx=dom.getInternalVMContext()
 for(const s of w.document.scripts){
  const filename=s.getAttribute('src')
  const code=filename?read(filename):s.textContent
  new vm.Script(code,{filename:filename||file}).runInContext(ctx)
 }
 return {w,$:s=>w.document.querySelector(s),errors}
}
const tick=()=>new Promise(r=>setTimeout(r,35))
async function test(){
 const host=open('index.html')
 await tick()
 assert(host.$('#resume'))
 assert(host.$('.eyebrow').textContent.includes('2.0.3'))
 assert(host.$('#resume').textContent.includes('Первый день'))
 host.$('#gramTab').click()
 await tick()
 const layer=host.$('#gramLayer'),frame=host.$('#gramLayer iframe')
 assert(layer&&!layer.hidden)
 assert.equal(frame.getAttribute('src'),'grammar.html')
 const course=open('grammar.html',w=>{
  Object.defineProperty(w,'parent',{value:host.w})
  Object.defineProperty(w,'frameElement',{value:frame})
 })
 const {$,w}=course
 assert(w.document.documentElement.classList.contains('emb'))
 assert($('#oralBtn')&&$('#ieltsBtn'))
 $('#oralBtn').click();assert($('#courseBar').hidden)
 assert(!$('#backBtn').hidden)
 $('#oralText').value='He doesn’t works.'
 $('#oralText').dispatchEvent(new w.Event('input'))
 $('#oralCheck').click()
 $('#oralResult input').click();$('#oralSave').click()
 assert.equal(host.w.__NATIVE_GRAMMAR.spokenLog[0].codes[0],'double')
 $('#backBtn').click()
 $('#ieltsBtn').click()
 $('#goWrite').click()
 $('#wText').value='I strongly agree.'
 $('#wText').dispatchEvent(new w.Event('input'))
 w.leaveCourse()
 assert.equal(host.w.__NATIVE_GRAMMAR.wcur.text,'I strongly agree.')
 for(const view of ['today','library','words','practice','grammar']){
  host.$('nav [data-go="'+view+'"]').click()
  await tick()
  assert.equal(host.w.location.hash,'#'+view)
  assert.equal(layer.hidden,view!=='grammar')
 }
 assert.equal(host.$('#gramLayer iframe'),frame)
 // Firefox/Safari-style fallback when a native download bridge is absent.
 let blob,name
 host.w.URL.createObjectURL=value=>{blob=value;return 'blob:test'}
 host.w.HTMLAnchorElement.prototype.click=function(){name=this.download}
 host.$('nav [data-go="today"]').click();await tick()
 host.$('#prefs').click();await tick()
 host.$('#backupPrefs').click()
 assert.match(name,/^leksika-backup-.*\.json$/)
 const saved=JSON.parse(await blob.text())
 assert.equal(saved.grammar.wcur.text,'I strongly agree.')
 assert.equal(saved.grammar.spokenLog[0].codes[0],'double')
 assert(saved.lessons.demo0.text&&Object.keys(saved.words).length)
 host.$('#homeButton').click();await tick()
 host.$('[data-route="progress"]').click();await tick()
 assert(host.$('#impJson'));host.$('#expCsv').click()
 assert.match(name,/\.csv$/)
 assert((await blob.text()).includes('word,translation,transcription,context,level'))
 const other=open('index.html',w=>{w.TextDecoder=TextDecoder})
 await tick()
 async function restore(data){
  const file={arrayBuffer:async()=>new TextEncoder().encode(JSON.stringify(data)).buffer}
  await other.$('#backupIn').onchange({target:{files:[file]}})
  await other.$('#backupConfirm')?.onclick()
 }
 await restore(saved)
 const restored=()=>JSON.parse(other.w.localStorage.getItem('gr1'))
 assert.equal(restored().wcur.text,'I strongly agree.')
 assert.equal(restored().spokenLog[0].codes[0],'double')
 const replacement=JSON.parse(JSON.stringify(saved))
 replacement.grammar.wcur.text='Replacement text.'
 await restore(replacement)
 assert.equal(restored().wcur.text,'I strongly agree.')
 other.$('#toast button').click()
 assert.equal(restored().wcur.text,'Replacement text.')
 assert.deepEqual(other.errors,[]);other.w.close()
 assert.deepEqual(course.errors,[]);assert.deepEqual(host.errors,[])
 course.w.close();host.w.close()
 console.log('Site script order, grammar host synchronization, course navigation, demo data, backup download, import and conflict handling OK')
}
test().catch(e=>{console.error(e);process.exit(1)})
