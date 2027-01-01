const {host,tick}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 const h=host()
 await tick()
 const key=id=>'lx-listen-first-'+id
 const first=(result,after)=>({result,replay:false,...(after?{after}:{})})
 const local=first('wrong')
 const read=id=>JSON.parse(h.w.localStorage.getItem(key(id)))
 const note=()=>h.run('TextPractice.listeningNote()')
 async function load(practice){
  const bytes=new TextEncoder().encode(JSON.stringify({app:'leksika',v:2,practice}))
  await h.$('#backupIn').onchange({target:{files:[{arrayBuffer:async()=>bytes.buffer}]}})
  await h.$('#backupConfirm')?.onclick()
 }
 for(const conflict of [undefined,{result:'right',replay:true},first('right'),first('skip'),first('text'),local]){
  for(const id of ['bus','rain'])h.w.localStorage.removeItem(key(id))
  h.api.LS.set(key('time'),local)
  const practice={[key('time')]:conflict,[key('bus')]:first('right',['time']),[key('rain')]:first('right',['time'])}
  await load(practice)
  const before=note()
  assert.match(before,/2 из 3/)
  assert.equal(before.includes('Деталь'),conflict!==local)
  assert.deepEqual(read('time'),local)
  assert.deepEqual(read('bus'),first('right',conflict===local?['time']:undefined))
  await load(practice)
  assert.equal(note(),before)
 }
 // Same overlapping choices, opposite import directions. Corrections are not first choices.
 const a={[key('time')]:local,[key('bus')]:first('wrong',['time']),
  [key('bike')]:first('right',['time','bus']),[key('key')]:first('text')}
 const b={[key('time')]:first('right'),[key('bus')]:local,
  [key('locker')]:first('right',['bus']),[key('rain')]:first('right',['bus']),
  [key('juice')]:{result:'right',replay:true}}
 for(const [own,other] of [[a,b],[b,a]]){
  const expected={...other,...own}
  for(const k of Object.keys(expected))h.w.localStorage.removeItem(k)
  await load(own)
  for(let i=0;i<2;i++){
   await load(other)
   for(const [k,v] of Object.entries(expected))assert.deepEqual(JSON.parse(h.w.localStorage.getItem(k)),v)
   assert.match(note(),own===a?/3 из 5 · Деталь/:/4 из 5/)
   assert.equal(note().includes('Деталь'),own===a)
  }
 }
 h.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
