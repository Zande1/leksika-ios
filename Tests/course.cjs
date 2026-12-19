const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom')
const read=n=>fs.readFileSync('Resources/web/'+n,'utf8')
const dom=new JSDOM(read('grammar.html'),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://example.test/grammar.html'})
const w=dom.window,d=w.document,$=sel=>d.querySelector(sel)
w.scrollTo=()=>{}
w.eval([...d.scripts].map(x=>x.src?read(x.getAttribute('src')):x.textContent).join('\n'))
assert($('#courseLead'))
for(const id of ['b','c','d','e','a']){
 $('[data-lv="'+id+'"]').click()
 assert($('[data-u]'))
}
const search=$('#findTopic')
search.value='impossible-term-123'
search.oninput()
assert(!$('#notFound').hidden)
search.value='am / is'
search.oninput()
assert($('#notFound').hidden)
$('#resumeTopic').click()
for(const name of ['rule','examples','write','tasks']){
 $('[data-pane="'+name+'"]').click()
 assert.equal($('[data-pane="'+name+'"]').getAttribute('aria-pressed'),'true')
}
$('[data-step="0"]').click()
assert($('.ruleHelp'))
assert($('#courseBar').hidden)
$('.opt').click()
w.leaveCourse()
assert($('.opt[aria-pressed=true]'))
$('#checkBtn').click()
$('#quit').click()
$('#backBtn').click()
for(const section of ['review','stats','course'])$('[data-section="'+section+'"]').click()
assert($('#courseLead'))
w.close()
console.log('Grammar levels, search, topic panes, quiz, answer and navigation OK')
