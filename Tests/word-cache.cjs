const {host,tick}=require('./host.cjs')
const assert=require('node:assert/strict')
async function run(){
 const key='lx-word-ai-v1',ctx='We work together.'
 const settings={'lx-autospeak':false,'lx-pexp-demo0-0':'old','lx-theme':'dark'}
 const h=host({storage:settings})
 let calls=0
 const ask=async answer=>{
  h.w.mock=async()=>{calls++;return {text:answer}}
  h.run('sample=window.mock;updateSheet()')
  h.click('[data-act=explain]');await tick()
 }
 h.api.openSheet('work','work',ctx,null,false)
 await ask('first');await ask('updated');await ask('  ')
 assert.equal(calls,3)
 const storage={...settings,[key]:h.api.LS.get(key)}
 h.close()
 const g=host({storage})
 g.w.mock=async()=>{calls++;throw Error('Unexpected request')}
 g.run('sample=window.mock;updateSheet()')
 for(const line of ['I work alone.',ctx]){
  g.api.openSheet('work','work',line,null,false)
  assert.equal(g.api.sheet.explain,line===ctx?'updated':null)
  g.api.closeSheet()
 }
 assert.equal(calls,3)
 g.api.openSheet('work','work',ctx,null,false)
 g.run("for(let i=0;i<110;i++){sheet.explain='A'.repeat(1500);cacheWordAI(sheet,String(i))}")
 assert(g.w.localStorage.getItem(key).length<=65536)
 const rows=g.api.LS.get(key)
 assert(rows.length<100&&rows[0].key.includes('109'))
 g.api.closeSheet()
 g.w.confirm=()=>true
 g.run('preferences()');g.click('#clearWordAI')
 assert.equal(g.w.localStorage.getItem(key),null)
 for(const [k,v] of Object.entries(settings))assert.equal(g.api.LS.get(k),v)
 g.close()
 console.log('Word cache: reopen, context, empty refresh, size and isolated clear OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
