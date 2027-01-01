(() => {
  const fragment = new URLSearchParams(location.hash.slice(1));
  const portrait = fragment.get("photo");
  const album = fragment.get("album");
  const shared = /^[a-f0-9]{32}$/.test(portrait) ? "#photo=" + portrait +
    (/^[a-f0-9]{32}$/.test(album) ? "&album=" + album : "") : "";
  const film = fragment.has("film") && shared.includes("&album=");
  const live = "https://harshaj301.github.io/birthday-quest/" + (film ? "?v=cinema19" : "") + shared + (film ? "&film" : "");
  const mobile =
    (matchMedia("(pointer:coarse)").matches && !/Windows|CrOS/i.test(navigator.userAgent)) ||
    navigator.userAgentData?.mobile ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && navigator.platform === "MacIntel");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const $ = (s) => app.querySelector(s);
  const events = new AbortController(),
    on = (el, type, fn) =>
      el.addEventListener(type, fn, { signal: events.signal });
  let started = false, revealed = false, unlocked = false, previous = "";
  app.innerHTML = `<section class="chapter" aria-labelledby="chapterTitle">
    <div class="nightSilk" aria-hidden="true"></div>
    <div class="stardust" aria-hidden="true"></div>
    <div class="chapterText">
      <h1 id="chapterTitle"><span>The</span> Nineteenth Chapter</h1>
      <p>A little surprise awaits...</p>
    </div>
    <div class="stationery">
      <div class="envelopeBack"></div>
      <img class="flap" src="checkpoint/envelope.webp" alt="">
      <section class="invitation" hidden>
        <div class="engraved" aria-hidden="true"></div>
        <h2>A little secret before we begin.</h2>
        <div class="secretDigits" role="group" aria-label="Four-digit PIN">
          ${[1,2,3,4].map(i=>`<input type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]*" aria-label="Digit ${i} of 4">`).join("")}
        </div>
        <p class="reply" role="status"></p>
      </section>
      <img class="pocket" src="checkpoint/envelope.webp" alt="">
      <button class="breakSeal" aria-label="Open invitation">
        <img class="sash first" src="checkpoint/ribbon.webp" alt="">
        <img class="sash last" src="checkpoint/ribbon.webp" alt="">
        <img class="wax" src="checkpoint/ribbon.webp" alt="">
        <span>Open invitation</span>
      </button>
    </div>
  </section>
<dialog class="recommend" aria-labelledby="bigTitle"><div class="recommendBody">
<img width="640" height="428" alt="" class="laptop">
<h2 id="bigTitle" autofocus tabindex="-1">A Bigger Screen.<br>A Better Experience.</h2>
<p>An unreasonable amount of effort went into this website. At least give it a reasonably sized screen. 😂</p>
<p class="asideCopy">A laptop is highly recommended, but the choice is yours.</p>
<button class="copyLink">Copy Website Link</button>
<input hidden readonly aria-label="Website link" value="${live}">
<p class="copyStatus" role="status"></p>
<button class="continueMobile">Continue on Mobile</button></div></dialog>`;
  const room = $(".chapter"), popup = $(".recommend"), reply = $(".reply");
  const fields = [...app.querySelectorAll(".secretDigits input")];
  const seal = $(".breakSeal");
  function start() {
    started = true;
    room.classList.add("awake");

  }
  function audio(f, to, d, delay = 0, level = 0.06, type = "sine") {
    const a = adventure.audio;
    if (!adventure.sound || !a || !adventure.output) return;
    const t = a.currentTime + delay,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(adventure.output);
    o.start(t);
    o.stop(t + d);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
  async function copy() {
    let copied = false;
    try {
      await navigator.clipboard.writeText(live);
      copied = true;
    } catch {}
    const field = popup.querySelector("input");
    if (!copied) {
      field.hidden = false;
      field.focus();
      field.select();
      field.setSelectionRange(0, live.length);
      try {
        copied = document.execCommand("copy");
      } catch {}
    }
    field.hidden = copied;
    $(".copyStatus").textContent = copied
      ? "Link copied successfully."
      : "Select and copy the link above, or continue here.";
  }
  on($(".copyLink"), "click", copy);
  async function proceed() {
    if (started || popup.classList.contains("closing")) return;
    if (popup.open && !reduced && popup.animate) {
      popup.classList.add("closing");
      await popup.animate([{opacity:0,transform:"translateY(-8px) scale(.98)"}],
        {duration:240,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{});
    }
    if (popup.open) popup.close();
    start();
    $(".breakSeal").focus({ preventScroll: true });
  }
  on($(".continueMobile"), "click", proceed);
  on(popup, "close", () => {
    if (!started) proceed();
  });

  function scatter(count, burst) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("i");
      const petal = i % (burst ? 5 : 9) === 0;
      particle.className = petal ? "petal" : "dust";
      const random = Math.random;
      particle.style.left = (burst ? 50 : random() * 100) + "%";
      particle.style.top = (burst ? 56 : random() * 100) + "%";
      $(".stardust").append(particle);
      const duration = burst ? 1800 + random()*1900 : 6500 + random()*12000;
      const angle = random()*Math.PI*2;
      const dx = burst ? Math.cos(angle)*56 : random()*12-6;
      const dy = burst ? Math.sin(angle)*65 : petal ? 32 : -7;
      particle.animate([
        {opacity:0,transform:"translate(0,0) rotate(0)"},
        {opacity:petal?.86:.95,offset:.25},
        {opacity:0,transform:`translate(${dx}vw,${dy}vh) rotate(${petal?325:90}deg)`}
      ],{duration,delay:burst?random()*440:-random()*duration,iterations:burst?1:Infinity});
    }
  }
  scatter(mobile ? 30 : 53,false);
  function reveal() {
    if (revealed || !started || popup.open) return;
    revealed = true;
    adventure.preload("writ justice prop-sheet stamp supervisor prop-glasses prop-folder gavel");
    for(const name of ["doors","hall","props"]) new Image().src="tribunal/"+name+".webp";
    $(".invitation").hidden = false;
    room.classList.add("unsealed");
    seal.disabled = true;
    fields[0].focus({preventScroll:true});
    audio(523,523,.85,0,.035);
    audio(784,784,1,.16,.026);
  }
  on(seal,"click",reveal);
  if (window.visualViewport) {
    const adjustForKeyboard = () => {
      const view = window.visualViewport;
      const keyboard = revealed && !unlocked && view.height < innerHeight*.78;
      room.style.height = keyboard ? view.height+"px" : "";
      room.style.top = keyboard ? view.offsetTop+"px" : "";
      room.classList.toggle("typing",keyboard);
    };
    on(visualViewport,"resize",adjustForKeyboard);
    on(visualViewport,"scroll",adjustForKeyboard);
  }
  function wrong() {
    const choices = [
      "Not quite, birthday girl.",
      "A little more thinking, perhaps?",
      "The invitation remains dramatically unimpressed.",
      "Four numbers. Unlimited drama."
    ].filter(text=>text!==previous);
    previous = choices[Math.floor(Math.random()*choices.length)];
    reply.textContent = previous;
    if (!reduced) $(".secretDigits").animate(
      [0,-5,4,-3,2,0].map(x=>({transform:`translateX(${x}px)`})),320
    );
    audio(392,349,.45,0,.025);
    clearDigits();
  }
  function clearDigits() {
    fields.forEach(field=>field.value="");
    fields[0].focus({preventScroll:true});
  }
  function unlock() {
    unlocked = true;
    fields.forEach(field=>field.disabled=true);
    reply.textContent = "";
    room.classList.add("unlocked");
    scatter(58,true);
    [293.66,440,587.33,739.99,880].forEach((f,i)=>audio(f,f,1.85,i*.105,.032));
    // Use the original voice take and the shared once-per-journey PIN slot.
    window.catScript.right = [["shock","Oh, you got in? There goes my peaceful evening."]];
    supervisor.pin(true);
    const visitor = document.querySelector('#supervisor .quip');
    function followPaper() {
      const top = $(".invitation").getBoundingClientRect().top;
      visitor.style.setProperty("--paper-edge", top + "px");
    }
    if (visitor && !visitor.hidden) {
      followPaper();
      on(window,"resize",followPaper);
      const until = performance.now()+1800;
      function move(now) {
        if (events.signal.aborted) return;
        followPaper();
        if (now < until) requestAnimationFrame(move);
      }
      if (!reduced) requestAnimationFrame(move);
    }
    const duration = document.querySelector('.quip:not([hidden])') ? 4100 : reduced ? 400 : 2150;
    setTimeout(()=>room.classList.add("depart"),duration-360);
    setTimeout(()=>{
      events.abort();
      document.body.classList.remove("atVault");
      app.replaceChildren();
      if (fragment.has("feedback")) return adventure.directFeedback();
      if (film) return adventure.directFilm();
      if (fragment.has("after-certificate")) {
        history.replaceState(history.state, "", location.pathname + location.search + shared);
        app.inert = true;
        supervisor.ending(adventure.verdict);
        return;
      }
      adventure.court();
      if (!reduced) document.querySelector(".story.court")?.animate(
        [{opacity:0,filter:"sepia(.7)"},{opacity:1,filter:"none"}],550
      );
    },duration);
  }
  function enterDigits(start, text) {
    if (unlocked || popup.open || !started) return;
    const digits = text.replace(/[^0-9]/g,"");
    if (!digits) return;
    reveal();
    reply.textContent = "";
    if (digits.length >= 4) start = 0;
    for (const digit of digits.slice(0,4-start)) fields[start++].value=digit;
    audio(659,659,.17,0,.019);
    const empty = fields.find(field=>!field.value);
    if (empty) (fields[start] || empty).focus({preventScroll:true});
    else if (fields.map(field=>field.value).join("")==="1234") unlock();
    else wrong();
  }
  fields.forEach((field,index)=>{
    on(field,"focus",()=>field.select());
    on(field,"click",()=>field.select());
    on(field,"input",e=>{
      const value = e.data || field.value;
      field.value = "";
      enterDigits(index,value);
    });
    on(field,"paste",e=>{
      e.preventDefault();
      enterDigits(index,e.clipboardData.getData("text"));
    });
    on(field,"beforeinput",e=>{
      if (e.inputType==="deleteContentBackward" && !field.value && index) {
        e.preventDefault();
        fields[index-1].value="";
        fields[index-1].focus();
      }
    });
  });
  on(document,"keydown",e=>{
    if (!started || popup.open || unlocked || e.metaKey || e.ctrlKey || e.altKey) return;
    const index = fields.indexOf(e.target);
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) enterDigits(index<0 ? fields.findIndex(field=>!field.value) : index,e.key);
    } else if (revealed && (e.key==="Escape" || e.key==="Delete")) {
      e.preventDefault(); clearDigits();
    } else if (index>=0 && e.key==="Backspace") {
      e.preventDefault();
      const target = fields[index].value ? index : Math.max(0,index-1);
      fields[target].value="";
      fields[target].focus();
    } else if (index>=0 && ["ArrowLeft","ArrowRight"].includes(e.key)) {
      e.preventDefault();
      fields[index+(e.key==="ArrowLeft"?-1:1)]?.focus();
    }
  });
  let recommend = mobile;
  try {
    recommend = mobile && sessionStorage.getItem("bureauLaptop") !== "seen";
  } catch {}
  if (recommend && popup.showModal) {
    try {
      $(".laptop").src = "checkpoint/moonbook.webp";
      popup.showModal();
      try {
        sessionStorage.setItem("bureauLaptop", "seen");
      } catch {}
    } catch {
      start();
    }
  } else start();
})();
