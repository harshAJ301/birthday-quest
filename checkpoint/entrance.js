(() => {
  const live = "https://harshaj301.github.io/birthday-quest/";
  const mobile =
    matchMedia("(pointer:coarse)").matches ||
    navigator.userAgentData?.mobile ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && navigator.platform === "MacIntel");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const $ = (s) => app.querySelector(s);
  const events = new AbortController(),
    on = (el, type, fn) =>
      el.addEventListener(type, fn, { signal: events.signal });
  let code = "",
    fails = 0,
    opened = false,
    booting = false,
    started = false,
    previous = "",
    reactionTimer,
    bootTimers = [],
    look = 0;
  const catAttempt = Math.random() < 0.55 ? 1 : 2;
  app.innerHTML = `<section class="bunker" aria-labelledby="vaultTitle">
<div class="heading"><div class="eyebrow">Department of Excessive Security</div><h1 id="vaultTitle">The Birthday Vault</h1></div>
<div class="equipment">
<div class="mechanism" aria-hidden="true">
<div class="watcher"><img src="checkpoint/camera.webp" alt=""><i></i></div>
<div class="port"><div class="insideOffice"><span>CONFIDENTIAL</span></div>
<div class="door"><img class="face" src="checkpoint/door.webp" alt=""><div class="wheel"></div></div>
<div class="locks">${[0, 90, 180, 270].map((a, i) => '<span style="--a:' + a + "deg;--delay:" + (i * 145 + 200) + 'ms"><i></i></span>').join("")}</div></div>
<div class="receipt"><small>SECURITY DIVISION</small><strong></strong><span></span></div>
<img class="calculator" src="checkpoint/calculator.webp" alt="">
</div>
<section class="keypanel" aria-label="Vault controls">
<img class="beacon" src="checkpoint/light.webp" alt="">
<div class="plate"><i></i> ACCESS TERMINAL <span>V–019</span><i></i></div>
<div class="crt"><div class="readout"><span class="led"></span><b>System online</b><div class="eyes" aria-hidden="true"><i></i><i></i></div></div>
<h2>Enter your 4-digit PIN</h2><div class="dots" role="img">${"<i></i>".repeat(4)}</div></div>
<div class="dial" role="group" aria-label="Numeric keypad"></div>
<div class="slot"><span></span> AUTHORIZED PERSONNEL ONLY <span></span></div>
</section></div>
<div class="dispatch"><p class="reply" role="status" aria-live="polite"></p><button class="skipBoot" hidden>Skip intro</button></div>
<footer><span>Security budget <b>₹0</b></span><i></i><span>Threat level <b>Someone turning 19</b></span></footer>
</section>
<dialog class="recommend" aria-labelledby="bigTitle"><div class="recommendBody">
<div class="advisory">Bureau advisory &nbsp; / &nbsp; 019</div>
<img src="checkpoint/laptop.webp" alt="" class="laptop">
<h2 id="bigTitle">A Bigger Screen.<br>A Better Disaster.</h2>
<p>For the best experience, we recommend opening this website on a laptop or desktop computer.</p>
<p class="asideCopy">An unreasonable amount of effort went into this. At least give it a bigger screen.</p>
<button class="copyLink" autofocus>Copy Website Link</button>
<input hidden readonly aria-label="Website link" value="${live}">
<p class="copyStatus" role="status"></p>
<button class="continueMobile">Continue on Mobile Anyway</button></div></dialog>`;
  const room = $(".bunker"),
    popup = $(".recommend"),
    reply = $(".reply"),
    status = $(".readout b"),
    skip = $(".skipBoot"),
    dots = $(".dots");
  const body = document.body;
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
  function clunk(delay = 0) {
    audio(168, 42, 0.14, delay, 0.13, "triangle");
    audio(950, 180, 0.035, delay, 0.04, "square");
  }
  function paint() {
    [...dots.children].forEach((n, i) =>
      n.classList.toggle("filled", i < code.length),
    );
    dots.setAttribute("aria-label", code.length + " of 4 digits entered");
  }
  function ready() {
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    booting = false;
    skip.hidden = true;
    room.classList.remove("booting");
    status.textContent = "Vault locked";
    reply.textContent = "All this security. Four little numbers.";
  }
  function start() {
    if (started) return;
    started = true;
    paint();
    ready();
    if (reduced) return;
    booting = true;
    skip.hidden = false;
    room.classList.add("booting");
    status.textContent = "Starting up";
    reply.textContent = "Initializing unnecessarily expensive security…";
    bootTimers.push(
      setTimeout(() => {
        status.textContent = "Checking locks";
        reply.textContent =
          "Protecting absolutely nothing of national importance.";
      }, 1050),
      setTimeout(ready, 2430),
    );
  }
  on(skip, "click", ready);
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
      ? "Link copied. Please transfer this masterpiece responsibly."
      : "Select and copy the link above, or continue here.";
  }
  on($(".copyLink"), "click", copy);
  function proceed() {
    if (popup.open) popup.close();
    start();
    $(".dial button").focus({ preventScroll: true });
  }
  on($(".continueMobile"), "click", proceed);
  on(popup, "close", () => {
    if (!started) proceed();
  });
  const jokes = [
    [
      "avert",
      "Excellent password. Wrong universe.",
      "DENIED",
      "The camera needs a minute.",
    ],
    [
      "paper",
      "Access denied. The confidence was impressive, though.",
      "NICE TRY",
      "Filed under fiction.",
    ],
    [
      "alarm",
      "Four digits. Let’s not make this a documentary.",
      "FALSE ALARM",
      "Everybody go home.",
    ],
    [
      "squint",
      "The security system is beginning to feel overqualified.",
      "REJECTED",
      "Even the camera blinked.",
    ],
  ];
  const escalations = [
    [
      "math",
      "The bureau has sent emergency math support.",
      "BACKUP",
      "Batteries not included.",
    ],
    [
      "quit",
      "The camera has submitted its resignation.",
      "I QUIT",
      "Effective immediately.",
    ],
    [
      "meeting",
      "An emergency meeting has been called. It’s just the camera and a calculator.",
      "URGENT",
      "Bring snacks.",
    ],
    [
      "patience",
      "Patience remaining: 2%. Attempts remaining: unlimited.",
      "2%",
      "Running on cake fumes.",
    ],
  ];
  function wrong() {
    fails++;
    if (fails === catAttempt) supervisor.pin(false);
    const pool = (
      fails === 3 || (fails > 3 && fails % 2 === 1) ? escalations : jokes
    ).filter((j) => j[0] !== previous);
    const [kind, msg, stamp, note] =
      pool[Math.floor(Math.random() * pool.length)];
    previous = kind;
    room.dataset.reaction = kind;
    room.classList.add("denied");
    reply.textContent = msg;
    $(".receipt strong").textContent = stamp;
    $(".receipt span").textContent = note;
    status.textContent = kind === "patience" ? "Patience 2%" : "Access denied";
    audio(185, 75, 0.26, 0, 0.08, "triangle");
    if (kind === "alarm") {
      audio(540, 860, 0.21, 0.09, 0.05);
      audio(860, 440, 0.24, 0.3, 0.05);
    } else if (["paper", "quit", "patience"].includes(kind)) {
      for (let i = 0; i < 7; i++)
        audio(110, 72, 0.05, 0.12 + i * 0.043, 0.025, "square");
    } else audio(350, 98, 0.35, 0.16, 0.045);
    reactionTimer = setTimeout(() => {
      resetReaction();
      status.textContent = "Vault locked";
    }, 2200);
    code = "";
    paint();
  }
  function resetReaction() {
    clearTimeout(reactionTimer);
    room.classList.remove("denied");
    delete room.dataset.reaction;
  }
  function unlock() {
    opened = true;
    supervisor.pin(true);
    adventure.preload("office clock stamp");
    room.classList.add("granted");
    status.textContent = "Access granted";
    $(".crt h2").textContent = "Disengaging locks";
    reply.textContent =
      fails > 1
        ? "Finally. We were about to celebrate your twentieth birthday."
        : fails
          ? "There it is. The camera would like an apology."
          : "Wait. We installed all this security for THAT password?";
    $(".dial")
      .querySelectorAll("button")
      .forEach((b) => (b.disabled = true));
    [0, 0.2, 0.345, 0.49, 0.635].forEach(clunk);
    audio(54, 89, 1.55, 0.7, 0.14, "triangle");
    audio(230, 66, 1.3, 1, 0.038, "sawtooth");
    clunk(2.28);
    [392, 494, 587].forEach((f, i) =>
      audio(f, f, 0.4, 2.25 + i * 0.095, 0.055),
    );
    setTimeout(() => {
      $(".crt h2").textContent = "Security staff dismissed";
      room.classList.add("through");
    }, 2650);
    setTimeout(() => {
      events.abort();
      cancelAnimationFrame(look);
      body.classList.remove("atVault");
      app.replaceChildren();
      adventure.office();
      if (!reduced)
        app.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 320 });
    }, 3650);
  }
  function input(k) {
    if (opened || popup.open || !started) return;
    if (booting) ready();
    if (room.classList.contains("denied")) {
      resetReaction();
      void room.offsetWidth;
    }
    status.textContent = "Vault locked";
    reply.textContent = "All this security. Four little numbers.";
    const key = $('[data-key="' + k + '"]');
    key?.animate(
      [
        { transform: "translateY(4px)", filter: "brightness(1.24)" },
        { transform: "none" },
      ],
      { duration: reduced ? 0 : 155 },
    );
    clunk();
    code = k === "clear" ? "" : k === "back" ? code.slice(0, -1) : code + k;
    paint();
    if (code.length === 4) code === "1234" ? unlock() : wrong();
  }
  for (const k of [..."123456789", "clear", "0", "back"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.key = k;
    if (k === "back") {
      b.setAttribute("aria-label", "Backspace");
      b.innerHTML =
        '<svg width="27" height="21" viewBox="0 0 27 21" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 2h14v17H10L2 10.5Z"/><path d="m13 7 7 7m0-7-7 7"/></svg>';
    } else b.textContent = k === "clear" ? "Clear" : k;
    on(b, "click", () => input(k));
    $(".dial").append(b);
  }
  on(document, "keydown", (e) => {
    if (popup.open || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
    const key = /^\d$/.test(e.key)
      ? e.key
      : e.key === "Backspace"
        ? "back"
        : ["Delete", "Escape"].includes(e.key)
          ? "clear"
          : null;
    if (key) {
      e.preventDefault();
      input(key);
    }
  });
  on(document, "pointermove", (e) => {
    if (reduced || opened || look) return;
    look = requestAnimationFrame(() => {
      look = 0;
      const r = $(".watcher")?.getBoundingClientRect();
      if (!r) return;
      room.style.setProperty(
        "--turn",
        Math.max(-14, Math.min(18, (e.clientY - r.y) / 22 - 6)) + "deg",
      );
      room.style.setProperty(
        "--pan",
        Math.max(-18, Math.min(14, (e.clientX - r.x) / 36 - 14)) + "deg",
      );
    });
  });
  let recommend = mobile;
  try {
    recommend = mobile && sessionStorage.getItem("bureauLaptop") !== "seen";
  } catch {}
  if (recommend && popup.showModal) {
    try {
      popup.showModal();
      try {
        sessionStorage.setItem("bureauLaptop", "seen");
      } catch {}
    } catch {
      start();
    }
  } else start();
})();
