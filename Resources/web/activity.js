// One foreground clock. Count measured intervals (not the number of callbacks).
// A restored tab or an automatically opened page stays paused until real input.
const StudyActivity=(()=>{
 const IDLE=60000,MAX_GAP=4500,WRITE_EVERY=15000
 const time=ms=>{
  const s=Math.floor(Math.max(0,ms||0)/1000),m=Math.floor(s/60)
  const pad=n=>String(n).padStart(2,'0')
  return (m>=60?Math.floor(m/60)+':':'')+pad(m%60)+':'+pad(s%60)
 }
 function create({day,credit,write,paint=()=>{},visible=()=>true,roll=()=>{},probe=()=>{},
  now=()=>Math.floor(performance.now()),wall=()=>Date.now(),
  later=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id)}){
  let key='',state='idle',last=-Infinity,tickAt=now(),realAt=wall(),date=day(realAt)
  let dirty=0,timer=null,blocked=false
  const foreground=()=>!blocked&&visible()&&!document.hidden&&document.visibilityState!=='prerender'&&
   (typeof document.hasFocus!=='function'||document.hasFocus())
  function save(){
   if(!dirty)return
   dirty=0
   write(key)
  }
  function update(force=false){
   paint(key,state,date,force)
   if(timer!==null){cancel(timer);timer=null}
   if(state==='running'){
    const left=last+IDLE-now()
    timer=later(beat,Math.max(1,Math.min(1000,left)))
   }
  }
  function add(d,ms){
   if(ms<=0)return
   credit(d,key,ms)
   dirty+=ms
  }
  function pause(reason='idle'){
   last=-Infinity
   if(state!=='manual')state=reason
   save()
  }
  function sample(leaving=false){
   const t=now(),real=wall(),next=day(real),delta=t-tickAt,gap=real-realAt
   if(state==='running'){
    // A throttled tab or suspended device cannot earn time on the next tick.
    if(delta<0||delta>MAX_GAP||gap>MAX_GAP||gap<0||(!leaving&&!foreground())){
     pause()
    }else{
     const amount=Math.max(0,Math.min(t,last+IDLE)-tickAt)
     if(date===next)add(date,amount)
     else{
      // Local study day starts at 04:00, even on a daylight-saving transition.
      const boundary=new Date(real);boundary.setHours(4,0,0,0)
      const before=Math.min(amount,Math.max(0,boundary.getTime()-realAt))
      add(date,before);save();add(next,amount-before)
     }
     if(t>=last+IDLE)pause()
     else if(dirty>=WRITE_EVERY)save()
    }
   }
   tickAt=t;realAt=real
   if(date!==next){date=next;roll(date)}
  }
  function beat(){
   timer=null
   sample()
   // Poll only a running, visible session. A background callback can never resume it.
   if(state==='running'&&foreground()&&now()-last>=8000)probe(key)
   update()
  }
  // Manual pauses belong to this tab and activity, never to a synced backup.
  function manualPause(value){
   const id='lx-manual-pause:'+key
   try{
    if(value===undefined)return sessionStorage.getItem(id)==='1'
    if(value)sessionStorage.setItem(id,'1')
    else sessionStorage.removeItem(id)
   }catch{return false}
  }
  function select(kind=''){
   sample()
   if(kind!==key){
    save()
    key=kind
    state=key&&manualPause()?'manual':key&&now()-last<3000&&foreground()?'running':'idle'
   }
   update(true)
  }
  function touch(event){
   if(event?.target?.closest?.('#studyClock')||event?.repeat||event?.isComposing&&event.type==='keydown')return
   if(event?.type==='keydown'&&(event.ctrlKey||event.metaKey||event.altKey||['Shift','Control','Alt','Meta','Tab','Escape'].includes(event.key)))return
   if(!foreground()||state==='manual')return
   const fresh=state!=='running'
   // Do not keep rescheduling a heartbeat during a long scroll or while typing.
   if(!fresh&&now()-last<150)return
   sample()
   last=now()
   if(key){const resume=state!=='running';state='running';if(resume||timer===null)update(true)}
  }
  function playback(){
   // Only the currently running session may be prolonged by speech callbacks.
   if(state==='running'&&foreground())touch()
  }
  function toggle(){
   const was=state
   sample()
   if(!key)return
   if(was==='running'){state='manual';manualPause(true);pause()}
   else if(foreground()){manualPause(false);last=now();state='running'}
   update(true)
  }
  function hold(){sample(true);pause();update(true)}
  function flush(){sample(true);save();update(true)}
  function inputs(target){
   const names=['pointerdown','touchstart','touchmove','wheel','click','keydown','input']
   for(const name of names)target.addEventListener(name,touch,{capture:true,passive:true})
   return ()=>{for(const name of names)target.removeEventListener(name,touch,true)}
  }
  function watch(){
   inputs(window)
   const hide=()=>{blocked=true;hold()}
   const wake=()=>{blocked=false;sample();update(true)}
   document.addEventListener('visibilitychange',()=>document.hidden?hide():wake(),true)
   document.addEventListener('freeze',hide,true)
   document.addEventListener('resume',wake,true)
   window.addEventListener('pagehide',hide,true)
   window.addEventListener('pageshow',wake,true)
   window.addEventListener('blur',hold)
   window.addEventListener('focus',wake)
  }
  return {watch,inputs,select,playback,toggle,flush,hold,touch,check:()=>{sample();update()},
   get kind(){return key},get state(){return state},get date(){return date}}
 }
 return {create,time}
})()
