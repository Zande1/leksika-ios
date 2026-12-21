const fs=require('fs'),{JSDOM}=require('jsdom'),{performance:P}=require('perf_hooks')
// No device, network, GPU or layout timing is measured here. Compare only
// builds run in the same Node environment. Arguments are static web folders.
const dirs=process.argv.length>2?process.argv.slice(2):['Resources/web']
const median=arr=>arr.slice().sort((a,b)=>a-b)[Math.floor(arr.length/2)]
const bench=(f,n)=>{const times=[];for(let j=0;j<n+2;j++){const t=P.now();f();if(j>=2)times.push(P.now()-t)}return median(times)}
function run(dir){
 const read=n=>fs.readFileSync(dir+'/'+n,'utf8')
 const t=P.now(),w=new JSDOM(read('grammar.html'),{runScripts:'outside-only',url:'https://app.test/grammar.html',pretendToBeVisual:true,storageQuota:15e6}).window
 w.scrollTo=()=>{}
 const src=[...w.document.scripts].map(x=>x.src?read(x.getAttribute('src')):x.textContent).join('\n')
 w.eval(src+';window.api={S,ITEMS,UNITS,clinicRanks,go,saveNow,dayKey,dueIds,startSession,render,skillKey,trackable}')
 const loaded=P.now(),a=w.api,{S}=a
 S.sound=false;S.clinic={}
 let j=0
 for(const it of a.ITEMS.values()){
   if(it.test)continue
   S.items[it.id]={r:1,w:1,b:1,d:'2026-02-'+String(1+((++j*17)%27)).padStart(2,'0')}
   const k=a.skillKey(it)
   if(a.trackable(it)&&!S.clinic[k])S.clinic[k]=[{day:'2026-01-01',result:'miss',id:it.id}]
 }
 const due=bench(a.dueIds,8),ranks=bench(a.clinicRanks,6)
 const save=bench(a.saveNow,8)
 const menu=bench(()=>a.go('course'),5)
 a.startSession({kind:'review',q:['be1.0','be1.1','be1.2']})
 const question=bench(a.render,12)
 const result={initMs:loaded-t,dueMs:due,rankMs:ranks,saveMs:save,courseMs:menu,questionMs:question,items:j,history:Object.keys(S.clinic).length}
 w.close();return result
}
console.log('Median times (ms) per build, Node',process.version)
const results=Object.fromEntries(dirs.map(d=>[d,[]]))
for(let i=0;i<5;i++)for(const d of i%2?dirs.slice().reverse():dirs){const r=run(d);results[d].push(r);console.log(d,Object.values(r).map(n=>n.toFixed(1)).join(' '))}
for (const [d,rows] of Object.entries(results))console.log(d,JSON.stringify(Object.fromEntries(Object.keys(rows[0]).map(k=>[k,+median(rows.map(r=>r[k])).toFixed(2)]))))
