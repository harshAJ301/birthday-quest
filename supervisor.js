supervisor = (() => {
  const script = window.catScript || {};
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
    voices = new Set();
  let area = "pin",
    timers = [],
    slow = false,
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
      const pending = fetch("voice/" + id + ".mp3?v=comedy1")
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
      // Release interrupted syllables without a discontinuity at the speaker.
      const { node, release } = source;
      const t = node.context.currentTime;
      release.gain.setValueAtTime(1, t);
      release.gain.linearRampToValueAtTime(0, t + 0.012);
      node.stop(t + 0.013);
      source = meter = null;
    }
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
      const node = a.createBufferSource();
      const envelope = a.createGain(), release = a.createGain();
      const analyser = a.createAnalyser();
      source = { node, release };
      meter = analyser;
      analyser.fftSize = 512;
      node.buffer = buffer;
      // Leave headroom for game effects and soften only the edges of the take.
      const start = a.currentTime + 0.01, end = start + entry[2];
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(0.8, start + 0.005);
      envelope.gain.setValueAtTime(0.8, end - 0.055);
      envelope.gain.linearRampToValueAtTime(0, end - 0.001);
      node.connect(envelope).connect(release).connect(analyser).connect(adventure.output);
      node.onended = () => {
        node.disconnect();
        envelope.disconnect();
        release.disconnect();
        analyser.disconnect();
        if (source?.node === node) source = meter = null;
      };
      const offset = window.catOffset(entry[0], buffer);
      node.start(start, entry[1] + offset, entry[2]);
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
  function closingChord() {
    const a = adventure.audio;
    if (!adventure.sound || !a || document.hidden) return;
    const notes = [392, 294, 196];
    notes.forEach((f, i) => {
      const t = a.currentTime + i * 0.21,
        d = 0.86;
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.92, t + d);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.034, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(adventure.output);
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

    if (!quip.hidden) quip.hidden = true;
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
  function zone(a, keep = false) {
    if (!keep) clear();
    area = a;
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
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu.open = false;
  });
  document.addEventListener("visibilitychange", () => {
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
  // One ledger for the lifetime of this adventure. Only Replay Adventure
  // reloads the document. Bakery replay resets performance, never visits.
  const used = new Set(),
    pick = (a) => a[Math.floor(Math.random() * a.length)];
  const plan = {
    office: pick(["report", "appeal", "approve"]),
    early: Math.random() < 0.62,
    mirror: Math.random() < 0.45,
    catchAt: pick([2, 3, 4, 5]),
    toppingAt: pick([1, 2, 3, Infinity]),
    finish: pick(["slice", "celebration", "award"]),
  };
  const routines = {
    pin: ["peekIn", "side", "roll", "duck"],
    office: ["inspect", "fold", "palm", "retreat"],
    early: ["stroll", "walk", "laugh", "scurry"],
    decor: ["tiptoe", "neutral", "smug", "backAway"],
    finish: ["spring", "shock", "clap", "bow"],
    verdict: ["lean", "side", "point", "slip"],
  };
  function claim(slot) {
    if (!show.checked || document.hidden || used.size >= 7 || used.has(slot))
      return false;
    used.add(slot);
    return true;
  }
  let lastVisit = -Infinity;
  function visit(slot, key) {
    const choices = script[key];
    if (!choices || scene || area === "quiet" || used.has(slot) || !quip.hidden)
      return;
    if (
      ["early", "decor", "finish"].includes(slot) &&
      now() - lastVisit < 12000
    )
      return;
    if (!claim(slot)) return;
    lastVisit = now();
    const [pose, s] = pick(choices),
      [entrance, first, exitPose, exit] = routines[slot];
    const duration = window.catLines?.[s]?.[2] || 2.5;
    quip.hidden = false;
    quip.dataset.visit = slot;
    quip.className = "quip " + entrance;
    line.hidden = false;
    line.style.visibility = "hidden";
    line.textContent = s;
    line.setAttribute("aria-label", s + " Dismiss comment");
    if (window.catLines?.[s]) void bank(window.catLines[s][0]);
    layout();
    act(actor, first, slow);
    later(450, () => {
      act(actor, pose, slow);
      line.style.visibility = "";
      layout();
      speak(s);
    });
    // A second acting beat lands on the punchline, within the same visit.
    later(450 + duration * 610, () =>
      act(actor, exitPose === pose ? "flat" : exitPose, slow),
    );
    later(450 + Math.max(3200, duration * 1000 + 440, s.length * 62), () => {
      line.style.visibility = "hidden";
      quip.className = "quip " + exit;
      if (["scurry", "retreat"].includes(exit)) act(actor, "walk", slow);
      later(460, clear);
    });
  }
  let catches = 0,
    toppings = 0,
    errors = [],
    tracked = false;
  function reset() {
    catches = toppings = 0;
    errors = Array(6).fill(0);
    tracked = false;
  }
  reset();
  sync();
  function fault(i) {
    return ++errors[i];
  }
  function say(key) {
    if (["report", "appeal", "approve"].includes(key)) {
      if (key === plan.office || key === "approve") visit("office", key);
    } else if (key === "verdict") visit("verdict", key);
    else if (key === "place" || key === "many") {
      if (++toppings === plan.toppingAt || key === "many") visit("decor", key);
    } else if (plan.early) {
      if (key === "catch" && ++catches === plan.catchAt)
        visit("early", "catch");
      if (key === "wrongFood" || key === "miss") visit("early", key);
      if (key === "mirror" && plan.mirror) visit("early", key);
    }
  }
  function phase(s, i) {
    if (s === "transition") return;
    const carry =
      !quip.hidden &&
      ["active", "complete", "watch", "celebration"].includes(s) &&
      i !== 3;
    zone(s, carry);
    if (s === "lost" || s === "error") tracked = true;
    if (s === "complete" && i === 1) visit("decor", "cake");
    if (s === "complete" && i === 4 && plan.finish === "slice")
      visit("finish", "slice");
    if (s === "celebration" && plan.finish !== "award")
      visit("finish", !tracked && !errors.some(Boolean) ? "perfect" : "slice");
    if (s === "certificate") visit("finish", "award");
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
      wantsCat = show.checked;
    let cat = false;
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
    if (wantsCat) void bank(6);
    skip.onclick = finish;
    skip.focus();
    closingChord();
    function beat(p, s, where) {
      film.className = where + (cat ? "" : " textOnly");
      msg.textContent = s;
      if (cat) {
        act(star, p);
        speak(s);
      }
    }
    const endingLines = script.end || [
      ["side", "Wait... you're still here?"],
      ["shock", "Ohhh, the birthday wish!"],
      ["palm", "I knew we forgot something."],
      ["roll", "Give me a second. Very professional operation, this."],
    ];
    [2200, 3730, 5330, 6910].forEach((ms, i) =>
      at(ms, () => {
        if (i === 0) cat = wantsCat && claim("ending");
        beat(...endingLines[i], i ? "inside" : "peek");
      }),
    );
    at(9670, () => {
      if (cat) beat("walk", "", "cross");
    });
    at(10060, () => {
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
    zone,
    say,
    reset,
    phase,
    fault,
    ending,
    quality: (v) => (slow = v),
    pin: (ok) => visit("pin", ok ? "right" : "wrong"),
    calibrated: () => say("mirror"),
  };
})();
