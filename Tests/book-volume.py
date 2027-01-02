"""Offline Chromium route with a synthetic multi-chapter book and simulated AI response."""
import json,time
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(30000)
    errors=[];network=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def local(route):
        url=route.request.url
        f=Path('Resources/web')/url.split('/')[-1]
        if url.startswith('https://local.test/') and f.is_file():
            route.fulfill(path=f)
        else:
            network.append(url)
            route.abort()
    page.route('**/*',local)
    page.add_init_script("""if(!localStorage.seeded){
      localStorage.seeded='1'
      const lessons={}
      let i=0
      for(const [count,total,chapters] of [[9,1867,1],[33,6694,5],[134,29145,19],[474,98294,79]]){
        let j=0
        for(let c=0;c<chapters;c++){
          let text=''
          while(j<Math.floor((c+1)*count/chapters)){
            const n=Math.floor(total/count)+(j<total%count)
            text+='Bank river '+('green '.repeat(n-2)).trim()+'. '
            j++
          }
          lessons['c'+i]={courseId:'book',course:'Book',title:'Chapter '+i,text,order:i}
          i++
        }
      }
      localStorage.lx2=JSON.stringify({v:3,lessons,words:{},prog:{},kn:{},days:{}})
    }""")
    page.goto('https://local.test/index.html#library')
    page.tap('[data-open="c:book"]')
    summary='summary:has-text("Переводы книги")'
    page.tap(summary)
    page.evaluate("""()=>{
      const call=NB.call
      window.sizes=[]
      NB.call=async(k,d,...args)=>{
        if(k==='bookFiles'&&d.write){
          sizes.push(d.text.length)
          if(window.hold)await new Promise(r=>window.releaseWrite=r)
          if(window.fail==='timeout')throw {code:'timeout'}
          if(window.fail==='drop')d.write=false
        }
        return call(k,d,...args)
      }
    }""")
    with page.expect_download() as download:page.tap('#bcExport')
    book=json.loads(download.value.path().read_bytes())
    parts=book.pop('parts')
    del book['instruction']
    assert len(parts)==650
    def upload(start,end,n):
        rows=[]
        for part in parts[start:end]:
            answers=[[i,w,[{'bank':('банк' if not start else 'берег'),'green':'зелёный цвет','river':'река'}[w]]] for ctx in part['contexts'] for i,w in ctx['words']]
            rows.append(dict(chapter=part['chapter'],part=part['part'],packet=part['packet'],answers=answers))
        with page.expect_file_chooser() as chooser:page.tap('#bcImport')
        chooser.value.set_files(dict(name='partial.json',mimeType='application/json',buffer=json.dumps(dict(book,parts=rows),ensure_ascii=False).encode()))
        page.get_by_text('Будет добавлено: '+str(n)+'.',exact=False).wait_for()
    state='JSON.stringify([[...S.words],S.prog,S.days,dueKeys()])'
    before=page.evaluate(state)
    for start,end,n in [(0,9,1867),(9,42,6694),(42,176,29145)]:
        upload(start,end,n)
        page.tap('#bcApply')
        page.get_by_text('Сохранено: '+str(n)+'.',exact=False).wait_for()
        print(n,page.evaluate('sizes'))
    page.get_by_text('В кэше всей книги: 37706 из 136000',exact=False).wait_for()
    assert page.evaluate(state)==before
    upload(42,176,0)
    for fault in ('timeout','drop'):
        upload(176,177,208)
        page.evaluate('(fault)=>window.fail=fault',fault)
        page.tap('#bcApply')
        page.get_by_text('Запись не подтверждена',exact=False).wait_for()
        assert page.evaluate(state)==before
        assert 'Сохранено:' not in page.inner_text('#bcInfo')
    page.evaluate('window.fail=null')
    # Open a chapter while another file is still being processed.
    upload(176,177,208)
    page.evaluate("window.hold=true")
    page.tap('#bcApply')
    page.wait_for_function('!!window.releaseWrite')
    page.tap('[data-open=c25]')
    page.wait_for_selector('#text .w[data-k=bank]')
    page.evaluate("()=>{window.calls=0;fetchLookup=()=>calls++}")
    page.tap('#text .w[data-k=bank] >> nth=0')
    page.evaluate("releaseWrite()")
    page.get_by_text('берег · сохранить',exact=True).wait_for()
    assert page.evaluate('calls===0')
    page.tap('#sheet [data-act=close]')
    page.reload()
    page.evaluate("()=>{window.calls=0;fetchLookup=()=>calls++}")
    for chapter,tr in [(0,'банк'),(5,'берег'),(24,'берег')]:
        page.evaluate("location.hash='book'")
        page.tap('[data-open=c%d]'%chapter)
        page.tap('#text .w[data-k=bank] >> nth=0')
        page.get_by_text(tr+' · сохранить',exact=True).wait_for()
        if not chapter:page.get_by_text('банк · сохранить',exact=True).tap()
        page.tap('#sheet [data-act=close]')
        page.tap('#text .w[data-k=river] >> nth=0')
        page.get_by_text('река · сохранить',exact=True).wait_for()
        page.tap('#sheet [data-act=close]')
    assert page.evaluate('calls===0&&S.words.size===1') and not errors and not network,(errors,network)
    print('390 OK')
    browser.close()
