const assert=require('node:assert/strict')
const {host}=require('./host.cjs')
const h=host({data:{words:{work:{k:'work',tr:'работа',ctx:'I work at home.',status:2}},lessons:{one:{title:'Home',text:'I work at home. They work here.'}},days:{},prog:{},kn:{}}})
const {w,d}=h,$=id=>d.querySelector('#lx-'+id)
w.st=h.api.Studio;w.data=h.api.S
async function test(){
 const tick=()=>new Promise(r=>setTimeout(r,25))
 await tick()
 assert.ok(w.data.words.get('work'))
 w.st.home();assert($('plan6'));assert(!$('plan4'));$('config').click();$('fsrs').value='on';$('save').click()
 const old=w.data.words.get('work')
 const review=(x,ok)=>w.st.review(x,{w:{...x}},ok,true,'read').w
 const first=review(old,true)
 assert(first.memory.stability>0&&first.due>Date.now())
 const next=review(JSON.parse(JSON.stringify(first)),false)
 assert.equal(next.memory.reps,2)
 assert.equal(next.skills.read[0],1)
 w.st.home();$('write').click();assert(d.querySelector('#lx-studio h2').textContent.includes('___'))
 $('answer').value='work';$('reveal').click();$('good').click()
 assert.equal(w.data.words.get('work').skills.write[0],1)
 $('plan2').click();$('next').click();assert(d.querySelector('#lx-studio').textContent.includes('I work'))
 $('next').click();$('yes').click();assert.equal(w.data.words.get('work').skills.hear[0],1)
 w.st.home()
 for(let i=0;i<6;i++){
  $('plan3').click()
  assert(d.querySelector('#lx-studio header').textContent.includes('Этап '+(i+1)))
  if(i===3)assert(!$('task'))
  if(i===0)assert.equal($('answer').placeholder,'Перевод на русском')
  $('reveal').click();$('good').click()
 }
 w.data.words.set('day',{k:'day',tr:'день',status:1})
 $('trial').click();$('trialStart').click()
 const sample=[...w.data.words.values()]
 assert.notEqual(sample[0].trial.group,sample[1].trial.group)
 $('trialStart').click();$('guess').value='I work every day.';$('commit').click()
 assert(sample.some(x=>w.data.words.get(x.k).trial.start))
 $('resume').click()
 for(const x of w.data.words.values())x.trial.start=Date.now()-31*864e5
 w.st.home();$('trial').click()
 $('trialStart').click();$('guess').value='work';$('commit').click()
 assert([...w.data.words.values()].some(x=>x.trial.tested))
 w.st.close();w.close();console.log('Study flow and FSRS OK')
}
test().catch(e=>{console.error(e);process.exit(1)})
