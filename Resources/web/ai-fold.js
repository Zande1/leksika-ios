// Local disclosure only. Never call a provider from summary/toggle.
const AiFold=(()=>{
  const has=t=>typeof t==='string'&&!!t.trim()
  function fold(html,open=false,title='Объяснение ИИ'){
    if(!html)return ''
    return `<details class="ai-fold" data-kind="${esc(title)}"${open?' open':''}><summary>${esc(title)} · <span class="ai-show">Показать</span><span class="ai-hide">Скрыть</span></summary><div class="ai-body" data-keep-ai tabindex="0" role="region" aria-label="${esc(title)}">${html}</div></details>`
  }
  const text=(t,open,title)=>has(t)?fold(esc(t),open,title):''
  const note=t=>has(t)&&t.length>100?text(t,false,'Заметка'):(has(t)?`<div class="small muted">${esc(t)}</div>`:'')
  function history(rows,open,title){
    return fold((Array.isArray(rows)?rows:[]).filter(x=>has(x?.a)).map(x=>
      '<div>'+(x.q?'<b>'+esc(x.q)+'</b>\n':'')+esc(x.a)+'</div>').join(''),open,title)
  }
  function checked(t){
    if(!has(t))throw Object.assign(new Error('ИИ вернул пустой ответ.'),{code:'empty'})
    return t
  }
  function error(box,message){
    box.querySelector('.ai-error')?.remove()
    box.insertAdjacentHTML('afterbegin','<div role="alert" class="small ai-error">'+esc(message)+'</div>')
  }
  function close(root){
    root?.querySelectorAll('.ai-fold[open]').forEach(d=>d.open=false)
  }
  return {has,fold,text,note,history,checked,error,close}
})()
