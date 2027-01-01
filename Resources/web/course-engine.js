// Keep saved item IDs, step membership and level prerequisites stable.
for(const [id,[q,...a]] of Object.entries(courseEdits)){
 const it=ITEMS.get(id)
 if(!it)throw Error('Unknown exercise '+id)
 it.q=q
 if(!a.length)continue
 if(it.t==='mc'){it.o=a;it.c=0;it.ans=[a[0]]}
 else it.ans=a
}
const fingerprint=it=>[it.q||it.ans[0],it.ans[0]].join('|').trim().toLowerCase()
const answerKey=it=>it.ans[0].trim().toLowerCase()
function scheduleQuestions(ids,previous=[]){
 const pool=shuffle(ids).map(id=>ITEMS.get(id)),result=[]
 let last=null
 while(pool.length){
  let best=0,max=-Infinity
  const counts=new Map()
  for(const x of pool)counts.set(answerKey(x),(counts.get(answerKey(x))||0)+1)
  for(const [j,x] of pool.entries()){
   const a=answerKey(x)
   let score=counts.get(a)*5
   if(last){
    if(answerKey(last)===a)score-=1000
    if(last.q&&last.q===x.q)score-=45
    if(last.t===x.t)score-=4
    if(x.u===last.u&&x.rule===last.rule)score-=2
   }
   if(previous[result.length]===x.id)score-=3
   if(score>max){max=score;best=j}
  }
  last=pool.splice(best,1)[0];result.push(last.id)
 }
 return result
}
function freshQueue(ids,o){
 if(o.resume)return ids
 // Mix topics across the whole debt. Bound the quadratic answer-ordering pass.
 if(o.kind==='review'&&ids.length>15){
  const topics=new Map(),order=[]
  for(const id of ids){
   const u=ITEMS.get(id).u
   if(!topics.has(u))topics.set(u,[])
   topics.get(u).push(id)
  }
  const lists=[...topics.values()].map(a=>a.reverse())
  while(lists.length){
   for(let i=lists.length-1;i>=0;i--){
    order.push(lists[i].pop())
    if(!lists[i].length)lists.splice(i,1)
   }
  }
  const queue=[]
  for(let i=0;i<order.length;i+=15)queue.push(...scheduleQuestions(order.slice(i,i+15)))
  return queue
 }
 const history=S.rotation||(S.rotation={})
 const key=o.kind==='step'?o.unit+':'+o.step:o.key||o.kind
 const q=scheduleQuestions(ids,history[key]||[])
 // Keep the rotation, but don't lead a targeted negative drill with today's known answer.
 if(o.kind==='clinic'&&q.length&&negativeFocus(q[0])&&S.items[q[0]]){
  const fresh=q.findIndex(id=>!S.items[id]&&negativeFocus(id)===negativeFocus(q[0]))
  if(fresh>0)q.unshift(...q.splice(fresh,1))
 }
 history[key]=q.slice()
 return q
}
// Authored replacements for the first lesson retain the exact person and verb.
const beVariations=[
 ['I ___ ready for my first shift.','I ___ on the train to work.','I ___ new here.'],
 ['She ___ our new manager.','She ___ in the meeting room.','She ___ at the station.'],
 ['We ___ on the same team.','We ___ ready to leave.','We ___ in the workshop.'],
 ['My friend ___ a designer.','The new machine ___ very quiet.','The last train ___ late.'],
 ['The keys ___ in my pocket.','The tools ___ on the shelf.','The windows ___ open.'],
 ['It ___ sunny outside.','It ___ time to go.','It ___ warm in here.'],
 ['You ___ right about the price.','You ___ early today.','You ___ very kind.']
]
function variantFor(base,s){
 if(s.backToDraft||s.kind==='test'||base.negativeGap||base.questionPair||negativeFocus(base.id))return base
 const retries=s.tried.has(base.id),review=s.kind==='review'||s.kind==='extra'
 const times=(S.items[base.id]?.r||0)+(S.items[base.id]?.w||0)
 let item=base
 if(review||retries){
  const used=new Set(s.shownIds||[]),recent=S.recentGrammar||[]
  const siblings=SIBS.get(base.u+'|'+base.rule+'|'+base.t)||[]
  // Clinic retries are ungraded. A beginner may have no previously seen alternatives.
  const freshChoice=retries&&s.kind==='clinic'&&base.t==='mc'
  const choices=shuffle(siblings.filter(x=>x.id!==base.id&&!negativeFocus(x.id)&&!used.has(x.id)&&!s.q.includes(x.id)&&!x.test&&(S.items[x.id]||freshChoice)))
  const value=x=>(recent.includes(x.id)?-10:0)+(answerKey(x)!==s.lastKey?4:0)+(answerKey(x)!==answerKey(base)?1:0)
  choices.sort((a,b)=>value(b)-value(a))
  if(choices.length&&(!recent.includes(base.id)||value(choices[0])>=value(base))&&(retries||recent.includes(base.id)||answerKey(base)===s.lastKey))item=choices[0]
 }
 const variants=item.u==='be1'&&beVariations[Number(item.id.split('.')[1])]
 if(variants&&(times||retries||review)){
  const seq=S.contexts||(S.contexts={}),idx=seq[item.id]||0
  item={...item,q:variants[idx%variants.length]};seq[item.id]=idx+1
 }
 return item
}
function rememberQuestion(s,it){
 s.shownIds=[...(s.shownIds||[]),it.id];s.lastKey=answerKey(it)
 S.recentGrammar=[...(S.recentGrammar||[]).filter(id=>id!==it.id),it.id].slice(-50)
}
function recallMode(it,base,s){
 if(s.kind==='test'||it.t!=='mc'||!it.q.includes('___'))return it.t
 const rec=S.items[base.id]
 if(!rec?.r||!rec.b)return it.t
 // Only unambiguous drills with a visible target tense become free recall.
 return ['be1','was','ps3','pc1','past2'].includes(it.u)&&/^(am|is|are|was|were|do|does|did)$/i.test(it.ans[0])?'gap':it.t
}
// Only these reviewed, contraction-only answer keys have an unambiguous reading.
// Retain the contraction on screen. Expand the key, not the learner's text.
const contractedIs=new Set(["stillyet.22", "should.48", "asas.22", "asas.44", "sup.19", "tooenough.18", "spoken.44", "even.48", "itthere.48", "adjto.19", "adjto.43", "timeprep.48", "phronoff.14", "rather.45", "rather.49", "rather.55", "asif.44", "convel.45", "tensnu.14", "tensnu.45", "tensnu.54", "hypo.19", "hypo.22", "hypo.44", "hypo.54", "refer.45", "advtime.48", "discm.19", "discm.22", "discm.45", "discm.48", "cleft2.44", "cleft2.48", "spclar.47", "spopin.47", "tq.b-useful-structures.8"])
const contractedWould=new Set(["ellip.19", "ellip.52", "hypo.20", "hypo.45", "hypo.53", "sentpat.19", "spopin.47", "sppart2.14"])
function courseCheck(it,typed,answers=it.ans){
 if(contractedIs.has(it.id))answers=answers.map(a=>a.replace(/\b(he|she|it|that|there|what|where|who|how|here|when|why)['’]s\b/gi,'$1 is'))
 if(contractedWould.has(it.id))answers=answers.map(a=>a.replace(/\b(i|you|he|she|it|we|they|that|there|who|what)['’]d\b/gi,'$1 would'))
 if(it.u==='sentb'&&['rw','fix','tr'].includes(it.t)){
  // Preserve clause boundaries while leaving the ordinary contraction and
  // British/American spelling rules in place. Final stops remain optional.
  const mark=t=>t.trim().replace(/[.!?]+$/,'').replace(/[,.;:!?]/g,ch=>' '+({',':'§comma',';':'§stop','.':'§stop'}[ch]||'§other')+' ')
  return check(mark(typed),answers.map(mark),true,false)
 }

 if(/\b(?:will|can)n't\b/i.test(String(typed).replace(/[’‘]/g,"'")))return {res:'bad'}
 if(it.u==='punct'&&['fix','gap','tr','dict','text'].includes(it.t)){
  const clean=x=>x.trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/\s*([,;:])/g,'$1').replace(/[.!?]+$/,'')
  return {res:answers.some(a=>clean(a)===clean(typed))?'ok':'bad'}
 }
 // A supplied contraction can match an explicit key; an ambiguous key
 // must not let a typed "has" replace "is" in e.g. "It's my first time".
 const explicit=answers.filter(a=>!/\b(?:he|she|it|that|there|what|where|who|how|here|when|why)['’]s\b/i.test(a))
 if(explicit.length&&explicit.length!==answers.length&&!/['’]s\b/i.test(typed)){
  const full=explicit.map(canonBase)
  if(full.some(x=>/\b(?:is|has)\b/.test(x)))answers=explicit
 }
 return check(typed,answers,it.strict,it.u==='bram')
}
function testDraw(ids,n){
 const recent=S.lastExam||[]
 const rank=id=>(recent.includes(id)?2+(120-recent.indexOf(id))/120:0)+Number(!!S.items[id])
 return shuffle(ids).sort((a,b)=>rank(a)-rank(b)).slice(0,n)
}
function recordTest(q){
 S.lastExam=[...new Set(q.concat(S.lastExam||[]))].slice(0,120)
 return q
}
function showChoiceLabels(){
 for(const b of document.querySelectorAll('.opts .opt')){
  const good=b.classList.contains('right'),bad=b.classList.contains('wrong')
  if(!good&&!bad)continue
  const mark=document.createElement('small')
  mark.className='choiceMark'
  mark.textContent=bad?'✕ Твой ответ':'✓ Верно'
  b.append(mark)
 }
}
