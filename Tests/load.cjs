const {JSDOM}=require('jsdom')
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'..','Resources/web',name),'utf8')
module.exports=function load(data,generate=false){
 const dom=new JSDOM(read('grammar.html'),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test/grammar.html'})
 const w=dom.window,d=w.document
 if(data)w.localStorage.setItem('gr1',JSON.stringify(data))
 w.scrollTo=()=>{}
 const script=[...d.scripts].map(x=>x.src?(generate&&x.getAttribute('src')==='word-index.js'?'const VOCAB=new Set()':read(x.getAttribute('src'))):x.textContent).join('\n')
 w.eval(script+';window.bank={check,Placement,Prepositions,MeaningCards,Coach,SpeechReview,Writing,ITEMS,UNITS,S,canon,VOCAB,courseCheck,go,dayKey,addDays,startSession,trackable,skillKey,clinicRanks,clinicQueue,dueIds,saveNow,render,get session(){return session}}')
 return {w,d,api:w.bank,$:s=>d.querySelector(s)}
}
