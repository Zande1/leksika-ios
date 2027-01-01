const assert=require('node:assert/strict')
const {host,tick}=require('./host.cjs')
async function run(){
 const h=host({storage:{'lx-theme':'dark','lx-listen-first-bus':{result:'wrong',replay:false}}})
 await tick()
 const {$,api,click}=h
 const data={app:'leksika',v:2,words:{bank:{k:'bank',w:'bank',tr:'банк'},second:{k:'second',senseOf:'bank',w:'bank',tr:'берег'}},
  lessons:{a:{title:'Private',text:'Not for display.'}},prog:{a:{pos:5}},
  practice:{'lx-theme':'light','lx-autospeak':false,'lx-listen-first-bus':{result:'right',replay:false}},
  grammar:{items:{},steps:{},days:{},wcur:{text:'Private'},free:{x:{t:'Private'}}}}
 const open=async d=>{
  const file={arrayBuffer:async()=>new TextEncoder().encode(JSON.stringify(d)).buffer}
  await $('#backupIn').onchange({target:{files:[file]}})
  return $('#backupPreview')
 }
 const snap=()=>JSON.stringify([[...api.S.words],[...api.S.lessons],api.S.prog,api.S.days,h.w.localStorage])
 const before=snap()
 for(const bad of [{},{app:'leksika'}, {...data,v:999},{...data,words:[]},{...data,kn:{bad:null}},{...data,practice:{'lx-theme':''}},{...data,grammar:{items:[]}}]){
  assert(!await open(bad))
  assert($('#lxNotice').textContent)
  assert.equal(before,snap())
 }
 for(const part of [data.grammar,{v:3,words:data.words,kn:{}}]){
  assert.match((await open(part)).textContent,/Заменит/)
  click('#backupCancel')
  assert.equal(before,snap())
 }
 const dialog=await open(data)
 assert.match(dialog.textContent,/Слов и фраз — 1 · значений — 2/)
 assert.match(dialog.textContent,/письменных черновиков — 2/)
 assert.match(dialog.textContent,/позиций — 1/)
 assert.match(dialog.textContent,/Отсутствуют — направление карточек/)
 assert.doesNotMatch(dialog.textContent,/Private|Not for display|банк|берег/)
 assert.equal(before,snap())
 assert.equal(dialog.getAttribute('aria-labelledby'),'backupTitle')
 const stale=$('#backupConfirm')
 click('#backupCancel')
 await stale.onclick()
 assert.equal(before,snap())
 for(let i=0;i<2;i++){
  await open(data)
  await $('#backupConfirm').onclick()
  assert.equal(api.S.prog.a.pos,5)
  assert.equal(api.S.words.get('second').senseOf,'bank')
  assert.equal(api.LS.get('lx-theme'),'dark')
  assert.equal(api.LS.get('lx-autospeak'),false)
  assert.equal(api.LS.get('lx-listen-first-bus').result,'wrong')
 }
 assert.deepEqual(h.errors,[])
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
