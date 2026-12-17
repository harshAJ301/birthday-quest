"""Exercise all ten Court answers and the complete salary branch in Chromium and touch-emulated WebKit."""
import os, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
 for w,h,path in [(1366,768,[0,0,0]),(360,740,[1,1,1]),(844,390,[2,2,2]),(390,844,[3,0,0]),(1280,720,[3,1,2])]:
  engine=pw.webkit if w==360 else pw.chromium
  browser=engine.launch(executable_path=os.getenv(engine.name.upper()))
  p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=w<900)
  p.set_default_timeout(17000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda r:r.abort())
  p.goto(url)
  if w<900:p.tap('.continueMobile')
  p.keyboard.type('1234')
  p.wait_for_selector('.magistrate canvas')
  def shot(label):
   if os.getenv('SHOTS'):
    p.wait_for_timeout(600)
    p.screenshot(path=f'/tmp/c{w}{label}.jpg')
  def hit(sel):
   if w<900:p.tap(sel)
   else:p.click(sel)
  full=w==1280
  shot('intro')
  if not full:hit('.courtSkip')
  answers=[]
  for i,n in enumerate(path):
   sel=f'.rulings button:nth-child({n+1}):enabled'
   p.wait_for_selector(sel)
   shot(str(i))
   answers.append(p.inner_text(sel))
   hit(sel)
   assert p.inner_text('.testimony [role=status]') in [
    ['Excellent priorities. Save me a slice.',"Understandable. I'm still waiting for mine.","Oh... you're probably on the wrong website.",'Fair enough. Moving on.'],
    ['Exactly! Finally, a reasonable suggestion.','EXCUSE ME?!','Understandable. Unfortunately, the budget says otherwise.'],
    ['An award? For this?','Preventing future disasters. Excellent.','NISHAAAA!']
   ][i]
   if not full:hit('.courtSkip')
  p.wait_for_selector('[data-do=bake]',timeout=40000)
  shot('final')
  summary=p.evaluate("responses19.summary('')")
  for i,answer in enumerate(answers,1):assert f'Question {i} selected answer: {answer}' in summary
  assert 'Final Birthday Court verdict: Approved' in summary
  assert p.inner_text('.deed strong')=='APPROVED'
  hit('[data-do=bake]')
  p.wait_for_timeout(750)
  shot('after')
  p.get_by_text('Start Baking').wait_for()
  assert not errors,errors
  print('passed',w,path,flush=True)
  browser.close()
server.shutdown()
