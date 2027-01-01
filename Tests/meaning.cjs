const assert=require('node:assert/strict'),load=require('./load.cjs')
const {d,w,api,$}=load()
const {MeaningCards,UNITS,S,go}=api
// Theory now earns active time. It must still leave all marks and due dates alone.
const stats=JSON.stringify([S.steps,S.items,S.log]);S.sound=false
const all=Object.entries(MeaningCards.rows)
assert.equal(all.length,30)
for(const [id,rows] of all){
 assert(UNITS.some(u=>u.id===id))
 assert.equal(rows.length,8,id)
 assert(rows.every(v=>typeof v==='string'&&v.trim()))
 assert.notEqual(rows[0],rows[1])
 for(const lang of ['ru','en']){
  S.lang=lang;go('unit',id)
  assert($('.meaning')&&!$('.meaning').classList.contains('paneOff'))
  assert.equal($('.meaning').lang,lang)
  const keys=[]
  for(let i=0;i<2;i++){
   const q=$('.meaning p').textContent,index=rows.indexOf(q)-(lang==='ru'?2:4)
   assert([0,1].includes(index),q)
   keys.push(index)
   const btn=$('[data-meaning="'+(i?index:1-index)+'"]')
   btn.click()
   assert.equal($('.meaningOptions .matches').textContent,rows[index])
   assert.equal($('.meaningNote p').textContent,rows[lang==='ru'?6:7])
   assert.equal(d.querySelectorAll('.meaningOptions button:disabled').length,2)
   $('.nextMeaning').click()
  }
  assert.notEqual(keys[0],keys[1])
  $('[data-pane="tasks"]').click()
  assert($('.meaning').classList.contains('paneOff'))
  $('[data-pane="rule"]').click()
 }
}
assert.equal(stats,JSON.stringify([S.steps,S.items,S.log]))
for(const r of Object.values(S.days)){
 assert.equal(r.n,0)
 assert.equal(r.ok,0)
 assert.equal(r.sec,0)
}
const theory=id=>UNITS.find(u=>u.id===id).th
for(const lang of ['en','ru']){
 assert(theory('forsince')[lang].includes('How long did you stay?'))
 assert(theory('ps3')[lang].includes('Who calls you?'))
 assert(theory('if1')[lang].includes('when the train will arrive'))
 assert(theory('pp2')[lang].includes('since yesterday'))
 assert(theory('pastcs')[lang].includes('I worked there for ten years.'))
 assert(theory('usedto')[lang].includes('every month'))
}
// Past Simple and Present Perfect: accept a complete grammatical repair, not mixed forms.
S.lang='ru'
api.startSession({kind:'extra',q:['pp2.38']})
const anna=api.session.state.it
assert.equal(anna.o[anna.c],'gone')
$('.opt[data-i="'+anna.o.indexOf('been')+'"]').click()
$('#checkBtn').click()
assert.equal($('.verdict').textContent,'Неверно')
assert.match($('#foot').textContent,/gone to.*не вернул.*been to.*вернул/i)
const ghost=api.ITEMS.get('pp2.43')
for(const q of ['Have you ever seen a ghost?','Did you ever see a ghost?'])
 assert.equal(api.courseCheck(ghost,q).res,'ok',q)
for(const q of [ghost.q,'Did you ever seen a ghost?','Have you ever see a ghost?','Did you ever saw a ghost?'])
 assert.equal(api.courseCheck(ghost,q).res,'bad',q)
api.startSession({kind:'extra',q:[ghost.id]})
$('#ans').value='Did you ever see a ghost?'
$('#ans').dispatchEvent(new w.Event('input',{bubbles:true}))
$('#checkBtn').click()
assert.equal($('.verdict').textContent,'Верно')
assert.match($('#foot .ruleHelp').textContent,/американской.*после did/i)
w.close()
console.log('30 bilingual meaning pairs, 120 choices, follow-up explanations and unchanged course progress OK')
