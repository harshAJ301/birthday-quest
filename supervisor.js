// Each line pairs an acting direction with alternatives for one observed event.
supervisor = (() => {
  const script = {
    wrong:
      "side|It’s four digits, not JEE Advanced.|Take your time. We only have an entire year.",
    again:
      "palm|Impressive. Incorrect again.|The keypad is beginning to lose confidence in you.",
    first:
      "shock|Who leaked the password?|Suspiciously competent.|First try? I had a whole speech prepared.",
    in: "roll|Finally. I was considering retirement.|Against all expectations, we’re in.",
    report:
      "side|I’ve reviewed the evidence. It’s not looking good.|This investigation may take several years.",
    reject:
      "shake|Understandable. Moving on.|The department rarely makes mistakes.",
    appeal:
      "fold|Confidence is not a legal argument.|The paperwork is more mature than the applicant.",
    approve:
      "roll|Standards have clearly fallen.|Approved under extremely questionable circumstances.|The department apologizes to society.",
    camera:
      "neutral|Oh great. Now I can witness the disaster.|This should be interesting.",
    hand: "clap|Congratulations. Your hands work.|A groundbreaking scientific discovery.",
    cal: "approve|Suspiciously competent. Investigation required.|Clearly, the instructions were too easy.",
    recover:
      "neutral|Even the technology needs a moment.|Take your time. I’ll supervise from here.",
    miss: "point|The basket is right there.|Gravity is doing most of the work.|Interesting interpretation of collecting.",
    repeat:
      "palm|The floor has collected quite enough, thanks.|I’ll put the floor on payroll.",
    wrongFood:
      "laugh|Are we making a cake or dinner?|The recipe would like a word.",
    catch: "smug|Beginner’s luck. Obviously.|I see you’ve met the basket.",
    basket:
      "clap|The pantry survives another shift.|Nine ingredients. I counted twice.",
    clean:
      "approve|Clearly, the game was too easy.|I demand an independent investigation.|Fine. That was mildly impressive.",
    decorate:
      "fold|Please remember that people are supposed to eat this.|Artistic freedom was a dangerous decision.",
    place:
      "side|Interesting artistic decisions…|Look at you, pretending to be a professional.",
    many: "shock|Would you like some cake with those toppings?|The cake is requesting additional structural support.|Moderation has officially left the building.",
    cake: "approve|Unfortunately, that actually looks good.|I had prepared several insults. Now what?",
    fast: "side|Suspicious efficiency detected.|My break was supposed to last longer.",
    lit: "shock|Fire department officially on standby.|Please do not burn down my workplace.",
    wick: "shake|The candle is beginning to question its existence.|At this rate, we’ll need another birthday.",
    fire: "clap|Congratulations. Controlled fire has been achieved.|Human civilization advances once again.|I was expecting considerably more property damage.",
    out: "smug|Finally, a useful contribution.|Consider the fire department uninvited.",
    quick:
      "shock|Well. That was unnecessarily efficient.|The candles never stood a chance.",
    rival:
      "side|The candles put up quite a fight.|That rivalry was getting personal.",
    cut: "fold|This is why we have insurance.|Please keep all ten fingers.",
    slice:
      "smug|Surprisingly, nobody got injured.|The kitchen has survived another day.",
    precise:
      "approve|Fine. I’ll admit that was impressive.|Unfortunately, I have nothing to complain about.",
    party:
      "laugh|Against all expectations, you survived.|Property damage was surprisingly minimal.|I suppose congratulations are legally required.",
    award:
      "point|Qualifications these days mean absolutely nothing.|Please do not show this to an actual chef.|Gordon Ramsay has been warned.",
    perfect:
      "clap|No mistakes? That’s extremely inconvenient for my job.|I spent all this time preparing insults.|Fine. You win. Temporarily.|Fine. You’re competent. Don’t make it a habit.",
    idle: "yawn|Should I come back tomorrow?|Are we taking a commercial break?|The suspense is absolutely unbearable.|I’ll just sit here and reconsider my career choices.",
    v0: "side|Your standards are concerning.|I’ll file that under charitable donations.",
    v1: "approve|Finally, an accurate assessment.|At last, a qualified critic.",
    v2: "smug|Unfortunately, we don’t offer refunds.|I’d like my shift back too.",
    v3: "fold|I’ve been saying this for years.|Finally. Someone read my incident reports.",
  };
  const bar = document.createElement("aside");
  bar.id = "supervisor";
  bar.innerHTML =
    '<div class="quip" hidden><div class="actor"></div><button aria-live="polite" title="Dismiss comment"></button></div><details><summary aria-label="Assistant settings" title="Assistant settings"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg></summary><div><label><input type="checkbox"> Show assistant</label><label><input type="checkbox"> Mute cat voice and effects</label><label><input type="checkbox"> Website sound</label><button>Hide comment</button></div></details>';
  document.body.append(bar);
  const [show, mute, master] = bar.querySelectorAll("input"),
    menu = bar.querySelector("details"),
    quip = bar.firstChild,
    line = quip.lastChild,
    actor = quip.firstChild;
  master.checked = adventure.sound;
  master.onchange = () => {
    adventure.sound = master.checked;
  };
  show.checked = true;
  try {
    show.checked = localStorage.catShow !== "0";
    mute.checked = localStorage.catMute === "1";
  } catch {}
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    history = [],
    counts = new Map(),
    voices = new Set();
  let calibrationRuns = 0,
    kitchenAudio,
    area = "pin",
    group = "pin",
    priority = 0,
    next = 0,
    timers = [],
    attempts = 0,
    slow = false,
    last = 0,
    idleTimer,
    loss = 0,
    seen = false,
    errors = [],
    tracked = false,
    position,
    scene = null;
  const now = () => performance.now(),
    later = (ms, f) => timers.push(setTimeout(f, ms));
  // Cache only recently used banks. Each recording has a precise start and duration.
  const banks = new Map(),
    samples = new Float32Array(512);
  let serial = 0,
    source,
    meter,
    utterance;
  const audible = () =>
    show.checked && !mute.checked && adventure.sound && !document.hidden;
  function bank(id) {
    const a = adventure.audio;
    if (!a || !audible()) return Promise.resolve(null);
    if (!banks.has(id)) {
      const pending = fetch("voice/" + id + ".mp3")
        .then((r) => {
          if (!r.ok) throw Error("voice");
          return r.arrayBuffer();
        })
        .then((bytes) => a.decodeAudioData(bytes))
        .catch(() => {
          banks.delete(id);
          return null;
        });
      banks.set(id, pending);
      if (banks.size > 4) banks.delete(banks.keys().next().value);
    }
    return banks.get(id);
  }
  function hush() {
    serial++;
    if (source) {
      try {
        source.stop();
      } catch {}
      source.disconnect();
      source = null;
    }
    meter?.disconnect();
    meter = null;
    if (utterance) {
      speechSynthesis.cancel();
      utterance = null;
    }
  }
  async function speak(text) {
    hush();
    if (!text || !audible()) return;
    const token = serial,
      a = adventure.audio,
      entry = window.catLines?.[text];
    const buffer = entry && (await bank(entry[0]));
    if (token !== serial || !audible()) return;
    if (buffer && a.state === "running") {
      const node = (source = a.createBufferSource());
      node.buffer = buffer;
      meter = a.createAnalyser();
      meter.fftSize = 512;
      node.connect(meter).connect(adventure.output);
      node.onended = () => {
        if (source === node) {
          node.disconnect();
          meter.disconnect();
          source = meter = null;
        }
      };
      node.start(0, entry[1], entry[2]);
      return;
    }
    if ("speechSynthesis" in window) {
      const u = (utterance = new SpeechSynthesisUtterance(text));
      u.lang = "en-US";
      u.pitch = 1.15;
      u.rate = 1.08;
      u.voice =
        speechSynthesis
          .getVoices()
          .find((v) => v.localService && /^en[-_]/i.test(v.lang)) || null;
      u.onend = u.onerror = () => {
        if (utterance === u) utterance = null;
      };
      speechSynthesis.speak(u);
    }
  }
  function mouth() {
    if (!meter)
      return utterance && speechSynthesis.speaking
        ? 0.45 + 0.3 * Math.sin(now() / 58)
        : 0;
    meter.getFloatTimeDomainData(samples);
    let power = 0;
    for (const x of samples) power += x * x;
    return Math.min(1, Math.sqrt(power / samples.length) * 8);
  }
  function prime() {
    adventure.unlock();
    if (area === "pin") void bank(0);
  }
  for (const event of ["pointerdown", "touchend", "keydown", "click"])
    document.addEventListener(event, prime, { capture: true, passive: true });
  window.addEventListener("pagehide", hush);
  window.addEventListener("birthday-sound", () => {
    if (!adventure.sound) stopSound();
    master.checked = adventure.sound;
  });
  // Fit the visitor into unused scenery. Never resize the game or its camera.
  function layout() {
    document
      .querySelectorAll(".underCat")
      .forEach((el) => el.classList.remove("underCat"));
    if (bar.hidden) return;
    const front = document.querySelector(".front:not([hidden])"),
      story = document.querySelector(".story");
    const scope = story || front || document.body;
    const blocks = [];
    for (const el of scope.querySelectorAll(
      "button,input,textarea,summary,.dial,.dots,.reply,.keypanel,.factory-play,.factory-hand,.factory-actions,.factory-status,.stage,.gesture,.direction,.factory-help,.objective,.ingredients,progress,.paper,.letter h2,.question,.votes,.optional,.folder,.front:not(.award) article,.award article svg>rect:first-of-type,.admit,.factory-feedback,.factory-banner",
    )) {
      if (
        bar.contains(el) ||
        el.closest("[hidden]") ||
        getComputedStyle(el).visibility === "hidden"
      )
        continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.height) blocks.push(r);
    }
    const W = innerWidth,
      H = innerHeight;
    function fit(w, h, settings = false) {
      if (w > W - 8 || h > H - 8) return null;
      const xs = [6, W - w - 6],
        ys = [6, H - h - 6];
      for (const r of blocks) {
        xs.push(r.right + 6, r.left - w - 6);
        ys.push(r.bottom + 6, r.top - h - 6);
      }
      let best = null,
        score = Infinity;
      for (const x of xs)
        for (const y of ys) {
          if (x < 3 || y < 3 || x + w > W - 3 || y + h > H - 3) continue;
          const cost = settings
            ? W - x - w + y
            : (bar.dataset.side === "right" ? W - x - w : x) +
              0.48 * (H - y - h);
          if (
            cost >= score ||
            blocks.some(
              (r) =>
                x < r.right + 3 &&
                x + w > r.left - 3 &&
                y < r.bottom + 3 &&
                y + h > r.top - 3,
            )
          )
            continue;
          best = { x, y };
          score = cost;
        }
      return best;
    }
    const gear = fit(30, 30, true);
    menu.style.visibility = gear ? "visible" : "hidden";
    if (gear) {
      menu.style.left = gear.x + "px";
      menu.style.top = gear.y + "px";
      blocks.push({
        left: gear.x,
        top: gear.y,
        right: gear.x + 30,
        bottom: gear.y + 30,
      });
    }
    if (quip.hidden) return;
    quip.style.visibility = "hidden";
    for (const [size, width, stack] of [
      [142, 212, true],
      [116, 180, true],
      [100, 190, false],
      [80, 156, true],
      [64, 166, false],
      [52, 126, true],
      [46, 134, false],
      [42, 140, false],
      [38, 112, false],
      [68, 98, true],
      [48, 82, true],
      [32, 208, false],
      [30, 160, false],
      [0, 185, false],
      [0, 135, false],
    ]) {
      quip.style.setProperty("--cat", size + "px");
      quip.style.setProperty("--words", width + "px");
      quip.classList.toggle("stack", stack);
      quip.classList.toggle("compact", size <= 48 || width < 120);
      actor.hidden = !size;
      const r = quip.getBoundingClientRect(),
        spot = fit(r.width, r.height);
      if (!spot) continue;
      for (const title of scope.querySelectorAll(
        ".factory-head h1,.response,.exhibit,.intro h1",
      )) {
        const t = title.getBoundingClientRect();
        if (
          t.left < spot.x + r.width &&
          t.right > spot.x &&
          t.top < spot.y + r.height &&
          t.bottom > spot.y
        )
          title.classList.add("underCat");
      }
      quip.style.left = spot.x + "px";
      quip.style.top = spot.y + "px";
      quip.style.visibility = "visible";
      return;
    }
  }
  let pendingLayout = 0;
  function schedule() {
    if (!pendingLayout)
      pendingLayout = requestAnimationFrame(() => {
        pendingLayout = 0;
        layout();
      });
  }
  window.addEventListener("resize", schedule);
  document.addEventListener("scroll", schedule, true);
  // Ignore animated canvases and text updates. Recheck when controls change.
  new MutationObserver((records) => {
    if (
      records.some(
        (r) =>
          !bar.contains(r.target) &&
          [...r.addedNodes, ...r.removedNodes].some((n) => n.nodeType === 1),
      )
    )
      schedule();
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", schedule);
  function stopSound() {
    hush();
    for (const o of voices) {
      try {
        o.stop();
      } catch {}
    }
    voices.clear();
  }
  function sound(name) {
    const a = adventure.audio || kitchenAudio;
    if (!adventure.sound || !a || mute.checked || document.hidden) return;
    const notes =
      {
        enter: [310, 390],
        pop: [720],
        laugh: [620, 520, 620],
        palm: [108],
        shake: [300, 205],
        clap: [830, 830, 830],
        shock: [330, 660],
        roll: [290, 190],
        end: [392, 294, 196],
      }[name] || [];
    notes.forEach((f, i) => {
      const t =
          a.currentTime +
          i * (name === "clap" ? 0.48 : name === "end" ? 0.21 : 0.115),
        d = name === "end" ? 0.86 : name === "clap" ? 0.048 : 0.14;
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = name === "clap" ? "sawtooth" : "sine";
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(
        f * (name === "clap" ? 0.19 : 0.92),
        t + d,
      );
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.034, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(a.destination);
      voices.add(o);
      o.onended = () => {
        voices.delete(o);
        o.disconnect();
        g.disconnect();
      };
      o.start(t);
      o.stop(t + d);
    });
  }
  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    priority = 0;
    quip.hidden = true;
    document
      .querySelectorAll(".underCat")
      .forEach((el) => el.classList.remove("underCat"));
    line.textContent = "";
    actor.replaceChildren();
    stopSound();
  }
  function sync() {
    bar.dataset.side = ["office", "appeal", "approval", "vote"].includes(area)
      ? "right"
      : "left";
    bar.hidden = area === "quiet";
    schedule();
    bar.classList.toggle("off", !show.checked);
    menu.open = false;
  }
  function zone(a, g = a, keep = false) {
    if (!keep) clear();
    area = a;
    group = g;
    clearInterval(idleTimer);
    sync();
  }
  show.onchange = mute.onchange = () => {
    if (!show.checked) clear();
    if (mute.checked) stopSound();
    sync();
    try {
      localStorage.catShow = +show.checked;
      localStorage.catMute = +mute.checked;
    } catch {}
  };
  line.onclick = bar.querySelector("details button").onclick = () => {
    clear();
    menu.open = false;
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!menu.contains(e.target)) menu.open = false;
      activity();
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    activity();
    if (e.key === "Escape") menu.open = false;
  });
  document.addEventListener("visibilitychange", () => {
    activity();
    if (document.hidden) clear();
  });
  document.addEventListener(
    "click",
    () =>
      queueMicrotask(() => {
        if (!adventure.sound) stopSound();
      }),
    true,
  );
  function say(key, p = 1) {
    const t = now(),
      n = counts.get(group) || 0;
    if (
      !show.checked ||
      document.hidden ||
      area === "quiet" ||
      scene ||
      p < priority ||
      (p === 1 && (slow || t < next || n >= 3)) ||
      (n >= 5 && p < 3)
    )
      return;
    const [pose, ...lines] = script[key].split("|"),
      old = Math.min(...lines.map((x) => history.lastIndexOf(x))),
      pool = lines.filter((x) => history.lastIndexOf(x) === old),
      s = pool[Math.floor(Math.random() * pool.length)];
    clear();
    priority = p;
    history.push(s);
    counts.set(group, n + 1);
    next = t + 17000 + Math.random() * 5000;
    quip.hidden = false;
    quip.className = "quip arriving";
    line.hidden = false;
    line.style.visibility = "hidden";
    line.textContent = s;
    if (window.catLines?.[s]) void bank(window.catLines[s][0]);
    if (history.length % 4 === 0) quip.classList.add("peeking");
    layout();
    act(actor, quip.classList.contains("peeking") ? "side" : "walk", slow);
    sound("enter");
    later(430, () => {
      act(actor, pose, slow);
      line.hidden = false;
      line.textContent = s;
      line.setAttribute("aria-label", s + " Dismiss comment");
      line.style.visibility = "";
      layout();
      speak(s);
    });
    later(
      430 +
        Math.max(
          (window.catLines?.[s]?.[2] || 0) * 1000 + 300,
          Math.min(5300, 3100 + s.length * 28),
        ),
      () => {
        quip.className = "quip leaving";
        line.hidden = true;
        act(actor, "walk", slow);
        later(440, clear);
      },
    );
  }
  function activity() {
    last = now();
  }
  function motion(p) {
    if (
      !position ||
      Math.hypot(position.x - p.x, position.y - p.y) > 0.034 ||
      position.pressed !== p.pressed
    ) {
      position = p;
      activity();
    }
  }
  function reset() {
    calibrationRuns = 0;
    errors = Array(6).fill(0);
    loss = 0;
    seen = false;
    tracked = false;
    counts.clear();
    next = 0;
    slow = false;
  }
  reset();
  sync();
  function fault(i) {
    return ++errors[i];
  }
  function phase(s, i, age, resume) {
    const g = "game" + i;
    if (s === "transition") return;
    if (s === "watch" && i !== 3) {
      zone(s, g, area === "complete");
      return;
    }
    zone(s, g);
    if (s === "lost" || s === "error") {
      loss++;
      tracked = true;
    }
    if (s === "calibration") {
      seen = false;
      calibrationRuns++;
      if (calibrationRuns === 1 || loss >= 2)
        say(loss >= 2 ? "recover" : "camera", 2);
    }
    if (s === "active") {
      activity();
      position = null;
      if (i !== 3)
        idleTimer = setInterval(() => {
          if (!document.hidden && !menu.open && now() - last > 26000) {
            say("idle");
            activity();
          }
        }, 1500);
      if (resume && loss >= 2 && i !== 3) say("recover");
      if (!resume && [1, 4].includes(i)) say(i === 1 ? "decorate" : "cut", 2);
    }
    if (s === "complete") {
      // The wish stays quiet. A clean lighting result is acknowledged after the wish.
      if (i === 2) return;
      const key = [
        errors[0] ? "basket" : "clean",
        age < 13 ? "fast" : "cake",
        null,
        errors[3] >= 2
          ? "rival"
          : age < 5
            ? "quick"
            : !errors[2] && !tracked
              ? "fire"
              : "out",
        errors[4] || tracked ? "slice" : "precise",
      ][i];
      say(key, 3);
    }
    if (s === "celebration")
      say(!tracked && !errors.some(Boolean) ? "perfect" : "party", 3);
    if (s === "certificate") say("award", 3);
  }
  // Animate small regions of the atlas at 20 Hz. No work runs between visits.
  const poses =
    "neutral flat side palm laugh clap shake shock yawn roll fold smug approve walk point pull".split(
      " ",
    );
  let atlas;
  function act(host, name, light = false) {
    const old = host.lastElementChild,
      c = document.createElement("canvas"),
      i = poses.indexOf(name);
    c.dataset.pose = name;
    c.width = c.height = host === actor ? 144 : 288;
    host.append(c);
    if (old) {
      c.animate([{ opacity: 0 }, { opacity: 1 }], reduced.matches ? 0 : 180);
      old.style.opacity = 0;
      setTimeout(() => old.remove(), 190);
    }
    atlas ??= Object.assign(new Image(), { src: "scenes/supervisor.webp" });
    const ctx = c.getContext("2d");
    function start() {
      if (!c.isConnected || host.lastChild !== c) return;
      const w = atlas.width / 4,
        x = Math.round((i % 4) * w),
        y = Math.round(Math.floor(i / 4) * w),
        t0 = now();
      ctx.scale(c.width / 150, c.height / 150);
      function draw() {
        if (!c.isConnected || host.lastChild !== c) return;
        const still = reduced.matches,
          t = still ? 0 : (now() - t0) / 1000,
          b = Math.sin(t * 3),
          beat = Math.sin(t * 12),
          blink = Math.max(0, 1 - Math.abs(((t + 1.5) % 3) - 2.5) * 10);
        ctx.clearRect(0, 0, 150, 150);
        const nod =
          [0, 1, 2, 4, -3, 1, 1, -5, -3, -3, 1, -2, 3, 0, 0, 1][i] *
          Math.sin(Math.min(1, t * 2) * Math.PI);
        // Piecewise vertical mapping closes the eyelids without compressing the muzzle.
        const eye = [
          50, 52, 51, 56, 47, 43, 64, 46, 39, 45, 53, 46, 48, 52, 49, 49,
        ][i];
        const close = [3, 4, 6, 8, 15].includes(i) ? 0 : blink * 0.92;
        const jaw = [
          65, 65, 64, 67, 61, 57, 77, 61, 57, 61, 67, 62, 65, 66, 64, 60,
        ][i];
        const opening = mouth();
        const cuts = [
          0,
          eye - 22,
          eye - 10,
          eye + 10,
          eye + 22,
          jaw,
          jaw + 5,
          jaw + 15,
          82,
          110,
          150,
        ]
          .sort((a, b) => a - b)
          .filter((v, j, a) => !j || v > a[j - 1]);
        const Y = (v) =>
          v +
          (150 - v) * 0.009 * b +
          opening * 4 * Math.max(0, 1 - Math.abs(v - jaw - 5) / 6) +
          nod * Math.max(0, 1 - v / 110) +
          (v === eye - 10 ? 9 * close : v === eye + 10 ? -9 * close : 0);
        const head =
          i === 6
            ? 6 * Math.sin(t * 9)
            : i === 2
              ? 2 * b
              : i === 9
                ? 3 * Math.sin(t * 4)
                : 0;
        const bounce =
          i === 4
            ? 3 * beat
            : i === 13
              ? -Math.abs(beat) * 4
              : i === 15
                ? 2 * beat
                : 0;
        for (let j = 1; j < cuts.length; j++) {
          const a = cuts[j - 1],
            z = cuts[j],
            step = light || still ? 150 : 4;
          for (let v = a; v < z; v += step) {
            const h = Math.min(step, z - v),
              map = (q) => Y(a) + ((Y(z) - Y(a)) * (q - a)) / (z - a);
            const dx =
              head * Math.max(0, 1 - v / 95) +
              (v < 22
                ? (22 - v) * 0.12 * Math.sin(t * 8) * Math.max(0, b)
                : 0) +
              (i === 15 ? beat * 3 : 0);
            const paw =
              i === 5
                ? 8 *
                  (1 + Math.cos(t * 13)) *
                  0.5 *
                  Math.max(0, 1 - Math.abs(v - 88) / 22)
                : 0;
            const gaze =
              i === 9
                ? 3 * Math.sin(t * 5) * Math.max(0, 1 - Math.abs(v - eye) / 12)
                : 0;
            const tap =
              i === 10 ? Math.max(0, v - 125) * 0.11 * Math.sin(t * 15) : 0;
            const tail = 4 * b * Math.max(0, 1 - Math.abs(v - 96) / 30);
            const stride = i === 13 ? beat * Math.max(0, v - 110) * 0.19 : 0;
            const src = [0, 46, 67, 83, 106, 150],
              dst = [
                0,
                46 + stride + tap,
                67 - paw + gaze,
                83 + paw + gaze,
                106 + tail - stride,
                150 + tail,
              ];
            for (let k = 0; k < src.length - 1; k++)
              ctx.drawImage(
                atlas,
                x + (src[k] * w) / 150,
                y + (v * w) / 150,
                ((src[k + 1] - src[k]) * w) / 150,
                (h * w) / 150,
                dx + dst[k],
                map(v) + bounce,
                dst[k + 1] - dst[k] + 0.15,
                map(v + h) - map(v) + 0.23,
              );
          }
        }
        // Open the closed smiles at their individual muzzle landmarks. Open-mouth
        // poses already use the audio-driven jaw deformation above.
        const lips = [
          [77, 66],
          [78, 65],
          [84, 64],
          [76, 71],
          null,
          null,
          [78, 78],
          null,
          null,
          null,
          [79, 66],
          [83, 64],
          [87, 62],
        ][i];
        if (lips && opening > 0.08) {
          const [mx, my] = lips,
            x = mx + head * Math.max(0, 1 - my / 95),
            y = Y(my) + bounce;
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(1, opening);
          ctx.beginPath();
          ctx.moveTo(-5, 0);
          ctx.quadraticCurveTo(0, -1, 5, 0);
          ctx.bezierCurveTo(4, 7, -4, 7, -5, 0);
          ctx.fillStyle = "#431e1b";
          ctx.fill();
          ctx.clip();
          ctx.fillStyle = "#bf6563";
          ctx.beginPath();
          ctx.ellipse(0, 5, 3, 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (!still) setTimeout(draw, light || slow ? 100 : 50);
      }
      draw();
    }
    if (atlas.naturalWidth) start();
    else atlas.addEventListener("load", start, { once: true });
  }
  function ending(done) {
    if (scene) return;
    slow = false;
    zone("quiet");
    const film = (scene = document.createElement("section")),
      cat = show.checked;
    film.id = "credits19";
    film.setAttribute("role", "dialog");
    film.setAttribute("aria-label", "Closing credits");
    film.innerHTML =
      '<div class="velvet"></div><div class="titles"><small>EXPERIENCE COMPLETED</small><h1>THE END.</h1><p>Thank you for wasting your valuable time.</p><p>You may now return to your regularly scheduled nonsense.</p></div><div class="aside19" aria-live="polite"></div><div class="star19"></div><button>Skip Animation</button>';
    document.body.append(film);
    const star = film.querySelector(".star19"),
      msg = film.querySelector(".aside19"),
      skip = film.lastChild;
    let opened = false;
    const jobs = [],
      at = (ms, f) => jobs.push(setTimeout(f, ms));
    function reveal() {
      if (opened) return;
      opened = true;
      done();
      document.querySelector(".story")?.setAttribute("inert", "");
    }
    function finish() {
      jobs.forEach(clearTimeout);
      stopSound();
      film.remove();
      scene = null;
      reveal();
      const story = document.querySelector(".story");
      story?.removeAttribute("inert");
      story?.querySelector(".desk")?.focus({ preventScroll: true });
      document.removeEventListener("keydown", escape);
    }
    function escape(e) {
      if (e.key === "Escape") finish();
    }
    document.addEventListener("keydown", escape);
    const toggle = document.createElement("button");
    toggle.className = "filmSound";
    toggle.textContent = adventure.sound ? "Sound on" : "Sound off";
    toggle.onclick = () => adventure.toggle(toggle);
    film.append(toggle);
    if (cat) void bank(9);
    skip.onclick = finish;
    skip.focus();
    sound("end");
    function beat(p, s, where) {
      film.className = where + (cat ? "" : " textOnly");
      msg.textContent = s;
      if (cat) {
        act(star, p);
        speak(s);
      }
    }
    at(2700, () => beat("side", "Wait... you’re still here?", "peek"));
    at(4490, () => beat("flat", "Oh. You expected a birthday wish?", "inside"));
    at(6350, () => beat("shock", "The audacity.", "inside"));
    at(7560, () => beat("roll", "Fine. Give me a second.", "inside"));
    at(9070, () => {
      if (cat) beat("walk", "", "cross");
    });
    at(9880, () => {
      if (cat) beat("pull", "", "tug");
    });
    at(10450, () => {
      hush();
      reveal();
      film.className = cat ? "open" : "open textOnly";
      msg.textContent = "";
    });
    at(11600, finish);
  }
  return {
    audio: (a) => (kitchenAudio = a),
    zone,
    say,
    reset,
    phase,
    fault,
    motion,
    activity,
    ending,
    quality: (v) => (slow = v),
    pin: (ok) =>
      say(ok ? (attempts ? "in" : "first") : attempts++ ? "again" : "wrong", 3),
    hand: () => {
      if (!seen) {
        seen = true;
        later(1050, () => {
          if (area === "calibration") say("hand", 2);
        });
      }
    },
    calibrated: () => say(loss || calibrationRuns > 1 ? "hand" : "cal", 3),
    vote: (i) => {
      clear();
      if (i >= 0) say("v" + i, 3);
    },
  };
})();
