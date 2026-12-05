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
  hit('.skipBoot')
  p.wait_for_timeout(500)
  shot('vault')
  print(w,'height',E('document.documentElement.scrollHeight'),'keypad bottom',E("document.querySelector('.dial').getBoundingClientRect().bottom"),flush=True)
  assert E('adventure.sound')
  hit('#entrySound');assert not E('adventure.sound')
  hit('#entrySound');assert E('adventure.sound')
  E("""window.visits=0;new MutationObserver(rs=>{for(const r of rs)if(r.oldValue!==null&&!r.target.hidden)visits++}).observe(document.querySelector('.quip'),{attributes:true,attributeFilter:['hidden'],attributeOldValue:true})""")
  if mobile:
   for k in ['1','2','back']:hit('[data-key="'+k+'"]')
   assert p.locator('.dots .filled').count()==1
   hit('[data-key=clear]')
   assert p.locator('.dots .filled').count()==0
   reactions=[]
   for i in range(6):
    for _ in range(4):hit('[data-key="0"]')
    reactions.append(p.get_attribute('.bunker','data-reaction'))
    if i==2:
     p.wait_for_timeout(460);shot('wrong')
   assert len(set(reactions))>=3 and reactions[2] in ['quit','meeting','math','patience']
   for k in '1234':hit('[data-key="'+k+'"]')
   assert 'twentieth' in p.inner_text('.reply')
  else:
   p.keyboard.type('998');p.keyboard.press('Delete');p.keyboard.type('15');p.keyboard.press('Backspace');p.keyboard.type('234')
   assert 'THAT' in p.inner_text('.reply')
  p.wait_for_timeout(2550);shot('open')
  assert E('visits')==1
  p.wait_for_selector('[data-do=report]')
  assert not errors,errors
  print(engine.name,w,'passed',flush=True)
  browser.close()
server.shutdown()
