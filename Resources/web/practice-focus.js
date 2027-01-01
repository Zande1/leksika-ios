// Shared between the host and course. The course additionally verifies item IDs.
function linkFocus(id){
  if(/^clinic\.link\.(c\.[01]|d\.[02])$/.test(id))return 'Причина и результат'
  if(/^clinic\.link\.(a\.0|d\.1)$/.test(id))return 'Контраст'
  return ''
}
// Route only observed auxiliary mix-ups. Other errors in the same task stay with the ordinary rule.
const negativeTargets={
 negProcess:['clinic.pcps.a.3','clinic.pcps.a.4','pcps.12','pcps.37'],
 negState:['clinic.pcps.c.8','clinic.pcps.c.9','clinic.pcps.c.10','pcps.43','ps2.5','ps2.30','ps2.35']
}
function negativeFocus(id){
 return Object.keys(negativeTargets).find(code=>negativeTargets[code].includes(id))
}
// The dedicated clinic gap pairs already have their own filter below.
function specificNegative(x){
  return x.result==='miss'&&x.cause&&x.cause===negativeFocus(x.id)&&!x.id.startsWith('clinic.pcps.a.')
}
// link.d contains both so and but. Keep their evidence separate without rewriting stored histories.
function practiceSignals(history,today){
  const groups=new Map()
  const specific=new Set(history.filter(specificNegative).map(x=>x.id))
  for(const row of history){
    const key=specific.has(row.id)?negativeFocus(row.id):linkFocus(row.id)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(row)
  }
  return [...groups.values()].map(h=>practiceSignal(h,today)).filter(Boolean)
}
function practiceSignal(h,today){
  let last=h.findLastIndex(x=>['miss','help','prior'].includes(x.result))
  if(last<0)return null
  // The host has saved IDs but no course bank. Compare like attempts within a rule.
  const subtype=id=>/^clinic\.pcps\.(a\.[5-8]|b\.[4-6]|c\.[4-7])$/.test(id)?'questionPair':
    /^clinic\.pcps\.(a\.[34]|[bc]\.[23])$/.test(id)?'negativeGap':null
  const focus=subtype(h[last].id)
  if(focus){
    const target=h[last]
    h=h.filter(x=>subtype(x.id)===focus)
    last=h.indexOf(target)
  }
  const tail=h.slice(last+1),recent=h.slice(-8),miss=recent.filter(x=>x.result==='miss')
  const ids=new Set(miss.map(x=>x.id)),separate=new Set(tail.map(x=>x.id)).size>=2
  const delayed=tail.some(x=>x.day>h[last].day&&x.result==='produce')
  if(separate&&delayed)return null
  // A narrow group can contain just one item. Require a due recall for each unresolved item.
  if(delayed&&(linkFocus(h[last].id)||h.some(specificNegative))){
    const pending=new Map()
    for(const x of h){
      if(['miss','help','prior'].includes(x.result))pending.set(x.id,x.day)
      else if(x.result==='produce'&&x.due===true&&x.day>pending.get(x.id))pending.delete(x.id)
    }
    if(!pending.size)return null
  }
  const weak=ids.size>=2&&miss.length/recent.filter(x=>x.result!=='help').length>=.25
  const label=h[last].result==='prior'?'Из прежних ошибок':separate?'Проверить без вариантов':weak?'Повторяющиеся ошибки':h[last].result==='help'?'После подсказки':'Проверить ещё раз'
  const wait=separate&&h.at(-1).day===today
  const cause=h[last].cause||(h[last].result==='help'?h.findLast(x=>x.id===h[last].id&&x.result==='miss')?.cause:undefined)
  const topic=cause==='negProcess'?'Отрицание действия сейчас':cause==='negState'?'Отрицание с глаголом состояния':linkFocus(h[last].id)
  return {id:h[last].id,label:topic?topic+' · '+label:label,wait,weak,h,cause,miss:miss.length,n:recent.filter(x=>!['prior','help'].includes(x.result)).length,
    score:(wait?-20:0)+(weak?5:0)+miss.length*2-tail.length+(h.at(-1).day<today?2:0)}
}
