// Adapt the bundled grammar trainer without maintaining a second copy of its course.
const fs=require('node:fs'),path='Resources/web/grammar.html'
let html=fs.readFileSync(path,'utf8')
if(!html.includes('parent.LXStudio.direct()')){
 const apply=(a,b)=>{if(!html.includes(a))throw Error('Missing grammar hook: '+a);html=html.replace(a,b)}
 apply('const canClaude=()=>','const canClaude=()=>parent.LXStudio.direct()||')
 apply('function askClaude(prompt){','function askClaude(prompt){if(parent.LXStudio.direct())return parent.LXStudio.chat(prompt);')
 apply("post('speak',{text,rate","post('speak',{...parent.LXStudio.settings(),text,rate")
 apply('const AI_NAME=()=>','const AI_NAME=()=>parent.LXStudio.direct()?parent.LXStudio.settings().ai:')
 apply("replace(/Claude/g,'ChatGPT')","replace(/Claude/g,AI_NAME())")
 fs.writeFileSync(path,html)
}
