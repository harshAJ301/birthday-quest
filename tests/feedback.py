"""Browser integration tests. All external requests are intercepted locally."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
endpoint = 'https://formspree.io/f/localtest'
note = "  Hello 🐈!\n\nA & B <cake> '₹' — 19%  \n"
votes = ['Surprisingly entertaining', 'Certified nonsense', 'I want my time back',
         'The developer needs supervision']


def exercise(browser, mobile, case):
    page = browser.new_page(is_mobile=mobile, has_touch=mobile, reduced_motion='reduce',
                            viewport=dict(width=390,height=844) if mobile else dict(width=1366,height=768))
    page.set_default_timeout(9000)
    sent, errors = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def intercept(route):
        if route.request.url.startswith(url):
            return route.continue_()
        if route.request.url != endpoint:
            return route.abort()
        sent.append(route.request.post_data_json)
        if case == 2 and len(sent) == 1:
            return route.abort()
        if case == 3 and len(sent) == 1:
            return route.fulfill(status=429, json={'error':'busy'})
        return route.fulfill(json={'ok':True}, headers={'Access-Control-Allow-Origin':'*'})

    page.route('**/*', intercept)
    page.add_init_script("localStorage.catShow='0'")
    page.goto(url)
    if mobile:
        page.tap('.continueMobile')
    page.evaluate("""url=>{
      birthdayContent.feedbackURL=url;
      responses19.control('camera');responses19.control('pointer');
      responses19.lit('camera');responses19.blown('Microphone');
      adventure.verdict()
    }""",endpoint)
    def press(action):
        target=page.locator('[data-do="'+action+'"]')
        target.tap() if mobile else target.click()
    press('letter')
    press('question')
    choice=votes[case%4]
    page.get_by_text(choice,exact=True).click()
    press('feedback')
    value='' if case==1 else note
    page.fill('textarea',value)
    press('back')
    press('feedback')
    assert page.input_value('textarea')==value and not sent
    late=case in (1,3)
    if late:
        page.check('#afterLantern')
    if case==4:
        press('skip')
    else:
        page.eval_on_selector('[data-do=send]', 'b=>{b.click();b.click()}')
        if case==2:
            page.get_by_text('Retry',exact=True).wait_for()
            assert page.input_value('textarea')==note
            press('send')
    page.wait_for_selector('[data-do=release]')
    if late or case==4:
        assert not sent
    press('release')
    page.wait_for_selector('.farewell')
    if case==3:
        page.get_by_text('Retry',exact=True).wait_for()
        press('retry')
    if late:
        page.get_by_text('Formspree accepted your response for email delivery.').wait_for()
    assert not errors,errors
    assert len(sent)==[1,1,2,2,0][case],sent
    for payload in sent:
        assert set(payload)=={'subject','message'}
        assert payload['subject']=='Birthday Adventure — New Response'
        body=payload['message']
        assert 'Selected answer: '+choice in body
        assert 'Control method: Camera, Manual' in body
        assert 'Candle blowing: Microphone' in body
        assert 'Lantern finale: '+('Completed' if late else 'Pending at submission') in body
        assert 'Submission date and time:' in body
        assert 'Written feedback skipped: '+('No' if value else 'Yes') in body
        assert '\nWritten Feedback\n'+(value or '(Skipped)')+'\n\nExperience Status' in body
    print('passed',mobile,case,flush=True)
    page.close()


with sync_playwright() as pw:
    for engine,mobile in [(pw.chromium,False),(pw.webkit,True)]:
        browser=engine.launch(executable_path=os.getenv(engine.name.upper()))
        for case in range(5):
            exercise(browser,mobile,case)
        browser.close()
server.shutdown()
