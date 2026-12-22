"""Optional UI tests. Start the preview server first. Requires Python Playwright."""
import os, re
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:4173'
errors=[]
with sync_playwright() as pw:
    opts={'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}
    browser=pw.chromium.launch(**opts)
    page=browser.new_page(reduced_motion='reduce')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and '404' not in msg.text else None)
    page.set_default_timeout(3500)
    page.route('**/api/status',lambda route:route.fulfill(json={'checked':'2026-01-20T08:40Z','services':[{'name':'Example','code':200,'ms':52,'count':2,'passed':1}],'commits':[{'title':'test','sha':'a'*40}],'run':{'name':'CI','id':10,'state':'success','seconds':5}}))
    page.route('https://www.youtube-nocookie.com/**',lambda route:route.fulfill(body='<html>Video</html>',content_type='text/html'))
    for width in [320,390,768,900,1024,1440]:
        page.set_viewport_size({'width':width,'height':850})
        page.goto(url+'/')
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        assert page.locator('.project:visible').count()==3
        assert page.locator('.project:visible h3').all_text_contents()==['Web Linux','MathVerse','PhishGuard']
        if width<=860: page.click('#toggle')
        page.click('nav a[href="/#projects"]')
        page.click('#all')
        assert page.locator('.project:visible').count()==10
        assert page.locator('.project:visible h3').all_text_contents()[-3:]==['QuoteVault','K8s Cafe','MyShell']
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for cat,count in {'Cloud':3,'Systems':3,'DevOps':4,'Web':7,'Security':3,'All':10}.items():
            page.click('[data-cat="'+cat+'"]')
            assert page.locator('.project:visible').count()==count,cat
        page.click('#all')
        page.click('#project-phishguard>a')
        page.wait_for_url('**/projects/phishguard/')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.click('.term-trigger')
        for command in ['projects','skills','theme','neofetch','status','git log','docker ps','kubectl get pods','certifications','experience','roadmap','whoami','help']:
            page.fill('#line',command)
            page.press('#line','Enter')
        assert 'Unknown command' not in page.inner_text('#output')
        assert 'SIMULATION' in page.inner_text('#output')
        page.press('#line','ArrowUp')
        assert page.input_value('#line')=='help'
        page.fill('#line','open 2')
        page.press('#line','Enter')
        page.wait_for_url('**/projects/math/')
        page.click('.back')
        page.click('#refresh')
        page.wait_for_selector('#services .positive')
        assert '50.0%' in page.inner_text('#services')
        assert page.locator('#tutorials,.videos,[data-video]').count()==0
        page.goto(url+'/notes/ollama/')
        page.click('.video .play')
        page.wait_for_selector('.player iframe')
        if os.getenv('AXE'):
            page.goto(url+'/')
            page.evaluate(open(os.environ['AXE']).read()+'\n;void 0;')
            violations=page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,3)])")
            print('axe',width,violations)
            assert not violations,violations
        print('Passed',width,flush=True)
    page.goto(url+'/#project-math')
    page.wait_for_url('**/projects/math/')
    page.goto(url+'/notes/devsecops/')
    page.keyboard.press('Backquote')
    page.wait_for_selector('dialog[open]')
    page.keyboard.press('Escape')
    assert not page.is_visible('dialog')
    assert page.goto(url+'/unknown-page/').status==404
    nojs=browser.new_page(java_script_enabled=False)
    nojs.goto(url+'/')
    assert nojs.locator('.project:visible').count()==10
    assert nojs.locator('.reading a').count()==7
    assert not errors,errors
    browser.close()
