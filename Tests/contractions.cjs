const assert=require('node:assert/strict'),load=require('./load.cjs')
const {api:{ITEMS,courseCheck,check,startSession,saveNow,S},w,$}=load()
for(const [id,a] of Object.entries({'art.7':'an','art.33':'an','clinic.art.a.0':'a','clinic.art.a.1':'a','clinic.art.a.2':'an','clinic.art.a.3':'an','clinic.art.a.4':'a'})){
 const it=ITEMS.get(id)
 assert.equal(it.t,'gap')
 assert.equal(courseCheck(it,a,it.ans).res,'ok',id)
 assert.equal(courseCheck(it,a==='a'?'an':'a',it.ans).res,'bad',id)
 if(id.startsWith('clinic.'))assert.match(it.contextWhy,/\/[^/]+\//)
}
// Article practice: allow natural wording while retaining the target noun.
for(const [id,good,bad] of [
 ['art.11',["I've got a car. The car is new.",'I own a car. The car is new.'],'I have a car. A car is new.'],
 ['art.47',['Could you please close the window?','Would you close the window, please?'],'Please close window.'],
 ['some.15',['I need information.','I need some information.','I need a piece of information.'],'I need an information.'],
 ['art.7',['an'],'a']
]){
 const it=ITEMS.get(id)
 for(const x of good)assert.equal(courseCheck(it,x,it.ans).res,'ok',x)
 assert.equal(courseCheck(it,bad,it.ans).res,'bad',bad)
}
let keys=0,choices=0
for(const it of ITEMS.values()){
 if(it.t==='mc'){
  assert.equal(it.o[it.c],it.ans[0],it.id)
  assert.equal(new Set(it.o).size,it.o.length,it.id)
  choices++
 }else if(it.t!=='errs'){
  for(const answers of it.t==='text'?it.parts:[it.ans])for(const x of answers){
   const r=it.t==='build'?check(x,answers,true,it.u==='bram'):courseCheck(it,x,answers)
   assert.equal(r.res,'ok',it.id+' '+x)
   keys++
  }
 }
}
console.log({keys,choices})
const rejected=[['imp.11','Let is eat.'],['imp.7','Let has'],['poss.6','Tom has'],['poss.6','Tom is'],['poss.42','This is Tom is car.']]
assert.deepEqual(rejected.filter(([id,x])=>courseCheck(ITEMS.get(id),x).res!=='bad'),[])
for(const x of ["Let's eat.",'LET’S EAT!',"Letʼs eat",'Let us eat.',"Let's have something to eat."])
 assert.equal(courseCheck(ITEMS.get('imp.11'),x).res,'ok',x)
for(const [typed,key] of [['Tom’s',"Tom's"],["Tom's here",'Tom is here'],["She's finished",'She has finished'],['He’d left','He had left'],["Don't go",'Do not go'],['Everything is fine',"Everything's fine."]])
 assert.equal(check(typed,[key]).res,'ok',typed)
startSession({kind:'extra',q:['imp.11']})
$('#ans').value='Let is eat.'
$('#ans').dispatchEvent(new w.Event('input',{bubbles:true}))
$('#checkBtn').click()
assert.equal($('.verdict').textContent,'Нет совпадения с ключом')
assert.match($('#foot .right').textContent,/Let['’]s eat/)
assert.equal(S.items['imp.11'].w,1)
saveNow()
const restored=load(JSON.parse(w.localStorage.gr1))
assert.equal(restored.api.S.items['imp.11'].w,1)
assert.equal(restored.api.S.items['imp.11'].r||0,0)
restored.w.close()
w.close()
