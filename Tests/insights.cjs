const assert=require('node:assert/strict')
const fixture=require('./time-fixture.cjs'),{host,tick}=require('./host.cjs')
async function run(){
 const t=fixture(new Date(2026,3,7,3,59,57).getTime())
 const data={lessons:{demo0:{title:'School',text:'My brother reads an interesting story by the fire.'}},words:{},prog:{},kn:{},days:{}}
 const h=host({data,before:t.install,storage:{'lx-autospeak':false,'lx-dir':'en'}})
 const {api,w,$,click}=h,study=w.LXStudy,I=h.run('StudyInsights')
 const date=api.today(),prev=h.run('dayStart(Date.now(),-1)')
 const day=i=>h.run('today(new Date(dayStart(Date.now(),-'+i+')))')
 const add=(name,more={})=>api.saveWord({k:name,w:name,status:3,tr:'пример',last:prev,due:t.now-5000,...more})
 try{
  assert.equal(date,'2026-04-06')
  assert.deepEqual(Array.from(I.aggregate(90).repeat),[0,0])
  for(const [key,ok] of [['old',true],['wrong',false],['new',true],['ahead',true],['helped',true]]){
   add(key,key==='new'?{last:undefined}:key==='helped'?{ctx:'I helped a friend.'}:{})
   api.jump('cards');await tick()
   api.startSession([key],key==='ahead')
   if(key==='helped')click('#ctxShow')
   click('#reveal');click('[data-r="'+Number(ok)+'"]')
   if(!ok){click("#next");assert($("#endS"));click("#endS");continue}
   click('#quit')
  }
  assert.deepEqual(Array.from(I.aggregate(7).repeat),[1,2])
  assert.deepEqual(Array.from(I.aggregate(7).read),[2,3])
  const existing=api.S.words.get('old')
  I.review(existing,true,true,'choice','read')
  I.review({...existing,last:prev,due:t.now+4*86400000},true,true,'choice','read')
  I.review({...existing,last:prev,due:t.now},true,true,'choice','read')
  assert.deepEqual(Array.from(I.aggregate(7).repeat),[2,3])
  const d=api.S.days
  for(const [i,n] of [[6,2],[7,4],[29,8],[30,16],[89,32],[90,64]]){
   d[day(i)]={checks:{self:[1,n],choice:['5',4]}}
  }
  d['2027-01-01']={checks:{self:[100,100]}}
  assert.deepEqual(Array.from(I.aggregate(7).repeat),[3,5])
  assert.deepEqual(Array.from(I.aggregate(30).repeat),[5,17])
  assert.deepEqual(Array.from(I.aggregate(90).repeat),[7,65])
  api.jump('progress');await tick()
  assert.equal($('[data-window="7"] strong').textContent,'60%')
  assert.equal($('[data-window="30"] small').textContent,'5 из 17')
  assert.equal($('[data-window="90"] small').textContent,'7 из 65')
  assert.equal(study.merge(date,{checks:{self:[4,6],choice:[1,1]}},true),true)
  assert.equal(study.merge(date,{checks:{self:[4,6],choice:[1,1]}},true),false)
  assert.deepEqual(Array.from(I.aggregate(7).repeat),[6,9])
  api.persistNow()
  assert.deepEqual(JSON.parse(w.localStorage.getItem('lx2')).days[date].checks.self,[4,6])
  t.advance(4000)
  assert.equal(api.today(),'2026-04-07')
  assert.deepEqual(Array.from(I.aggregate(7).repeat),[5,7])
  assert(!I.pace(90))
  for(let i=1;i<=5;i++)d[day(i)]={rsec:[0,1200,2400,600,3000,2400][i],checks:{write:[0,3]}}
  assert.equal(I.pace(90).recommended,40)
  assert(!I.pace(40))
  const profile={hasLesson:true,usable:4,due:3,hasWords:6,mistakes:true}
  assert.equal(I.focus(profile).key,'write')
  delete d[api.today()]
  api.jump('practice');await tick()
  const plan=Array.from(study.summary().plan)
  assert.equal(plan.reduce((a,b)=>a+b),90)
  assert(plan[3]>plan[1]);assert.equal($('#lx-focus').dataset.key,'write')
  assert.equal(study.summary().actual,0)
  click('#lx-usePace')
  assert.equal($('#lx-goalMinutes').value,'40');assert.equal(study.summary().minutes,90)
  click('#lx-planEdit button')
  assert.equal(study.summary().minutes,40)
  assert.equal(study.summary().actual,0)
  click('#lx-focus');assert.equal(study.activity,'exercises');click('#lx-back')
  w.__NATIVE_GRAMMAR={items:{},days:{},preps:{stats:{'to.1':{wrong:'from'},'where.1':{wrong:'at'}}}}
  delete d[day(1)].checks
  for(let i=2;i<=5;i++)delete d[day(i)].checks
  api.renderView()
  assert.equal($('#lx-focus').dataset.key,'preps')
  assert.equal(study.summary().minutes,40)
  assert.deepEqual(h.errors,[])
 }finally{h.close()}
}
run().then(()=>console.log('First due reviews, 7/30/90 days, 04:00, help and retry exclusion, safe merges, skill focus and voluntary duration changes OK')).catch(e=>{console.error(e);process.exit(1)})

{
 const p=host(),plan=p.run('StudyInsights'),date=p.run('today(new Date(dayStart(Date.now(),-8)))')
 const focus=(checks,due=0)=>{
  p.api.S.days[date]={checks}
  return plan.focus({usable:24,hasWords:true,due})?.key
 }
 assert.equal(focus({choice:[10,10],recall:[2,2],production:[2,2]}),'recall')
 assert.notEqual(focus({choice:[2,2],recall:[10,10],production:[10,10]}),'recall')
 const old={choice:[10,10],recall:[12,12],self:[2,2]}
 assert.equal(focus(old),'recall')
 assert.equal(focus(old,1),'cards')
 for(let i=0;i<3;i++)plan.observe('recall',true)
 assert.notEqual(focus(old),'recall')
 assert.equal(old.recall.join(),'12,12')
 p.close()
}
