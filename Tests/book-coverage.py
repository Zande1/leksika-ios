"""Offline Chromium route with a synthetic multi-chapter book and simulated AI response."""
import json,time
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(4500)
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
      for(const [i,text] of ['The bank is open.','We went home. '.repeat(1000)+'The river bank is wet.','They walked to the station after work. '.repeat(6000),'The bank is open.'].entries())
        lessons['c'+i]={courseId:i===3?'other':'book',course:'Book '+i,title:'Chapter '+i,text,order:i}
      localStorage.lx2=JSON.stringify({v:3,lessons,words:{},prog:{},kn:{},days:{}})
    }""")
    page.goto('https://local.test/index.html#library')
    page.tap('[data-open="c:book"]')
    page.tap('summary:has-text("Переводы книги")')
    def export():
        with page.expect_download() as d:page.tap('#bcExport')
        raw=d.value.path().read_bytes()
        return json.loads(raw),len(raw)
    t=time.monotonic()
    data,size=export()
    print(len(data['parts']),size,round(time.monotonic()-t,2))
    assert len(data['parts'])>150
    page.locator('#bcList input').last.uncheck()
    reply,_=export()
    del reply['instruction']
    reply['parts']=[reply['parts'][0],reply['parts'][-1]]
    assert reply['parts'][-1]['part']==12
    for part in reply['parts']:
        del part['contexts']
        part['answers']=[[1,'bank',['банк','банковское учреждение']]] if part['chapter']=='c0' else [[3002,'bank',['берег']]]
    def upload(data):
        with page.expect_file_chooser() as f:page.tap('#bcImport')
        f.value.set_files(dict(name='reply.json',mimeType='application/json',buffer=json.dumps(data).encode()))
    state='JSON.stringify([[...S.words],S.prog,S.days,dueKeys()])'
    before=page.evaluate(state)
    upload(reply)
    page.wait_for_selector('#bcApply')
    assert '2 из 129' in page.inner_text('#bcInfo')
    assert page.evaluate(state)==before
    page.tap('#bcCancel')
    bad=dict(reply,parts=reply['parts']+[reply['parts'][0]])
    upload(bad)
    page.get_by_text('Некорректный пакет',exact=False).wait_for()
    assert not page.is_visible('#bcApply')
    upload(dict(reply,revision='expired'))
    page.get_by_text('устаревший текст',exact=False).wait_for()
    upload(reply)
    page.tap('#bcApply')
    page.get_by_text('Сохранено: 2',exact=False).wait_for()
    upload(reply)
    page.get_by_text('Будет добавлено: 0',exact=False).wait_for()
    assert page.evaluate(state)==before
    partial=dict(reply,parts=[dict(reply['parts'][0],answers=[[3,'open',['открыт']],[1,'bank',['берег']]])])
    upload(partial)
    page.wait_for_selector('#bcApply')
    assert 'Конфликты: 1' in page.inner_text('#bcInfo')
    page.tap('#bcApply')
    page.get_by_text('Сохранено: 1',exact=False).wait_for()
    assert '2 из 4' in page.inner_text('#bcInfo')
    assert page.evaluate(state)==before
    def coverage():
        page.get_by_text('В кэше всей книги: 3 из 45009 словоупотреблений',exact=True).wait_for()
        assert page.locator('#bcList small').all_text_contents()==[' · 2 из 4',' · 1 из 3005',' · 0 из 42000']
        assert page.evaluate(state)==before
    coverage()
    page.reload()
    page.tap('summary:has-text("Переводы книги")')
    coverage()
    page.evaluate("()=>{window.calls=0;fetchLookup=()=>{calls++}}")
    page.tap('[data-open=c0]')
    def tap(word):
        page.tap('#text .w[data-k=bank]')
        page.get_by_text(word+' · сохранить',exact=True).wait_for()
        assert page.evaluate('calls')==0 and not network
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    tap('банк')
    assert page.evaluate('S.words.size')==0
    page.get_by_text('банк · сохранить',exact=True).tap()
    page.tap('#sheet [data-act=close]')
    page.evaluate("location.hash='book'")
    page.tap('[data-open=c1]')
    print(page.evaluate('[pageIdx,pages.length]'))
    while page.evaluate('pageIdx+1<pages.length'):page.tap('#pgNext')
    tap('берег')
    assert page.evaluate('S.words.size')==1
    page.get_by_text('берег · сохранить',exact=True).tap()
    assert page.evaluate('[...S.words.values()].map(w=>w.tr)')==['банк','берег']
    page.tap('#sheet [data-act=close]')
    page.evaluate("location.hash='library'")
    page.tap('[data-open="c:other"]')
    page.tap('[data-open=c3]')
    page.tap('#text .w[data-k=bank]')
    page.wait_for_selector('#sheet')
    assert 'Из кэша книги' not in page.inner_text('#sheet')
    assert 'Нет перевода в кэше книги' in page.inner_text('#sheet')
    page.tap('#sheet [data-act=close]')
    page.evaluate('''()=>{BookCache.chapter=async()=>{throw Error('offline')};BookTools.prepare(curLesson)}''')
    page.tap('#text .w[data-k=bank]')
    page.get_by_text('Кэш книги недоступен',exact=True).wait_for()
    assert 'Нет перевода в кэше книги' not in page.inner_text('#sheet')
    assert not errors,errors
    print('390 OK')
    browser.close()
