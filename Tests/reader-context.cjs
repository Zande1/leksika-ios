const assert=require('node:assert/strict'),{host}=require('./host.cjs')
const text='I work at a bank. We sit on the river bank. Turn on the light. My bag is light. I take a bus. I take off my coat. I took a bus. She takes a bus. We sit on the river bank.'
const open=data=>host({data,storage:{'lx-autospeak':false,'lx-dir':'en'}})
async function run(){
 const h=open({lessons:{demo0:{title:'A1',text}},words:{},days:{},prog:{},kn:{}})
 const {api,w,d,$,click}=h
 h.run("view='read';renderView()")
 async function show(k,i=0){
  d.querySelectorAll('#text .w[data-k="'+k+'"]')[i].click()
  await h.tick()
 }
 function edit(tr,escape=false){
  $('#trInput').focus();h.enter('#trInput',tr)
  if(escape)w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}))
  else{$('#trInput').dispatchEvent(new w.Event('change'));click('[data-act=close]')}
 }
 const get=k=>api.S.words.get(k)
 for(const [k,tr,next] of [['bank','банк','берег'],['light','свет','лёгкий']]){
  await show(k);edit(tr)
  await show(k,1)
  assert.equal($('#trInput').value,tr)
  assert.match($('#shDyn').textContent,/другого предложения/)
  click('[data-act=close]')
  assert.equal(get(k).tr,tr)
  await show(k,1);edit(next,k==='light')
 }
 await show('take');edit('ехать на транспорте')
 await show('take',1);click('[data-act=suggestion]');await h.tick()
 assert(get('take off').phrase)
 assert.match($('#shDyn').textContent,/из словаря/)
 edit('снимать')
 await show('take',1);click('[data-act=suggestion], [data-act=phrase]');await h.tick()
 assert.equal($('#trInput').value,'снимать')
 click('[data-act=relook]');await h.tick()
 assert.match($('[data-act=relook]').textContent,/Заменить на/)
 assert.equal(get('take off').tr,'снимать')
 click('[data-act=close]')
 for(const k of ['took','takes']){await show(k);click('[data-act=close]')}
 await show('bank',2);click('[data-act=close]')
 assert.equal(get('take').tr,'ехать на транспорте')
 assert.equal(api.S.words.size,6)
 await api.persistNow()
 const other=open(JSON.parse(w.localStorage.lx2))
 for(const [key,tr,ctx] of [['bank','берег','We sit on the river bank.'],['light','лёгкий','My bag is light.'],['take off','снимать','I take off my coat.']]){
  const rec=other.api.S.words.get(key)
  assert.equal(rec.tr,tr);assert.equal(rec.ctx,ctx)
  other.run("view='cards';renderView()")
  other.api.startSession([key],false)
  other.click('#ctxShow')
  assert.equal(other.$('#view .ctx').textContent,ctx)
  if(other.$('#reveal'))other.click('#reveal')
  assert(other.$('#view').textContent.includes(tr))
  other.click('#quit')
 }
 other.api.openSheet('take off','take off',other.api.S.words.get('take off').ctx,null,true)
 other.click('[data-act=relook]');await other.tick()
 other.click('[data-act=relook]')
 assert.equal(other.api.S.words.get('take off').tr,'снимать, взлетать')
 other.close()
 // A new context must not silently inherit mastery, even on Escape.
 const prompts=[]
 w.confirm=msg=>{prompts.push(msg);return false}
 for(const [k,tr] of [['bank','банк'],['light','свет']]){
  const learned={...get(k),status:5,reps:8,interval:60,due:Date.now()+60*864e5,skills:{recall:[8,8]}}
  api.saveWord(learned)
  await show(k);edit(tr,k==='light')
  assert.deepEqual(get(k),learned)
  assert(!h.run('dueKeys()').includes(k))
 }
 assert.equal(prompts.length,2)
 assert(prompts.every(msg=>msg.includes('срок повторения')))
 w.confirm=()=>true
 const prev=get('bank')
 api.openSheet('bank','bank','They sat on the bank of the river.')
 edit('берег реки')
 assert.deepEqual({...get('bank')},{...prev,tr:'берег реки',ctx:'They sat on the bank of the river.'})
 h.close()
 console.log('Reader: manual meaning, context, forms, phrase, dictionary confirmation and restored cards OK')
}
async function separateSenses(){
 const words={}
 for(const [k,tr,ctx] of [['bank','банк','I work at a bank.'],['light','свет','Turn on the light.']])
  words[k]={k,w:k,tr,ctx,status:5,reps:8,due:Date.now()+60*864e5,interval:60,skills:{recall:[8,8]}}
 const h=open({words,days:{},lessons:{demo0:{title:'A',text}},prog:{},kn:{}})
 const {api,run,click,enter,d}=h
 run("view='read';renderView()")
 const plan=[...run('StudyPlan.summary().plan')]
 assert.equal(plan[0],0)
 const ids=[]
 for(const [k,tr,ctx] of [['bank','берег','We sit on the river bank.'],['light','лёгкий','My bag is light.']]){
  const select=()=>d.querySelectorAll('#text .w[data-k="'+k+'"]')[1].click()
  select();await h.tick()
  click('#senseAdd');enter('#senseTr',tr);click('#senseCancel')
  assert.equal(api.S.words.size,2+ids.length)
  click('#senseAdd');enter('#senseTr',tr);click('#senseSave')
  const id=api.sheet.k,rec=api.S.words.get(id)
  assert.equal(rec.senseOf,k);assert.equal(rec.ctx,ctx);assert.equal(rec.tr,tr)
  assert.equal(rec.status,1);assert.equal(rec.reps,0);assert(!rec.skills)
  ids.push(id);click('[data-act=close]')
  select();await h.tick();assert.equal(api.sheet.k,id)
  click('#senseAdd');enter('#senseExample','Another example.');enter('#senseTr',tr);click('#senseSave')
  assert(h.$('#senseError').textContent);click('#senseCancel');click('[data-act=close]')
 }
 await api.persistNow()
 const z=open(JSON.parse(h.w.localStorage.lx2));h.close()
 assert.deepEqual([...z.run('dueKeys()')].sort(),ids.slice().sort())
 z.run("view='words';wFilter='all';renderView()")
 assert.equal(z.d.querySelectorAll('.wrow').length,2)
 z.api.jump('practice');await z.tick()
 assert.deepEqual([...z.run('StudyPlan.summary().plan')],plan)
 assert.match(z.$('#lx-plan0').textContent,/Вне плана/)
 z.click('#lx-plan0');await z.tick()
 z.click('#startDue')
 for(let i=0;i<2;i++){
  const c=z.api.session.cur,w=z.api.S.words.get(c.k)
  assert(z.$('#view').textContent.includes(w.ctx))
  z.click('[data-o="'+c.opts.findIndex(o=>o.ok===(w.senseOf==='bank'))+'"]')
  z.click('#next')
 }
 const [bank,light]=ids.map(k=>z.api.S.words.get(k))
 assert.equal(bank.reps,1);assert.equal(light.lapses,1)
 assert.equal(light.due-light.last,600000)
 for(const k of Object.keys(words))assert.deepEqual(JSON.parse(JSON.stringify(z.api.S.words.get(k))),words[k])
 // Remove the original of one pair and the additional sense of the other.
 z.run("session=null;view='words';wFilter='all';renderView()")
 for(const k of ['bank',light.k]){
  const w=z.api.S.words.get(k),before=JSON.stringify([...z.api.S.words])
  z.enter('#wq',w.tr)
  z.click('.wrow')
  assert.equal(z.api.sheet.k,k)
  let prompt=''
  z.w.confirm=message=>{prompt=message;return false}
  z.click('[data-act=del]')
  assert(prompt.includes(w.tr))
  assert.equal(JSON.stringify([...z.api.S.words]),before)
  z.w.confirm=()=>true
  z.click('[data-act=del]')
  assert(!z.api.S.words.has(k))
 }
 await z.api.persistNow()
 const restored=open(JSON.parse(z.w.localStorage.lx2))
 assert.equal(restored.api.S.words.size,2)
 for(const w of [bank,words.light])assert.equal(JSON.stringify(restored.api.S.words.get(w.k)),JSON.stringify(w))
 assert.equal(restored.run('dueKeys().length'),0)
 restored.close()
 z.close()
}
run().then(separateSenses).catch(e=>{console.error(e);process.exit(1)})
