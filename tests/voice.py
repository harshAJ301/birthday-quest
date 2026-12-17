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
        if mobile:
            page.tap(".continueMobile")
        assert page.evaluate("adventure.sound")
        page.locator(".breakSeal").click()
        page.wait_for_timeout(1200)
        probe = """() => {
          window.probe=adventure.audio.createAnalyser();
          adventure.output.connect(probe);
          window.peak=()=>{const a=new Float32Array(2048);probe.getFloatTimeDomainData(a);return Math.max(...a)};
        }"""
        page.evaluate(probe)
        page.keyboard.type("1234")
        page.wait_for_selector(".quip")
        page.wait_for_timeout(700)
        peak = page.evaluate("""async()=>{let p=0;for(let i=0;i<24;i++){
          p=Math.max(p,peak());await new Promise(r=>setTimeout(r,30))
        }return p}""")
        assert peak > .02, peak
        page.click("#entrySound")
        page.wait_for_timeout(200)
        assert page.evaluate("peak()") < .001
        count = page.evaluate("""async()=>{
          const cache=new Map(), entries=[...Object.values(catLines),...Object.values(trialTakes)];
          // These takes have a loud extra sound after a short silence.
          // Guard the actual decoded boundary even if timings are edited.
          const trimmed=new Set(['0:2.75804','0:7.87417',
            '2:9.27908','2:11.49617','4:9.61429','5:5.33571']);
          for(const [id,t,d] of entries){
            if(!cache.has(id)){
              const r=await fetch('voice/'+id+'.mp3');
              cache.set(id,await adventure.audio.decodeAudioData(await r.arrayBuffer()))
            }
            const b=cache.get(id),pcm=b.getChannelData(0),start=t+catOffset(id,b);
            if(start+d>b.duration||!pcm.subarray(start*b.sampleRate,(start+d)*b.sampleRate).some(x=>Math.abs(x)>.05))
              throw Error('Invalid clip '+id+' at '+t)
            if(typeof id==='string'){
              const end=Math.floor((start+d)*b.sampleRate);
              if(pcm.subarray(end-.06*b.sampleRate,end).some(x=>Math.abs(x)>.002))
                throw Error('No quiet tail '+id+' at '+t)
              if(pcm.subarray(start*b.sampleRate,end).some(x=>Math.abs(x)>.95))
                throw Error('Excess peak '+id)
            }
            if(trimmed.delete(id+':'+t)){
              const end=Math.floor((start+d)*b.sampleRate);
              if(pcm.subarray(end-.020*b.sampleRate,end).some(x=>Math.abs(x)>.002))
                throw Error('Expected quiet ending at '+id+':'+t)
            }
          }
          if(trimmed.size)throw Error('Missing trimmed takes')
          return entries.length
        }""")
        assert count == 207
        page.reload()
        assert not page.evaluate("adventure.sound")
        page.keyboard.type("1234")
        assert not page.evaluate("adventure.sound")
        page.wait_for_timeout(550)
        assert page.is_visible(".quip button")
        page.click(".quip button")
        page.evaluate("supervisor.reset();supervisor.pin(true)")
        assert not page.is_visible(".quip")
        page.click("#entrySound")
        page.wait_for_selector(".story.court")
        page.wait_for_selector(".magistrate canvas")
        page.wait_for_selector(".spoken:not(:empty)")
        page.evaluate(probe)
        court_peak = page.evaluate("""async()=>{let p=0;for(let i=0;i<34;i++){
          p=Math.max(p,peak());await new Promise(r=>setTimeout(r,35))
        }return p}""")
        assert court_peak > .02, court_peak
        page.click(".courtSkip")
        page.wait_for_timeout(230)
        assert page.evaluate("peak()") < .001
        print(engine.name, "judge peak", court_peak, flush=True)
        page.evaluate("supervisor.ending(adventure.verdict)")
        page.wait_for_selector(".certificate .subtitle")
        page.wait_for_timeout(750)
        page.click(".volume19")
        assert not page.evaluate("adventure.sound")
        page.click(".skip19")
        page.wait_for_selector(".ending")
        page.keyboard.press("Escape")
        page.wait_for_selector("[data-do=letter]")
        page.wait_for_timeout(500)
        assert not page.is_visible(".theatre19")
        assert not page.evaluate("adventure.sound")
        assert not page.is_visible("#supervisor")
        assert not errors, errors
        print(engine.name, "speech peak", peak, "clips checked", count, "mute persisted")
        browser.close()
server.shutdown()
