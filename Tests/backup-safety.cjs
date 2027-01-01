const assert=require('node:assert/strict'),{host}=require('./host.cjs')
async function run(){
 const words={}
 for(let i=0;i<1000;i++){
  const k='word'+i
  words[k]={k,w:k,tr:'Перевод '+i,status:3,reps:i}
 }
 const lessons={a:{title:'A',text:'A small cat sleeps.'},b:{title:'B',text:'We read every morning.'}}
 const prog={a:{pos:1},b:{pos:3}},days={'2026-05-01':{rsec:61,study:{minutes:90,weights:[2,3,2,2,0,0,3],ms:{read:61420}}}}
 const data={v:3,words,lessons,prog,days,kn:{}},gr1={items:{'imp.11':{r:3,w:1}},steps:{imp:1},days:{}}
 gr1.free={'message.order':{t:'Please check order 42.'}}
 days['2026-05-01'].checks={hear:[2,6]}
 const practice={'lx-theme':'dark','lx-dir':'ru','lx-autospeak':false,
  'lx-listen-first-shirt':{result:'wrong',replay:false},
  'lx-listen-first-bus':{result:'right',replay:true},
  'lx-listen-first-party':{result:'skip',replay:false}}
 const a=host({data,storage:{gr1,...practice,'private-test':'not portable'}}),b=host({data:{v:3,words:{},lessons:{},kn:{},prog:{},days:{}}})
 let blob
 a.w.URL.createObjectURL=o=>{blob=o;return 'blob:backup'}
 a.w.HTMLAnchorElement.prototype.click=()=>{}
 a.run('exportJson()')
 const raw=await blob.text()
 async function load(text){
  const file={arrayBuffer:async()=>new TextEncoder().encode(text).buffer}
  await b.$('#backupIn').onchange({target:{files:[file]}})
  await b.$('#backupConfirm')?.onclick()
  await b.api.persistNow()
 }
 const copy=JSON.parse(raw)
 assert.deepEqual(copy.practice,practice)
 assert(!raw.includes('not portable'))
 await load(JSON.stringify({...copy,practice:{'lx-listen-first-shirt':{result:'invalid'}}}))
 assert.equal(b.api.S.words.size,0)
 await load(raw)
 for(const [key,value] of Object.entries(practice))assert.deepEqual(JSON.parse(b.w.localStorage[key]),value)
 assert.deepEqual(JSON.parse(b.w.localStorage.gr1).free,gr1.free)
 const newer={result:'right',replay:false}
 b.api.LS.set('lx-listen-first-shirt',newer)
 await load(JSON.stringify({...copy,practice:{...practice,'private-test':'ignore'}}))
 await load(JSON.stringify({...copy,practice:undefined}))
 assert.equal(b.w.localStorage.getItem('private-test'),null)
 assert.deepEqual(JSON.parse(b.w.localStorage['lx-listen-first-shirt']),newer)
 const stored=()=>b.w.localStorage.lx2
 const saved=stored()
 assert.deepEqual(JSON.parse(saved).words,words)
 assert.deepEqual(JSON.parse(saved).prog,prog)
 assert.deepEqual(JSON.parse(saved).days['2026-05-01'],days['2026-05-01'])
 assert.deepEqual(JSON.parse(b.w.localStorage.gr1).items,gr1.items)
 for(const invalid of [raw.slice(0,-20),'{"app":"other"}']){
  await load(invalid);assert.equal(stored(),saved)
 }
 // A tab frozen before the import misses storage events, then flushes on pagehide.
 const stale=host()
 stale.d.dispatchEvent(new stale.w.Event('freeze'))
 stale.w.localStorage.lx2=saved
 stale.d.dispatchEvent(new stale.w.Event('resume'))
 stale.w.dispatchEvent(new stale.w.Event('pagehide'))
 assert.equal(Object.keys(JSON.parse(stale.w.localStorage.lx2).words).length,1000)
 assert.equal(stale.w.localStorage.lx2,saved)
 assert(stale.$('#safeExport'))
 for(const h of [a,b,stale])h.close()
 console.log('Backup round trip, invalid files and stale tab OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
