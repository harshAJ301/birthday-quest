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
      ['Give the cat a biscuit','Confiscate the laptop','Lifetime supervision'].forEach((answer,i)=>responses19.courtAnswer(i,answer));
      responses19.courtComplete();
      responses19.control('camera');responses19.control('pointer');
      responses19.lit('camera');responses19.blown('Microphone');
      adventure.verdict()
    }""",endpoint)
    def press(action):
        target=page.locator('[data-do="'+action+'"]')
        target.tap() if mobile else target.click()
    press('letter')
    expected = ["Happyyyy Birthday Nisha.....!!!!", "Finally 19 huhh?? 😂",
                "I hope this year brings you lots of happiness and all the things you've been wishing for.....!!",
                "Keep smiling, take care of yourself and enjoy your dayyy!!",
                "And hopefully this stupid website made you laugh at least once.....😭😂",
                "Once again, Happyyyy Birthdayyyy!! :)"]
    page.wait_for_selector(".reading")
    assert page.locator(".reading h2,.reading .prose p").all_text_contents()==expected
    assert not page.is_visible(".theatre19")
    if case==0:
        assert page.evaluate("document.fonts.load('20px Kalam').then(f=>f.length===1)")
        assert page.evaluate("document.fonts.load('20px LetterEmoji','😂😭').then(f=>f.length===1)")
    press('question')
    choice=votes[case%4]
    page.get_by_text(choice,exact=True).click()
    press('feedback')
    value='' if case==1 else note
    page.fill('textarea',value)
    press('back')
    press('feedback')
    assert page.input_value('textarea')==value and not sent
    assert page.inner_text('#sharingNotice')=='Your answers and submitted feedback will be shared with the developer.'
    assert page.inner_text('[data-do=send]')=='Submit Feedback'
    assert page.inner_text('[data-do=skip]')=='Skip'
    assert 'Formspree' not in page.inner_text('.responseForm')
    assert not page.locator('.responseForm input').count()
    assert page.evaluate("document.querySelector('.volume').getBoundingClientRect().bottom <= document.querySelector('.responseForm').getBoundingClientRect().top")
    if case==4:
        press('skip')
    else:
        page.eval_on_selector('[data-do=send]', 'b=>{b.click();b.click()}')
        if case in (2,3):
            page.get_by_text('Retry',exact=True).wait_for()
            assert 'could not be confirmed' in page.inner_text('.delivery')
            assert page.input_value('textarea')==note
            press('send')
    page.wait_for_selector('[data-do=release]')
    if case==4:
        assert not sent
    press('release')
    page.wait_for_selector('.farewell')
    assert not errors,errors
    assert len(sent)==[1,1,2,2,0][case],sent
    for payload in sent:
        assert set(payload)=={'subject','message'}
        assert payload['subject']=='Birthday Adventure — New Response'
        body=payload['message']
        for i,answer in enumerate(['Give the cat a biscuit','Confiscate the laptop','Lifetime supervision'],1):
            assert f'Case {["One","Two","Three"][i-1]} selected verdict: {answer}' in body
        assert 'Courtroom completion status: Completed' in body and 'Appeal' not in body
        assert 'Selected answer: '+choice in body
        assert 'Control method: Camera, Manual' in body
        assert 'Candle blowing: Microphone' in body
        assert 'Lantern finale:' not in body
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
