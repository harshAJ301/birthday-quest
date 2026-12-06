"""End-to-end Chromium regression. Only the local response exposes game inputs.
Run from the repository with Python Playwright and optionally CHROMIUM set.
"""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

def play(case):
    width, height, random_value, expected = case
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        page = browser.new_page(viewport=dict(width=width, height=height),
                                reduced_motion="reduce" if width == 390 else "no-preference")
        page.set_default_timeout(25000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**", lambda route: route.abort())
        def expose(route):
            html = route.fetch().text().replace("welcome();raf=requestAnimationFrame(frame);", """
              window.game={
                stage(i){stage=i;enter('countdown');enter('active')},
                catch(name){drops=[{name,x:basket,y:.8,v:0}];update(.01,performance.now())},
                input,update,wicks,start,ends,handle,certificate,
                get model(){return model}
              };welcome();raf=requestAnimationFrame(frame);""")
            route.fulfill(body=html,content_type="text/html")
        def choose(route):
            # Select different random plans deterministically, then restore normal randomness.
            js=route.fetch().text()
            route.fulfill(body=f"window.realRandom=Math.random;Math.random=()=>{random_value};"+js+
                          ";Math.random=window.realRandom",content_type="text/javascript")
        page.route(url,expose)
        page.route("**/supervisor.js?*",choose)
        page.goto(url)
        js,wait,click=page.evaluate,page.wait_for_timeout,page.click
        js("""window.visits=[];
          new MutationObserver(rs=>{for(const r of rs){
            if(r.attributeName==='hidden'&&r.target.matches('.quip')&&r.oldValue!==null&&!r.target.hidden)
              visits.push(r.target.dataset.visit);
            if(r.attributeName==='data-scene'&&['certificate','ending','review'].includes(r.target.dataset.scene))
              visits.push(r.target.dataset.scene);
          }}).observe(document.body,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden','data-scene']})""")
        if width==390:
            page.keyboard.type('0000'*5)
        page.keyboard.type('1234')
        wait(5000)
        click('[data-do=report]')
        click('[data-do=appeal]')
        for choice in [0,1,0]:
            click(f'[data-do=plead].a{choice}:enabled')
        click('[data-do=bake]')
        page.get_by_text('Start Baking').click()
        page.get_by_text('Play Without Camera',exact=True).click()
        js("game.stage(0)")
        wait(12500)
        if width==390:
            js("game.catch('potato')")
        js("for(const food of ['strawberry','cherry','chocolate'])for(let i=0;i<3;i++)game.catch(food)")
        assert js("game.model.counts")==[3,3,3]
        wait(12500)
        js("game.stage(1)")
        click('button:text-is("Toppings")')
        js("for(let x of [.46,.5,.54])for(let pressed of [true,false])game.input({x,y:.61,pressed,active:true})")
        click('button:text-is("Cake Ready")')
        wait(12500)
        js("""game.stage(2);for(const w of game.wicks){
          game.input({...w,active:true,pointing:true});
          for(let j=0;j<14;j++)game.update(.062,performance.now())
        }""")
        assert all(js('game.model.lit'))
        js('game.stage(3)')
        click('button:text-is("Blow Out Candles")')
        js("""game.stage(4);for(const e of game.ends){
          game.input({...game.handle,pressed:true});
          for(let j=0;j<=20;j++)game.input({x:.5+(e.x-.5)*j/20,y:.58+(e.y-.58)*j/20,pressed:true});
          game.input({...e,pressed:false})
        }""")
        assert js('game.model.cuts')==2
        wait(4700)
        js('game.stage(5)')
        click('button:text-is("Celebrate")')
        page.wait_for_selector('.to-verdict')
        wait(4300)
        if width==390:
            click('button:text-is("Replay Game")')
            js("supervisor.zone('active');for(let i=0;i<100;i++)supervisor.say('place');game.certificate()")
        click('.to-verdict')
        click('.certificate .skip19')
        click('.ending .skip19')
        click('[data-do=letter]')
        page.wait_for_selector('.reading')
        assert not page.is_visible('#supervisor')
        click('[data-do=question]')
        click(".review .skip19")
        for vote in page.locator('[data-do=vote]').all():
            vote.click()
            click(".skip19")
        click('[data-do=feedback]')
        click('.form .skip19')
        report=page.locator('.responseForm pre').text_content()
        for value in ['First selected answer: Obviously, yes.', 'Second selected answer: No, but I deserve compensation.',
                      'Additional attempts: 3. Obviously, yes.', 'Appeal attempts: 3', 'Final result: Approved',
                      'Control method: Manual', 'Cake shape: Round', 'Tier 1 — Vanilla', 'Strawberry × 3',
                      'Candle lighting: Manual hover or touch', 'Candle blowing: Button',
                      'Cake completed: Yes', 'Certificate earned: Yes', 'Grand celebration']:
            assert value in report, (value,report)
        click('[data-do=back]')
        click('[data-do=feedback]')
        click('[data-do=skip]')
        page.get_by_text('Fair enough.',exact=True).wait_for()
        click('.bye .skip19')
        click('[data-do=release]')
        page.wait_for_selector('.farewell')
        assert not page.is_visible('#supervisor')
        visits=js('visits')
        print(width,visits,errors,flush=True)
        assert len(visits)==expected==len(set(visits)) and not errors
        browser.close()

with ThreadPoolExecutor(3) as pool:
    list(pool.map(play,[(1366,768,.48,7),(390,844,.1,7),(844,390,.92,7)]))
server.shutdown()
