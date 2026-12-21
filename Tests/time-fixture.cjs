// Deterministic foreground, wall clock and monotonic clock for real page scripts.
const assert=require('node:assert/strict')
module.exports=function timeFixture(start=new Date(2026,1,14,12).getTime()){
 let wall=start,now=0,id=0,focused=true,hidden=false
 const tasks=new Map()
 let host
 function install(w){
  if(!host)host=w
  const DateBase=w.Date
  w.Date=class extends DateBase{
   constructor(...args){super(...(args.length?args:[wall]))}
   static now(){return wall}
  }
  Object.defineProperty(w.performance,'now',{value:()=>now})
  w.document.hasFocus=()=>focused
  Object.defineProperty(w.document,'hidden',{get:()=>hidden})
  Object.defineProperty(w.document,'visibilityState',{get:()=>hidden?'hidden':'visible'})
  w.setTimeout=(fn,delay,...args)=>{
   tasks.set(++id,{at:now+Math.max(1,Math.floor(+delay||0)),fn:()=>fn(...args)})
   return id
  }
  w.clearTimeout=i=>tasks.delete(i)
 }
 function advance(ms,skip=false){
  const to=now+ms
  let loops=0
  while(!skip){
   const next=[...tasks.entries()].filter(([,v])=>v.at<=to).sort((a,b)=>a[1].at-b[1].at)[0]
   if(!next)break
   assert(++loops<20000,'Too many scheduled callbacks')
   const [key,v]=next
   tasks.delete(key)
   const step=Math.max(0,v.at-now)
   now+=step;wall+=step
   v.fn()
  }
  wall+=to-now;now=to
 }
 const event=(name,target=host)=>{
  const e=new host.Event(name,{bubbles:false})
  if(name==='touchstart')Object.defineProperty(e,'touches',{value:[{clientX:60,clientY:120}]})
  target.dispatchEvent(e)
 }
 function focus(v,send=true){focused=v;if(send)event(v?'focus':'blur')}
 function hide(v){hidden=v;event('visibilitychange',host.document)}
 return {install,advance,focus,hide,event,resetWall:v=>{wall=v},get now(){return wall}}
}
