const {host}=require('./host.cjs'),{performance}=require('node:perf_hooks'),assert=require('node:assert/strict')
const median=x=>x.slice().sort((a,b)=>a-b)[Math.floor(x.length/2)]
function bench(task){
 const times=[]
 for(let j=0;j<11;j++){const t=performance.now();task(j);if(j>1)times.push(performance.now()-t)}
 return median(times)
}
const dirs=process.argv.length>2?process.argv.slice(2):['Resources/web']
function run(dist){
 const sentences='The team was already at the station when the first train left. We often walked home together. '.repeat(95)
 const lessons=Object.fromEntries(Array.from({length:140},(_,i)=>['c'+i,{title:'Chapter '+i,courseId:'book',course:'Railways',order:i,text:sentences+i}]))
 const words=Object.fromEntries(Array.from({length:2400},(_,i)=>['card'+i,{k:'card'+i,w:'card'+i,status:2,tr:'слово '+i,ctx:'This context sentence is used for a review.',reps:i%3,due:1}]))
 const h=host({data:{lessons,words,kn:{},days:{},prog:{}},dist})
 const {api}=h
 const book=api.S.lessons.get('c139')
 const progress=bench(j=>{api.S.prog.c139={pos:1500+j};api.persistNow()})
 const reviews=bench(j=>{api.saveWord({...api.S.words.get('card1700'),reps:1000+j});api.persistNow()})
 const stored=JSON.parse(h.w.localStorage.getItem('lx2'))
 assert.equal(stored.words.card1700.reps,1010);assert.equal(stored.prog.c139.pos,1510);assert.equal(stored.lessons.c139.text,book.text)
 h.close()
 return {position:progress,review:reviews}
}
const results=Object.fromEntries(dirs.map(d=>[d,[]]))
for(let i=0;i<5;i++)for(const d of i%2?dirs.slice().reverse():dirs)results[d].push(run(d))
for(const [d,rows] of Object.entries(results))console.log(d,JSON.stringify(Object.fromEntries(Object.keys(rows[0]).map(k=>[k,+median(rows.map(r=>r[k])).toFixed(3)]))))
