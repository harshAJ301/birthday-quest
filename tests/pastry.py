"""End-to-end Chromium regression. Only the local response exposes game inputs.
Run from the repository with Python Playwright and optionally CHROMIUM set.
"""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

def play(case):
    width, height, gl = case
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"],executable_path=os.getenv("CHROMIUM"))
        page = browser.new_page(has_touch=width==390,viewport=dict(width=width, height=height),
                                reduced_motion="reduce" if width == 390 else "no-preference")
        page.set_default_timeout(55000)
        page.on("pageerror", lambda e: (print(e),errors.append(str(e))))
        page.route("https://**", lambda route: route.abort())
        def expose(route):
            html = route.fetch().text().replace("welcome();raf=requestAnimationFrame(frame);", """
              window.game={
                stage(i){stage=i;enter('countdown');enter('active')},
                catch(name){drops=[{name,x:basket,y:.8,v:0}];update(.01,performance.now())},
                testDrops(){drops=sweet.map((name,i)=>({name,x:.35+i*.15,y:.35,v:0}))},studio,input,update,wicks,start,ends,handle,certificate,
                get model(){return model}
              };welcome();raf=requestAnimationFrame(frame);""")
            route.fulfill(body=html,content_type="text/html")

        page.route(url,expose)
        if not gl:
            page.route('**/three-170.js',lambda r:r.abort())
        page.on('console',lambda m:print(m.text[:250]) if 'THREE' in m.text else None)
        page.goto(url)
        js,wait,click=page.evaluate,page.wait_for_timeout,page.click
        js('openFactory(app)')
        print('webgl',js('!!game.studio.paint'),width)
        assert js('!!game.studio.paint')==gl
        def shot(name):
            wait(650)
            page.screenshot(path=f'/tmp/{name}{width}.jpg')
        page.get_by_text('Start Baking').click()
        page.get_by_text('Play Without Camera',exact=True).click()
        js("game.stage(0)")

        js("game.testDrops()")
        shot('drops')
        if width==390:
            js("game.catch('potato')")
        js("for(const food of ['strawberry','cherry','chocolate'])for(let i=0;i<3;i++)game.catch(food)")
        assert js("game.model.counts")==[3,3,3]

        js("game.stage(1)")
        click('button:text-is("Toppings")')
        board=page.locator('canvas.cake-focus:not(.pastry-plane)').bounding_box()
        for x in [.46,.5,.54]:
            (page.touchscreen.tap if width==390 else page.mouse.click)(
                board['x']+x*board['width'],board['y']+.61*board['height'])
        print('decor',js("game.model.decor.map(d=>d.x)"))
        print('stationary fps',js('''()=>new Promise(done=>{
          const start=performance.now();let frames=0;
          function sample(now){frames++;if(now-start<1600)requestAnimationFrame(sample);else done(1000*frames/(now-start))}
          requestAnimationFrame(sample)
        })'''))
        shot('cake')
        assert len(js('game.model.decor'))==3
        click('button:text-is("Cake Ready")')

        js("""game.stage(2);for(const w of game.wicks){
          game.input({...w,active:true,pointing:true});
          for(let j=0;j<14;j++)game.update(.062,performance.now())
        }""")
        assert all(js('game.model.lit'))
        js('game.stage(3)')
        shot('lit')
        click('button:text-is("Blow Out Candles")')
        shot('smoke')
        js("""game.stage(4);for(const e of game.ends){
          game.input({...game.handle,pressed:true});
          for(let j=0;j<=20;j++)game.input({x:.5+(e.x-.5)*j/20,y:.58+(e.y-.58)*j/20,pressed:true});
          game.input({...e,pressed:false})
        }""")
        assert js('game.model.cuts')==2
        wait(1800)
        shot('slice')
        js('game.stage(5)')
        click('button:text-is("Celebrate")')
        wait(2200)
        shot('final')
        page.wait_for_selector('.to-verdict')

        assert not errors,errors
        browser.close()
        print('passed',width)
for case in [(1366,768,True),(390,844,False)]:
    play(case)
server.shutdown()
