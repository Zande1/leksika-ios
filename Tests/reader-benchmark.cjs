// Compare the same local data and visible operations. jsdom excludes layout, network and speech.
const {performance:P}=require('node:perf_hooks')
const {host}=require('./host.cjs')
const assert=require('node:assert/strict')
const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)]
function measure(fn,n){
 const times=[]
 for(let i=0;i<n;i++){const t=P.now();fn();times.push(P.now()-t)}
 return median(times)
}
function test(dist){
 const text=Array(120).fill('The first train arrives at seven every morning. My friend usually takes her bike to work. She has a new job in the city. We often meet for coffee after work.').join('\n\n')
 const words=Object.fromEntries(Array.from({length:3200},(_,i)=>['word'+i,{k:'word'+i,tr:'перевод '+i,status:2}]))
 const data={lessons:{demo0:{title:'Test',text}},words,kn:{},prog:{},days:{}}
 const h=host({data,dist}),{run,api,$}=h
 run("view='read'")
 const open=measure(api.renderReader,1),active=$('#text').querySelectorAll('.w').length
 const paint=measure(api.paintWords,7)
 const w=api.S.words.get('word25')
 const choice=measure(()=>api.buildChoice(w,'en'),25)
 const next=measure(()=>{api.showPage(api.page+1);api.paintWords()},5)
 assert.equal(api.page,5)
 const result={words:api.lessonInfo('demo0').total,active,open,paint,choice,next}
 assert.deepEqual(h.errors,[]);h.close()
 return result
}
const dirs=process.argv.length>2?process.argv.slice(2):['Resources/web'],results=Object.fromEntries(dirs.map(d=>[d,[]]))
for(let i=0;i<5;i++)for(const dir of i%2?dirs.slice().reverse():dirs)results[dir].push(test(dir))
for(const [dir,rows] of Object.entries(results))console.log(dir,JSON.stringify(Object.fromEntries(Object.keys(rows[0]).map(k=>[k,Number(median(rows.map(r=>r[k])).toFixed(3))]))))
