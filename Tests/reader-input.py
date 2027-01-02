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
      for(const [i,text] of ['The bank is open.'].entries())
        lessons['c'+i]={courseId:i===3?'other':'book',course:'Book '+i,title:'Chapter '+i,text,order:i}
      localStorage.lx2=JSON.stringify({v:3,lessons,words:{},prog:{},kn:{},days:{}})
    }""")
    page.goto('https://local.test/index.html#library')
    page.tap('[data-open="c:book"]')
    page.tap('[data-open=c0]')
    page.evaluate("fetchLookup=()=>{}")
    word='#text .w[data-k=bank]'
    def check(keyboard):
        assert page.is_visible('#wordHelp')==keyboard
        assert page.evaluate("getComputedStyle(document.activeElement).outlineStyle!=='none'")==keyboard
    page.tap(word)
    page.tap('#sheet [data-act=close]')
    assert page.evaluate('document.activeElement.dataset.k')=='bank'
    print('Chromium tap',page.is_visible('#wordHelp'))
    check(False)
    # Simulate a UA retaining :focus-visible after the sheet restores focus.
    c=page.context.new_cdp_session(page)
    c.send('DOM.enable');c.send('CSS.enable')
    node=c.send('DOM.querySelector',{'nodeId':c.send('DOM.getDocument')['root']['nodeId'],'selector':word})['nodeId']
    c.send('CSS.forcePseudoState',{'nodeId':node,'forcedPseudoClasses':['focus-visible']})
    check(False)
    c.send('CSS.forcePseudoState',{'nodeId':node,'forcedPseudoClasses':[]})
    rect=page.locator(word).bounding_box()
    c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':rect['x']+4,'y':rect['y']+4}]})
    page.wait_for_selector(word+'.pick')
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.tap('#sheet [data-act=close]')
    check(False)
    page.keyboard.press('ArrowRight')
    check(True)
    page.set_viewport_size({'width':1200,'height':800})
    page.mouse.click(1,1)
    for _ in range(70):
        page.keyboard.press('Tab')
        if page.evaluate("!!document.activeElement.closest('#text .w')"):break
    check(True)
    page.keyboard.press('ArrowLeft')
    for key in ('Enter','Space'):
        page.keyboard.press(key)
        page.wait_for_selector('#sheet [data-act=close]')
        page.keyboard.press('Escape')
        check(True)
    page.click(word)
    page.click('#sheet [data-act=close]')
    check(False)
    assert not errors,errors
    print('reader input OK')
