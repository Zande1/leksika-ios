const assert=require('node:assert/strict'),load=require('./load.cjs'),{host,tick}=require('./host.cjs')
async function run(){
 const {api:a,w,$}=load()
 a.go('unit','forsince')
 $('[data-pane="write"]').click()
 const field=$('#fw'),button=$('#fwLocal'),box=$('#fwHints')
 const state=()=>JSON.stringify([a.S.items,a.S.steps,a.S.clinic,a.dueIds(true)])
 const initial=state()
 function enter(value){
  field.value=value
  field.dispatchEvent(new w.Event('input',{bubbles:true}))
  assert.equal(box.textContent,'')
 }
 enter('  ')
 assert(button.disabled)
 button.click()
 assert(!box.textContent)
 const wrong='I have worked here since two years.'
 enter(wrong)
 button.click()
 assert.match(box.querySelector('summary').textContent,/since two years/)
 box.querySelector('summary').click()
 assert(box.querySelector('details').open)
 assert.match(box.textContent,/for two years/)
 for(const end of ['for two years','since 2024','ever since 2024']){
  enter('I have worked here '+end+'.')
  button.click()
  assert(!box.querySelector('details'))
  assert.match(box.textContent,/Другие ошибки возможны/)
 }
 assert.equal(state(),initial)
 a.saveNow()
 const gr1=JSON.parse(w.localStorage.gr1)
 assert.equal(gr1.free.forsince.t,field.value)
 const src=host({storage:{gr1}}),dst=host()
 await tick()
 let blob
 src.w.URL.createObjectURL=b=>{blob=b;return 'blob:backup'}
 src.w.HTMLAnchorElement.prototype.click=()=>{}
 src.run('exportJson()')
 const bytes=new TextEncoder().encode(await blob.text())
 await dst.$('#backupIn').onchange({target:{files:[{arrayBuffer:async()=>bytes.buffer}]}})
 await dst.$('#backupConfirm').onclick()
 const restored=load(JSON.parse(dst.w.localStorage.gr1))
 restored.api.go('unit','forsince')
 restored.$('[data-pane="write"]').click()
 assert.equal(restored.$('#fw').value,field.value)
 assert.equal(restored.$('#fwHints').textContent,'')
 assert.equal(restored.api.dueIds(true).length,0)
 restored.w.close();src.close();dst.close();w.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
