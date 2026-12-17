"""Exercise the real entrance in Chromium and touch-emulated WebKit."""
import os, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
live='https://harshaj301.github.io/birthday-quest/'
with sync_playwright() as pw:
 for engine,w,h,mobile in [(pw.chromium,1366,768,False),(pw.chromium,390,844,True),(pw.chromium,844,390,True),(pw.webkit,360,740,True)]:
  browser=engine.launch(executable_path=os.getenv(engine.name.upper()))
  ctx=browser.new_context(viewport=dict(width=w,height=h),is_mobile=mobile,has_touch=mobile)
  if engine.name=='chromium':ctx.grant_permissions(['clipboard-read','clipboard-write'])
  p=ctx.new_page()
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda r:r.abort())
  p.goto(url)
  p.set_default_timeout(7000)
  E=p.evaluate
  def hit(sel):
   l=p.locator(sel)
   l.tap() if mobile else l.click()
  def shot(name):
   if os.getenv('SHOTS'):p.screenshot(path=f'/tmp/{name}{w}.png')
  assert p.is_visible('.recommend')==mobile
  if mobile:
   shot('popup')
   assert not p.is_visible('.quip')
   hit('.copyLink')
   p.wait_for_function("document.querySelector('.copyStatus').textContent.length>0")
   if engine.name=='chromium':
    assert E('navigator.clipboard.readText()')==live
    assert p.inner_text('.copyStatus')=='Link copied. Please transfer this masterpiece responsibly.'
   hit('.continueMobile')
   p.reload()
   assert not p.is_visible('.recommend')

  p.wait_for_timeout(1350)
  shot('chapter')
  assert E('adventure.sound')
  hit('#entrySound');assert not E('adventure.sound')
  hit('#entrySound');assert E('adventure.sound')
  E("window.visits=0;new MutationObserver(rs=>{for(const r of rs)if(r.oldValue!==null&&!r.target.hidden)visits++}).observe(document.querySelector('.quip'),{attributes:true,attributeFilter:['hidden'],attributeOldValue:true})")
  hit('.breakSeal')
  p.wait_for_timeout(1250)
  shot('invite')
  if mobile:
   hit('[aria-label="Digit 1 of 4"]')
   p.keyboard.insert_text('0000')
   first=p.inner_text('.reply')
   assert first
   p.keyboard.insert_text('9988')
   assert p.inner_text('.reply')!=first
   p.wait_for_timeout(350);shot('wrong')
   for digit in '1234':p.keyboard.insert_text(digit)
  else:
   p.keyboard.type('998');p.keyboard.press('Delete');p.keyboard.type('15');p.keyboard.press('Backspace');p.keyboard.type('234')
  p.wait_for_timeout(1500);shot('unlock')
  assert E('visits')==1
  p.wait_for_selector('[data-do=report]')
  assert not errors,errors
  print(engine.name,w,'passed',flush=True)
  browser.close()
server.shutdown()
