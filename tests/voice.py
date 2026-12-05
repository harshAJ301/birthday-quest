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
        # The entrance randomly schedules the cat on failure one or two.
        if page.is_hidden(".quip"):
            for _ in range(4):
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
          // These takes have a loud extra sound after a short silence.
          // Guard the actual decoded boundary even if timings are edited.
          const trimmed=new Set(['0:2.75804','0:7.87417','1:2.55146',
            '2:9.27908','2:11.49617','4:9.61429','5:5.33571']);
          for(const [id,t,d] of entries){
            if(!cache.has(id)){
              const r=await fetch('voice/'+id+'.mp3');
              cache.set(id,await adventure.audio.decodeAudioData(await r.arrayBuffer()))
            }
            const b=cache.get(id),pcm=b.getChannelData(0),start=t+catOffset(id,b);
            if(start+d>b.duration||!pcm.subarray(start*b.sampleRate,(start+d)*b.sampleRate).some(x=>Math.abs(x)>.05))
              throw Error('Invalid clip '+id+' at '+t)
            if(trimmed.delete(id+':'+t)){
              const end=Math.floor((start+d)*b.sampleRate);
              if(pcm.subarray(end-.020*b.sampleRate,end).some(x=>Math.abs(x)>.002))
                throw Error('Expected quiet ending at '+id+':'+t)
            }
          }
          if(trimmed.size)throw Error('Missing trimmed takes')
          return entries.length
        }""")
        assert count == 34
        page.reload()
        assert not page.evaluate("adventure.sound")
        press()
        assert not page.evaluate("adventure.sound")
        # Muted visits still count, even after a bakery replay.
        for _ in range(3):
            press()
        if page.is_hidden(".quip"):
            for _ in range(4):
                press()
        page.wait_for_timeout(550)
        assert page.is_visible(".quip button")
        page.click(".quip button")
        page.evaluate("supervisor.reset();supervisor.pin(true)")
        assert not page.is_visible(".quip")
        page.click("#entrySound")
        # Sample the actual master output during each spoken beat, after the
        # closing chord has decayed. Check that the same actor remains mounted.
        page.evaluate("""() => {
          const m=adventure.audio.createAnalyser();adventure.output.connect(m);
          window.levels={};window.stars=new Set();
          window.sample=setInterval(()=>{
            const el=document.querySelector('.aside19');
            if(!el?.textContent)return;
            const a=new Float32Array(2048);m.getFloatTimeDomainData(a);
            levels[el.textContent]=Math.max(levels[el.textContent]||0,...a);
            stars.add(document.querySelector('.star19'));
          },30);
          supervisor.ending(adventure.verdict);
        }""")
        page.wait_for_selector('#credits19',state='detached')
        assert page.evaluate("clearInterval(sample);stars.size===1 && Object.keys(levels).length===4 && Object.values(levels).every(v=>v>.02)")
        assert not page.is_visible("#supervisor")
        assert not errors, errors
        print(engine.name, "speech peak", peak, "clips checked", count, "mute persisted")
        browser.close()
server.shutdown()
