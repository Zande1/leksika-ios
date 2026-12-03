const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('Resources/web/index.html','utf8');
function part(start,end){return html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)))}
const files={data:{v:3,words:{test:{k:'test',reps:0}},kn:{},prog:{book:{pos:10}},days:{}},lessons:{book:{title:'My text',text:'Keep all my text'}},grammar:{items:{old:{box:3}}}};
const local=new Map(),listeners={};let fail=false;
const saves=[];
function page(){
 const c=vm.createContext({console,Map,Set,Object,JSON,Promise,clearTimeout,setTimeout,
  NATIVE:true,mode:'local',session:null,posTimer:null,S:{lessons:new Map(),words:new Map(),kn:new Map(),prog:{},days:{}},window:{__NATIVE_DATA:{words:{test:{k:'test',reps:-99}}}},
  LS:{get:(k,d)=>local.has(k)?JSON.parse(local.get(k)):d,set:(k,v)=>{local.set(k,JSON.stringify(v));return true}},localStorage:{removeItem:k=>local.delete(k)},
  NB:{call:async(type,text)=>{if(type==='load')return JSON.parse(JSON.stringify(files));if(fail)throw Error('disk error');const data=JSON.parse(text);if(type==='save')files.data=data;else if(type==='saveLessons')files.lessons=data;saves.push(type);return true}},
  document:{addEventListener:(k,fn)=>listeners[k]=fn,querySelector:()=>null},addEventListener(){},toast(){},savePos(){},flushSec(){},dayRec(){},tidyOnce(){},lemmaOnce(){},renderView(){},loadErr:''
 });
 vm.runInContext(part('let lsWarned=false, lessonsDirty=true;','/* ---- init ---- */')+part('async function initLocal(){','\nfunction initDb(){'),c);
 return c;
}
(async()=>{
 let c=page();await vm.runInContext('initLocal()',c);clearTimeout(vm.runInContext('persistLocal.t',c));
 assert.equal(c.S.words.get('test').reps,0,'Stale startup injection was loaded');
 vm.runInContext("S.words.set('test',{k:'test',reps:30});S.prog.book={pos:200};session={q:['test'],i:0,total:1,done:0,again:new Set(['test']),cur:{k:'test',answered:0,result:{ok:true}}}",c);
 await vm.runInContext('persistNow()',c);
 assert.equal(files.data.words.test.reps,30);assert.equal(files.data.prog.book.pos,200);assert.ok(!local.has('lx-native-pending'));
 c=page();await vm.runInContext('initLocal()',c);clearTimeout(vm.runInContext('persistLocal.t',c));
 assert.equal(c.S.words.get('test').reps,30);assert.equal(c.S.prog.book.pos,200);assert.equal(c.session.cur.result.ok,true);assert.ok(c.session.again.has('test'));
 fail=true;vm.runInContext("S.words.set('test',{k:'test',reps:31});S.prog.book.pos=201",c);
 await vm.runInContext('persistNow()',c).catch(()=>{});assert.ok(local.has('lx-native-pending'));
 fail=false;c=page();await vm.runInContext('initLocal()',c);clearTimeout(vm.runInContext('persistLocal.t',c));assert.equal(c.S.words.get('test').reps,31);await vm.runInContext('persistNow()',c);assert.equal(files.data.prog.book.pos,201);
 assert.equal(files.lessons.book.text,'Keep all my text');assert.equal(files.grammar.items.old.box,3);
 // Overlapping writes are serialized, and the last answer wins.
 vm.runInContext("S.words.get('test').reps=32;persistNow();S.words.get('test').reps=33;persistNow()",c);await vm.runInContext('nativeSaveChain',c);assert.equal(files.data.words.test.reps,33);
 // Browser syntax check all embedded scripts, including the full grammar dataset.
 for(const path of ['Resources/web/index.html','Resources/web/grammar.html']){
   const text=fs.readFileSync(path,'utf8');for(const m of text.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
 }
 console.log('Persistence checks passed: fresh reload, 30 answers, reading position, active session, failed-write recovery, serialized latest write, existing lessons/grammar retained');
})().catch(e=>{console.error(e);process.exitCode=1});
