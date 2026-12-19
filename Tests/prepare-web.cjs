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
