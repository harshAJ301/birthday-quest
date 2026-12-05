"""Measure speech after the entrance cue and verify all bundled recordings.
Run with Playwright installed. Set WEBKIT or CHROMIUM to override its executable.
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

with sync_playwright() as pw:
    for engine, mobile in [(pw.chromium, False), (pw.webkit, True)]:
        browser = engine.launch(executable_path=os.getenv(engine.name.upper()),
                                ignore_default_args=["--mute-audio"])
        page = browser.new_page(is_mobile=mobile, has_touch=mobile,
                                viewport=dict(width=390, height=844) if mobile else dict(width=1366, height=768))
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**", lambda route: route.abort())
        page.goto(url)
        assert page.evaluate("adventure.sound")
        digit = page.locator(".dial button").first
        press = digit.tap if mobile else digit.click
        press()
        page.evaluate("""() => {
          window.probe=adventure.audio.createAnalyser();
          adventure.output.connect(probe);
          window.peak=()=>{const a=new Float32Array(2048);probe.getFloatTimeDomainData(a);return Math.max(...a)};
        }""")
        for _ in range(3):
            press()
        page.wait_for_timeout(700)
        peak = page.evaluate("""async()=>{let p=0;for(let i=0;i<24;i++){
          p=Math.max(p,peak());await new Promise(r=>setTimeout(r,30))
        }return p}""")
        assert peak > .02, peak
        page.click("#entrySound")
        page.wait_for_timeout(200)
        assert page.evaluate("peak()") < .001
        count = page.evaluate("""async()=>{
          const cache=new Map(), entries=Object.values(catLines);
          for(const [id,t,d] of entries){
            if(!cache.has(id)){
              const r=await fetch('voice/'+id+'.mp3');
              cache.set(id,await adventure.audio.decodeAudioData(await r.arrayBuffer()))
            }
            const b=cache.get(id),pcm=b.getChannelData(0);
            if(t+d>b.duration||!pcm.subarray(t*b.sampleRate,(t+d)*b.sampleRate).some(x=>Math.abs(x)>.05))
              throw Error('Invalid clip '+id+' at '+t)
          }
          return entries.length
        }""")
        assert count == 96
        page.reload()
        assert not page.evaluate("adventure.sound")
        press()
        assert not page.evaluate("adventure.sound")
        assert not errors, errors
        print(engine.name, "speech peak", peak, "clips checked", count, "mute persisted")
        browser.close()
server.shutdown()
