const {host}=require('./host.cjs'),assert=require('node:assert/strict')
async function run(){
 const data={words:{},kn:{},days:{},lessons:{demo0:{title:'Work',text:'I work in a workshop. We take a break after lunch. The misprinted label says Glumtar.'}}}
 for(const [k,tr] of [['work','работать, трудиться'],['works','трудиться'],['labour','работать'],['rest','отдыхать'],['agree','соглашаться'],['say','говорить'],['go','идти'],['ask','спрашивать'],['notrans','Введи перевод вручную'],['workshop','мой цех']]){
  data.words[k]={k,tr,status:1,ctx:data.lessons.demo0.text}
 }
 const h=host({data,storage:{'lx-autospeak':false,'lx-dir':'en'}}),{w,d,$,run,api,click}=h
 const lex=run('ReaderWords')
 const broken=api.restoreSession({q:['work'],i:0,cur:{k:'work',answered:0,mode:'choice',opts:[{ok:true}]}})
 assert.equal(broken.cur,null)
 assert.equal(lex.blanked('A workshop is where we work. Work!','work'),'A workshop is where we ___. ___!')
 assert.equal(lex.blanked('I take a break. Take a break!','take a break'),'I ___. ___!')
 assert.equal(lex.blanked("It’s real. It's happening.","it's"),'___ real. ___ happening.')
 assert.equal(lex.blanked('They went inside.','in'),null)
 assert.equal(lex.blanked('I worry about it. Is it real?','it is'),null)
 assert.equal(api.S.words.get('workshop').tr,'мой цех')
 assert.equal(api.S.words.get('notrans').tr,'')
 assert(!run('dueKeys()').includes('notrans'))
 assert(lex.entries.size>=1000)
 assert.equal(lex.get('Kitchen').tr,'кухня')
 assert.equal(lex.get('constructor').tr,'')
 for(const dir of ['ru','en'])for(let j=0;j<80;j++){
  const opts=api.buildChoice(api.S.words.get('work'),dir)
  assert.equal(opts.length,4)
  assert.equal(opts.filter(x=>x.ok).length,1)
  assert(!opts.some(x=>!x.ok&&['works','labour','трудиться','работать','notrans','Введи перевод вручную'].includes(x.t)))
 }
 run("view='read';renderView()")
 click('#text [data-k="break"]');await h.tick()
 assert.equal($('[data-act="suggestion"]').dataset.k,'take a break')
 click('[data-act="suggestion"]');await h.tick()
 assert.equal(api.S.words.get('take a break').tr,'сделать перерыв')
 click('[data-act="close"]');click('#text [data-k="glumtar"]');await h.tick()
 assert.equal($('#trInput').value,'')
 assert(!run('dueKeys()').includes('glumtar'))
 h.enter('#trInput','моё слово')
 $('#trInput').dispatchEvent(new w.Event('change'))
 click('[data-act="close"]')
 assert.equal(api.S.words.get('glumtar').tr,'моё слово')
 assert(run('dueKeys()').includes('glumtar'))
 run("view='cards';renderView()")
 assert($('#missingWords'))
 api.startSession(['agree','go','ask','rest'],false)
 while(api.session.cur||api.session.i<api.session.q.length){
  if(api.session.i>=api.session.q.length)break
  const c=api.session.cur
  const button=$('[data-o="'+c.opts.findIndex(o=>o.ok)+'"]')
  const n=api.dayRec().reviews||0
  button.click();button.click()
  assert.equal(api.dayRec().reviews,n+1)
  assert(c.result.ok)
  const next=$('#next')
  next.click();next.click()
 }
 assert.equal(api.session.right,4)
 assert.equal(api.dayRec().reviews,4)
 click('#endS')
 api.startSession(['say'],false)
 click('#ctxShow');const shown=api.session.cur
 click('[data-o="'+shown.opts.findIndex(o=>o.ok)+'"]')
 assert(!api.S.words.get('say').streak)
 assert.equal(api.session.helped,1)
 click('#next');click('#endS')
 api.startSession(['say'],false)
 const first=api.session.cur
 click('[data-o="'+first.opts.findIndex(o=>!o.ok)+'"]')
 const due=api.S.words.get('say').due
 assert(due>=Date.now()+590000);assert.equal(api.session.q.length,2)
 click('#next')
 const repeat=api.session.cur
 click('[data-o="'+repeat.opts.findIndex(o=>o.ok)+'"]')
 assert.equal(api.S.words.get('say').due,due)
 assert(!api.S.words.get('say').streak)
 assert.deepEqual(h.errors,[])
 click('#next');click('#endS');click('#missingWords');await h.tick()
 assert.equal(api.view,'words')
 assert($('[data-f="missing"]').getAttribute('aria-pressed')==='true')
 assert($('#wl').textContent.includes('notrans'))
 h.close()
 console.log('Local glossary, full-word gaps, fair alternatives, fast taps, hints and scheduled retries OK')
}
run().catch(e=>{console.error(e);process.exit(1)})
