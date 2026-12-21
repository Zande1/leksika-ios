const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {JSDOM}=require('jsdom')
const tick=(ms=25)=>new Promise(resolve=>setTimeout(resolve,ms))
function host({data,dist='Resources/web',storage={},before}={}){
 const read=n=>fs.readFileSync(path.join(dist,n),'utf8')
 const dom=new JSDOM(read('index.html'),{url:'https://example.test/',pretendToBeVisual:true,runScripts:'outside-only',storageQuota:18e6})
 const w=dom.window,d=w.document,$=s=>d.querySelector(s),errors=[]
 w.scrollTo=()=>{}
 w.matchMedia=()=>({matches:true})
 w.HTMLElement.prototype.scrollIntoView=function(){}
 w.TextDecoder=TextDecoder
 if(data)w.localStorage.setItem('lx2',JSON.stringify(data))
 for(const [k,v] of Object.entries(storage))w.localStorage.setItem(k,JSON.stringify(v))
 w.addEventListener('error',e=>errors.push(String(e.error)))
 before?.(w)
 const ctx=dom.getInternalVMContext()
 const run=(src,name='test')=>new vm.Script(src,{filename:name}).runInContext(ctx)
 for(const sc of d.scripts){
  const src=sc.getAttribute('src')
  run(src?read(src):sc.textContent,src||'index.html')
 }
 const api=run('({S,LS,today,openLesson,renderReader,showPage,paintWords,firstVisibleSpan,savePos,readWords,lessonInfo,buildChoice,Studio,restoreSession,grade,openSheet,closeSheet,startSession,persistNow,renderCards,renderView,dayRec,readFrom,stopReading,saveWord,setKn,jump,get pages(){return pages},get page(){return pageIdx},get session(){return session},get view(){return view},get sheet(){return sheet},get parsed(){return parsed}})')
 const click=sel=>{const el=$(sel);if(!el||el.disabled)throw Error('Unavailable '+sel);el.click()}
 const enter=(sel,value)=>{const el=$(sel);el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}))}
 return {w,d,$,run,tick,api,errors,click,enter,close:()=>w.close()}
}
module.exports={host,tick}
