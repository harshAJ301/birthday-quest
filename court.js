window.birthdayCourt = function (desk, judge = {}, knock) {
  const intro = [
    ["neutral","adjust","Welcome to the Birthday Court."],
    ["side","inspect","Before we proceed, I'd like to clarify that I have absolutely no legal qualifications."],
    ["flat","still","The developer appointed me."],
    ["roll","sigh","Questionable decision, obviously."],
    ["approve","turn","Anyway, let's get this birthday approved."]
  ];
  const questions = [
    ["What's the most important thing about birthdays?", {
      "Cake": [["approve","nod","Excellent priorities. Save me a slice."]],
      "Gifts": [["fold","sigh","Understandable. I'm still waiting for mine."]],
      "Peace and quiet": [["side","inspect","Oh... you're probably on the wrong website."]],
      "Not answering stupid questions": [["flat","remove","Fair enough. Moving on."]]
    }],
    ["Who should be responsible for making the birthday cake?", {
      "The developer": [["approve","nod","Exactly! Finally, a reasonable suggestion."]],
      "The cat": [["shock","strike","EXCUSE ME?!"],["fold","sigh","I'm already working without a salary!"]],
      "Obviously not me": [["flat","inspect","Understandable. Unfortunately, the budget says otherwise."]]
    }],
    ["What should happen to the developer for making this website?", {
      "Give an award": [["side","adjust","An award? For this?"],["smug","inspect","Interesting decision."]],
      "Confiscate the laptop": [["approve","nod","Preventing future disasters. Excellent."]],
      "Make the developer pay the cat's salary": [["shock","jump","NISHAAAA!"],["clap","nod","Finally, someone understands!"],["laugh","cry","Justice still exists!"]]
    }]
  ];
  const review = [
    ["flat","inspect","Hmmmm..."],
    ["side","adjust","Very interesting."],
    ["smug","turn","Absolutely no idea what I'm doing."],
    ["neutral","stamp","Anyway..."]
  ];
  const outro = [
    ["shock","inspect","Oh."],
    ["side","turn","Apparently, nobody arranged the cake."],
    ["roll","sigh","Budget cuts. Obviously."],
    ["point","still","Looks like we're opening a bakery."],
    ["fold","adjust","And Nisha, please remind the developer about my salary."],
    ["approve","nod","Thank youuuu!"]
  ];
  desk.innerHTML = `
    <div class="bench">
      <div class="magistrate" aria-hidden="true">
        <div class="kitten"><div class="portrait"></div>
          <img class="specs" src="scenes/prop-glasses.webp" alt=""><i></i>
        </div>
        <img class="casebook" src="scenes/prop-folder.webp" alt="">
        <img class="pageTurn" src="scenes/prop-sheet.webp" alt="">
        <img class="hammer" src="scenes/gavel.webp" alt="">
        <img class="signet" src="scenes/stamp.webp" alt="">
      </div>
      <div class="testimony"><div role="status"></div>
        <button class="courtSkip">Skip dialogue</button>
      </div>
    </div>
    <div class="writ"></div>`;
  const find = selector => desk.querySelector(selector);
  const bench = find('.bench'), cat = find('.magistrate'), writ = find('.writ');
  const caption = find('[role=status]'), skip = find('.courtSkip');
  const seal = '<img class="courtSeal" src="scenes/justice.webp" alt="">';
  const title = '<div class="courtTitle">The Birthday Court</div>';
  let cancel;
  bench.hidden = !judge.visible;
  if (judge.visible) {
    cat.dataset.scene = 'court';
    function disable() {
      bench.hidden = true;
      cancel?.();
    }
    judge.show.addEventListener('change', disable, {once:true});
    desk.parentElement.addEventListener('courtclose',()=>judge.show.removeEventListener('change', disable),{once:true});
    judge.bank('court0');
  }
  function pose(face, action) {
    if (bench.hidden) return;
    cat.dataset.pose = face;
    cat.dataset.action = action;
    judge.act(find('.portrait'), face);
  }
  // A single judge stays on the bench between speeches, including silent waits.
  async function perform(lines) {
    if (bench.hidden) return;
    let cancelled = false, finish, strike;
    const interrupted = new Promise(resolve => { finish = resolve });
    cancel = () => {
      cancelled = true;
      judge.stopSound();
      finish();
    };
    skip.onclick = cancel;
    skip.hidden = false;
    for (const [face, action, text] of lines) {
      pose(face, action);
      caption.textContent = text;
      if (action === 'strike') strike = setTimeout(() => { if (judge.audible()) knock() }, 430);
      let timer;
      const reading = new Promise(resolve => {
        timer = setTimeout(resolve, Math.max(1250, text.length * 48));
      });
      await Promise.race([interrupted, Promise.all([reading, judge.speak(text)])]);
      clearTimeout(timer);
      clearTimeout(strike);
      if (cancelled) break;
    }
    cancel = skip.onclick = null;
    skip.hidden = true;
    caption.textContent = '';
    pose('neutral','still');
    return cancelled;
  }
  function page(html) {
    writ.innerHTML = '<div class="deed">'+html+'</div>';
    const section = desk.parentElement;
    section.scrollTop = 0;
    const target = find('.deed button');
    if (target) target.focus({preventScroll:true});
  }
  function question(index) {
    const [prompt, choices] = questions[index];
    if (!bench.hidden) judge.bank(index === 2 ? 'court2' : 'court1');
    page(title+'<small>Question '+['I','II','III'][index]+' of III</small><h2>'+prompt+'</h2>'+
      '<div class="rulings">'+Object.keys(choices).map(answer=>'<button>'+answer+'</button>').join('')+'</div>');
    const buttons = writ.querySelectorAll('button');
    for (const button of buttons) button.onclick = async () => {
      if (button.disabled) return;
      buttons.forEach(b=>b.disabled=true);
      button.classList.add('chosen');
      const answer = button.textContent;
      responses19.courtAnswer(index,answer);
      if (index < 2) {
        await perform(choices[answer]);
        question(index+1);
        return;
      }
      if (!bench.hidden) judge.bank('court3');
      const skipped = await perform([...choices[answer], ...review]);
      responses19.approved();
      page('<div class="courtTitle">THE BIRTHDAY COURT</div><small>OFFICIAL VERDICT · CHAPTER XIX</small>'+
        seal+'<div class="celebration">Birthday celebration:</div><strong>APPROVED</strong>'+
        '<em>All charges dismissed due to lack of interest.</em><div class="order"></div>');
      knock();
      if (!skipped) await perform(outro);
      find('.order').innerHTML = '<button data-do="bake">Fine. Let\'s Make a Cake.</button>';
      find('.order button').focus({preventScroll:true});
    };
  }
  page(seal+'<small>Chapter XIX</small><h1>The Birthday Court</h1><em>In session</em>');
  perform(intro).then(()=>question(0));
};
