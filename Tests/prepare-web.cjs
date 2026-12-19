// Adapt the bundled grammar trainer without maintaining a second copy of its course.
const fs=require('node:fs'),path='Resources/web/grammar.html'
let html=fs.readFileSync(path,'utf8')
if(!html.includes('parent.LXStudio')){
 const apply=(a,b)=>{if(!html.includes(a))throw Error('Missing grammar hook: '+a);html=html.replace(a,b)}
 apply('const canClaude=()=>','const canClaude=()=>parent.LXStudio.direct()||')
 apply('function askClaude(prompt){','function askClaude(prompt){if(parent.LXStudio.direct())return parent.LXStudio.chat(prompt);')
 apply("post('speak',{text,rate","post('speak',{...parent.LXStudio.settings(),text,rate")
 apply('const AI_NAME=()=>','const AI_NAME=()=>parent.LXStudio.direct()?parent.LXStudio.settings().ai:')
 apply("replace(/Claude/g,'ChatGPT')","replace(/Claude/g,AI_NAME())")
 fs.writeFileSync(path,html)
}
if(!html.includes('course-ui.js')){
 html=html.replace('</head>','<link rel="stylesheet" href="unified.css"></head>')
 .replace('</header>','</header><div class="subnav" id="courseBar"></div>')
 .replace('function render(){','function render(){courseChrome();')
 .replace('else if(EMB){back.hidden=false;', 'else if(EMB){back.hidden=true;')
 .replace('[view.name]();','[view.name]();courseChrome();if(view.name==="course")arrangeCourse();if(view.name==="unit")arrangeUnit();')
 .replace('S.lv=b.dataset.lv;save();','S.lv=b.dataset.lv;filterMode="all";courseQuery="";save();')
 .replace(/\nrender\(\);\s*<\/script>\s*<\/body>/,'\n</script><script src="course-ui.js"></script><script>render()</script></body>')
 if(!html.includes('src="course-ui.js"')||!html.includes('id="courseBar"'))throw Error('Missing course layout')
 fs.writeFileSync(path,html)
}
if(!html.includes('addRuleHelp(it,s)')){
 html=html.replace("  const cb=$('#checkBtn');cb.onclick=submit;","  addRuleHelp(it,s);const cb=$('#checkBtn');cb.onclick=submit;")
 if(!html.includes('addRuleHelp(it,s)'))throw Error('Missing rule help')
 fs.writeFileSync(path,html)
}
html=html.replaceAll('parent.LXStudio.direct()', 'parent.LXStudio?.direct()').replaceAll('parent.LXStudio.settings()', 'parent.LXStudio?.settings()')
fs.writeFileSync(path,html)

// Apply once, including when re-running the build on an existing checkout.
if(!html.includes('course-engine.js')){
 const change=(from,to)=>{
   if(!html.includes(from))throw Error('Grammar hook missing: '+from.slice(0,60))
   html=html.replace(from,()=>to)
 }
 change('<script src="course-ui.js">','<script src="course-data.js"></script><script src="course-engine.js"></script><script src="course-ui.js">')
 change('session=Object.assign({i:0,q,total:q.length','q=freshQueue(q,o);session=Object.assign({i:0,q,total:q.length')
 change('tried:[...s.tried],again:s.again','tried:[...s.tried],again:s.again,shownIds:s.shownIds,lastKey:s.lastKey')
 change('again:r.again||{}','again:r.again||{},shownIds:r.shownIds||[],lastKey:r.lastKey')
 const from=html.indexOf('  const base=ITEMS.get(s.q[s.i])'),to=html.indexOf('  s.state={it,base',from)
 if(from<0||to<0)throw Error('Missing renderSession')
 html=html.slice(0,from)+'  const base=ITEMS.get(s.q[s.i]),it=variantFor(base,s),mode=recallMode(it,base,s);\n'+html.slice(to)
 change('st.done=true;st.given=given;', 'rememberQuestion(s,it);st.done=true;st.given=given;')
 change('r=check(given,it.ans,it.strict,it.u===\'bram\')','r=courseCheck(it,given)')
 change("check(v,it.parts[k]||[''],it.strict,it.u==='bram')","courseCheck(it,v,it.parts[k]||[''])")
 change("const input=\`<input class=\"inp\" id=\"ans\"", "if(it.u==='punct'&&!['mc','build','errs'].includes(mode))h+='<div class=\"small muted\">Учитываются регистр, запятые и апострофы.</div>';if(mode==='gap'&&it.t==='mc')h+='<div class=\"small muted\">Вспомни форму без вариантов · '+esc(UNIT(it.u).en)+'</div>';const input=\`<input class=\"inp\" id=\"ans\"")
 change('const rule=u.rules[it.rule],why=',"if(st.mode==='mc')showChoiceLabels();const rule=u.rules[it.rule],why=")
 change('const own=shuffle(tq).slice(0,Math.min(tq.length,ownN))','const own=testDraw(tq,Math.min(tq.length,ownN))')
 change('out=out.concat(shuffle(u.list.filter','out=out.concat(testDraw(u.list.filter')
 change('.map(it=>it.id)).slice(0,per))','.map(it=>it.id),per))')
 change('q:testPool(units,n,tq||[],ownN||0)','q:recordTest(testPool(units,n,tq||[],ownN||0))')
 change("open?'Начать':'Закрыт'","open?'Начать':'После шага '+i")
 change("if(ok){rec.r++;if(wasDue){","if(ok){rec.r++;if(wasDue&&s.state.helped){rec.d=addDays(1)}else if(wasDue){")
 change("if(wasDue&&s.kind==='review')","if(wasDue&&!s.state.helped&&s.kind==='review')")
 change("if(r.res==='typo')h+=", "if(st.helped&&r.res==='ok')h+='<div class=\"small\">С подсказкой · интервал не увеличен</div>';if(r.res==='typo')h+=")
 change("if(why&&r.res!=='ok')h+=", "if(why&&r.res==='ok')h+='<details class=\"ruleHelp\"><summary>Почему так?</summary>'+esc(why)+'</details>';if(why&&r.res!=='ok')h+=")
 fs.writeFileSync(path,html)
}
if(!html.includes('src="clinic.js"')){
 for(const [a,b] of [
  ['const NPRACT=ITEMS.size','let NPRACT=ITEMS.size'],
  ['<script src="course-ui.js">','<script src="clinic.js"></script><script src="course-ui.js">'],
  ['if(view.name==="unit")arrangeUnit();','if(view.name==="unit")arrangeUnit();showClinic();'],
  ['rememberQuestion(s,it);','noteAttempt(s,r);rememberQuestion(s,it);'],
  ['function override(){','function override(){undoClinic(session.state);'],
  ['if(d.length)startSession({kind:\'review\',q:shuffle(d)})',`const focus=clinicQueue(clinicRanks().filter(x=>!x.wait),3).filter(id=>!d.includes(id))
  if(d.length||focus.length)startSession({kind:'review',q:shuffle([...d,...focus])})`],
  ['if(wasDue&&!s.state.helped&&s.kind===\'review\')',"if(wasDue&&!s.state.helped&&s.kind==='review'&&!clinicRanks().some(x=>x.key===skillKey(it)))"]
 ]){
  if(!html.includes(a))throw Error('Missing clinic hook '+a)
  html=html.replace(a,()=>b)
 }
 fs.writeFileSync(path,html)
}
if(!html.includes('delete S.clinic;')){
 html=html.replace('S.log=[];S.tests={};delete S.curs;', 'S.log=[];S.tests={};delete S.clinic;delete S.curs;')
 fs.writeFileSync(path,html)
}
if(!html.includes('clinicTransfer(s);')){
 const hook="$('#doneBtn').onclick=()=>{const k=s.kind"
 if(!html.includes(hook))throw Error('Missing clinic summary')
 html=html.replace(hook,()=> 'clinicTransfer(s);'+hook)
 fs.writeFileSync(path,html)
}
