"""Camera UI regression with a browser test camera and deterministic MediaPipe results."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1]))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=[
        '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    page = browser.new_page(viewport=dict(width=1366, height=768), permissions=['camera'])
    page.add_init_script("""window.Hands=class {
      setOptions(){} close(){} onResults(f){this.results=f}
      send(){
        let hands=[.35,.65].map(x=>Array.from({length:21},(_,i)=>({
          x:x+(i%5)*.012,y:.6-Math.floor(i/4)*.038
        })));
        this.results({multiHandLandmarks:hands});
      }
    }""")
    def expose(route):
        html = route.fetch().text().replace('welcome();raf=requestAnimationFrame(frame);', """
          window.arTest={stage(i){stage=i;enter('active')}, input, update,
            get palms(){return observed.size}, get model(){return model},
            get held(){return carried}, drop(d){drops=[d]}};
          welcome();raf=requestAnimationFrame(frame);""")
        route.fulfill(body=html, content_type='text/html')
    page.route(url, expose)
    page.goto(url)
    page.evaluate('openFactory(app)')
    page.get_by_text('Start Baking', exact=True).click()
    page.get_by_text('Camera Magic — Recommended').click()
    page.wait_for_function("app.dataset.state==='calibration'&&arTest.palms===2")
    video = page.locator('video')
    assert video.bounding_box()==dict(x=0,y=0,width=1366,height=768)
    page.get_by_text('Fullscreen',exact=True).click()
    page.wait_for_function('!!document.fullscreenElement')
    page.get_by_text('Exit fullscreen',exact=True).click()
    page.locator('.mirror-controls').get_by_text('Skip',exact=True).click()
    assert page.evaluate("""()=>{
      arTest.stage(0);arTest.drop({name:'strawberry',x:.3,y:.4,v:0});
      arTest.input({x:.3,y:.4,pressed:true,active:true});
      if(!arTest.held)return false;
      arTest.input({x:.5,y:.8,pressed:true,active:true});
      arTest.input({x:.5,y:.8,pressed:false,active:true});
      arTest.update(.016,performance.now());
      return !arTest.held&&arTest.model.counts[0]===1
    }""")
    page.evaluate('arTest.stage(1)')
    page.get_by_role('button',name='Flower',exact=True).click()
    assert page.evaluate("arTest.model.shape==='Flower'")
    page.set_viewport_size(dict(width=390,height=844))
    assert video.bounding_box()==dict(x=0,y=0,width=390,height=844)
    page.get_by_text('Use mouse / touch',exact=True).click()
    assert page.evaluate("!app.classList.contains('ar')&&!document.querySelector('video').srcObject")
    browser.close()
server.shutdown()
print('Two-hand overlay, fullscreen, pinch collection, cake shape and mobile fallback passed.')
