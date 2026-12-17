"""Exercise all nine rulings through the entrance. FULL=1 plays the interest branch in real time."""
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
 for w,h,n in [(1366,768,0),(390,844,1),(844,390,2),(360,740,0),(1280,720,2)]:
  if os.getenv('ONLY') and str(w) not in os.getenv('ONLY').split(','):continue
  engine=pw.webkit if w==360 else pw.chromium
  browser=engine.launch(executable_path=os.getenv(engine.name.upper()))
  p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=w<900)
  p.set_default_timeout(20000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text) if 'shader' in m.text.lower() and m.type=='warning' else None)
  p.route('https://**',lambda r:r.abort())
  p.goto(url)
  if w<900:p.tap('.continueMobile')
  p.keyboard.type('1234')
  p.wait_for_selector('.magistrate canvas')
  def shot(label):
   if os.getenv('SHOTS'):
    p.wait_for_timeout(590)
    p.screenshot(path=f'/tmp/trial{w}{label}.jpg',quality=90)
  def hit(sel):
   if w<900:p.tap(sel)
   else:p.click(sel)
  full=w==1280 and os.getenv('FULL')
  shot('door')
  if not full:hit('.courtSkip')
  answers=[]
  for i,case in enumerate(['One','Two','Three']):
   sel=f'.rulings button:nth-child({n+1})'
   p.wait_for_selector(sel,timeout=45000)
   shot(str(i))
   answers.append(p.inner_text(sel))
   lines=p.evaluate('([i,n])=>trialScript.cases[i][2][n][2].trim().split("\\n").map(l=>l.split(" ").slice(2).join(" "))',[i,n])
   p.evaluate('''()=>{window.log=[];const el=document.querySelector('.spoken');
     new MutationObserver(()=>window.log.push(el.textContent)).observe(el,{childList:true})}''')
   hit(sel)
   for j,line in enumerate(lines):
    p.wait_for_function('s=>window.log.includes(s)',arg=line)
    if not full:
     if j==0:shot('act'+str(i))
     if j<len(lines)-1 and p.inner_text('.spoken')==line:hit('.advanceLine')
   if not full:hit('.courtSkip')
  p.wait_for_selector('[data-do=bake]',timeout=50000)
  shot('final')
  summary=p.evaluate("responses19.summary('')")
  for case,answer in zip(['One','Two','Three'],answers):
   assert f'Case {case} selected verdict: {answer}' in summary,(answers,summary)
  assert 'Courtroom completion status: Completed' in summary
  assert p.inner_text('.record strong')=='APPROVED'
  hit('[data-do=bake]')
  p.get_by_text('Start Baking').wait_for()
  assert not errors,errors
  print('passed',w,n,flush=True)
  browser.close()
server.shutdown()
