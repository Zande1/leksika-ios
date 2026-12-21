const fs=require('node:fs'),assert=require('node:assert/strict')
const raw=fs.readFileSync('Resources/web/lessons.js','utf8').split('const WORDS=').at(-1).trim()
const words=JSON.parse(raw.replace(/;$/,''))
const groups=new Map()
function add(k,ru){
 k=k.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
 if(!/^[a-z ']+$/.test(k))return
 if(!groups.has(k))groups.set(k,new Set())
 for(const tr of ru.split(/[,;]\s*/))if(tr.trim())groups.get(k).add(tr.trim())
}
for(const pairs of Object.values(words))for(let [en,ru] of pairs){
 const optional=en.match(/^(.+) \(([a-z]+)\)$/)
 if(optional){
  add(optional[1]+' '+optional[2],ru)
  if(!['apply','fill'].includes(optional[1]))add(optional[1],ru)
 }else add(en.replace(' (AmE)',''),ru)
}
const sorted=[...groups.entries()].sort(([a],[b])=>a.localeCompare(b,'en'))
const output='// Generated from the course vocabulary by tests/glossary.cjs.\nconst CourseLexicon='+JSON.stringify(Object.fromEntries(sorted.map(([k,trs])=>[k,[...trs].slice(0,3).join(', ')])))+'\n'
if(process.argv.includes('--write'))fs.writeFileSync('Resources/web/glossary.js',output)
else assert.equal(fs.readFileSync('Resources/web/glossary.js','utf8'),output)
console.log(groups.size+' terms from the course ready for local lookup')
