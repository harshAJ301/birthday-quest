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
      const pending = fetch("voice/" + id + ".mp3?v=payroll", {
        signal: AbortSignal.timeout?.(10000),
      })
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
  let settleSpeech;
  function hush() {
    settleSpeech?.();
    settleSpeech = null;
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
  async function speak(text, take) {
    hush();
    if (!text || !audible()) return;
    const token = serial,
      a = adventure.audio,
      entry = take ?? window.catLines?.[text];
    const buffer = entry && (await bank(entry[0]));
    if (token !== serial || !audible()) return;
    if (buffer && a.state === "running") {
      const node = a.createBufferSource();
      const envelope = a.createGain(),
        release = a.createGain();
      const analyser = a.createAnalyser();
      source = { node, release };
      meter = analyser;
      analyser.fftSize = 512;
      node.buffer = buffer;
      // Leave headroom for game effects and soften only the edges of the take.
      const start = a.currentTime + 0.01,
        end = start + entry[2];
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(0.8, start + 0.005);
      envelope.gain.setValueAtTime(0.8, end - 0.055);
      envelope.gain.linearRampToValueAtTime(0, end - 0.001);
      node
        .connect(envelope)
        .connect(release)
        .connect(analyser)
        .connect(adventure.output);
      const finished = new Promise((resolve) => {
        settleSpeech = resolve;
      });
      const complete = settleSpeech;
      node.onended = () => {
        complete();
        node.disconnect();
        envelope.disconnect();
        release.disconnect();
        analyser.disconnect();
        if (source?.node === node) source = meter = null;
      };
      const offset = window.catOffset(entry[0], buffer);
      node.start(start, entry[1] + offset, entry[2]);
      return finished;
    }
    if (!scene && "speechSynthesis" in window) {
      const u = (utterance = new SpeechSynthesisUtterance(text));
      u.lang = "en-US";
      u.pitch = 1.15;
      u.rate = 1.08;
      u.voice =
        speechSynthesis
          .getVoices()
          .find((v) => v.localService && /^en[-_]/i.test(v.lang)) || null;
      const finished = new Promise((resolve) => {
        settleSpeech = resolve;
      });
      const complete = settleSpeech;
      u.onend = u.onerror = () => {
        complete();
        if (utterance === u) utterance = null;
      };
      speechSynthesis.speak(u);
      return finished;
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
  function stageEffect(action) {
    const a=adventure.audio;
    if(!audible()||!a||document.hidden||!["stamp","panic","complaint","resignation","search","pocket","mail","curtain"].includes(action))return;
    const length=Math.floor(a.sampleRate*(action==="curtain"?.48:.16)),buffer=a.createBuffer(1,length,a.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/length);
    const source=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain();
    filter.type="bandpass";filter.frequency.value=action==="stamp"?285:action==="curtain"?420:action==="panic"?1350:820;
    gain.gain.value=action==="stamp"?.55:action==="panic"?.045:.025;voices.add(source);source.onended=()=>voices.delete(source);source.buffer=buffer;source.connect(filter).connect(gain).connect(adventure.output);source.start();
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
    bar.dataset.side = ["court", "vote"].includes(area)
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
    early: true,
    mirror: Math.random() < 0.45,
    catchAt: pick([2, 3, 4, 5]),
    toppingAt: pick([1, 2, 3, Infinity]),
    finish: pick(["slice", "celebration"]),
  };
  const routines = {
    pin: ["peekIn", "side", "roll", "duck"],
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
    if (
      ["early", "decor", "finish"].includes(slot) &&
      // Leave room for certificate, interruption, review and post-credits.
      used.size >= 3
    )
      return;
    if (!claim(slot)) return;
    lastVisit = now();
    const extras = window.performances.early
      .filter(([, event]) => event === key || event === slot)
      .map(([pose, , text]) => [pose, text]);
    if (slot === "finish")
      extras.push(["fold", "One day, I'll get paid. Probably."]);
    const [pose, s] = pick(
        extras.length && Math.random() < 0.65 ? extras : choices,
      ),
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
    let spoken;
    later(450, () => {
      act(actor, pose, slow);
      line.style.visibility = "";
      layout();
      spoken = speak(s);
    });
    // A second acting beat lands on the punchline, within the same visit.
    later(450 + duration * 610, () =>
      act(actor, exitPose === pose ? "flat" : exitPose, slow),
    );
    later(
      450 + Math.max(3200, duration * 1000 + 440, s.length * 62),
      async () => {
        await spoken;
        if (quip.hidden || quip.dataset.visit !== slot) return;
        line.style.visibility = "hidden";
        quip.className = "quip " + exit;
        if (["scurry", "retreat"].includes(exit)) act(actor, "walk", slow);
        later(460, clear);
      },
    );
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
    if (key === "place" || key === "many") {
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
  }
  // Animate small regions of the atlas at 20 Hz. No work runs between visits.
  const poses =
    "neutral flat side palm laugh clap shake shock yawn roll fold smug approve walk point pull".split(
      " ",
    );
  let atlas;
  function act(host, name, light = false, courtPose = null) {
    const old = host.lastElementChild,
      c = document.createElement("canvas"),
      i = poses.indexOf(name);
    c.dataset.pose = name;
    c.width = c.height = host === actor ? 144 : 288;
    host.append(c);
    if (old) {
      c.animate([{ opacity: 0 }, { opacity: 1 }], reduced.matches ? 0 : 180);
      if ((courtPose || host === puppet || host.classList.contains("signer")) && !reduced.matches)
        old.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});
      else old.style.opacity = 0;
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
            ? (courtPose === "sleep" ? 0 : 6 * Math.sin(t * 9))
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
              i === 12
                ? 5 * Math.sin(t * 10) * Math.max(0, 1 - Math.abs(v - 81) / 18)
                : i === 5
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
        if (!still || courtPose || (host === puppet && scene))
          setTimeout(draw, light || slow || still ? 100 : 50);
      }
      draw();
    }
    if (atlas.naturalWidth) start();
    else atlas.addEventListener("load", start, { once: true });
  }
  // One actor stays mounted throughout the review, including the quiet form.
  let reviewStarted = false,
    reviewVisible = false,
    formPlayed = false;
  const stage = document.createElement("section");
  stage.className = "theatre19";
  stage.innerHTML = `
    <div class="company"><div class="player"><div class="puppet"></div><div class="props" aria-hidden="true"></div></div><p class="subtitle" aria-live="polite"></p></div>
    <nav><button class="volume19"></button></nav>`;
  const player = stage.querySelector(".player"),
    puppet = stage.querySelector(".puppet"),
    props = stage.querySelector(".props"),
    caption = stage.querySelector(".subtitle"),
    volumeButton = stage.querySelector(".volume19");
  const labels = {
    bill: "Electricity bill",
    resignation: "I resign",
    pocket: "I resign",
    complaint: "PAY THE CAT",
    form: "Complaint form",
    open: "Performance review",
    stamp: "APPROVED",
  };
  function prop(type, style = type, title = "") {
    const el = document.createElement("span");
    el.className = "item " + style;
    const img = new Image();
    img.alt = "";
    img.src =
      type === "calculator"
        ? "checkpoint/calculator.webp"
        : type === "stamp"
          ? "scenes/stamp.webp"
          : "scenes/prop-" + type + ".webp";
    el.append(img);
    if (title) {
      const b = document.createElement("b");
      b.textContent = title;
      el.append(b);
    }
    props.append(el);
    return el;
  }
  function gesture(pose, action) {
    player.classList.remove("pulling");
    player.dataset.action = action;
    player.dataset.pose = pose;
    act(puppet, pose);
    stageEffect(action);
    props.replaceChildren();
    if (["glasses", "slam", "open", "remove", "close"].includes(action)) {
      prop("folder");
      prop("glasses");
    }
    if (action === "folder") prop("folder");
    if (["cake", "steal", "exitCake", "inspectCake", "drop"].includes(action))
      prop("cake");
    if (
      [
        "search",
        "bill",
        "resignation",
        "pocket",
        "complaint",
        "scatter",
        "rain",
        "found",
      ].includes(action)
    )
      prop("pile");
    if (labels[action]) prop("sheet", "paper", labels[action]);
    if (action === "stamp") prop("stamp");
    if (action === "calculator") prop("calculator");
    if (["found", "mail", "rain", "dust", "closer", "deliver"].includes(action))
      prop("mail");
    if (["scatter", "rain", "drop", "search"].includes(action)) {
      for (let i = 0; i < 8; i++) {
        const paper = prop("sheet", "flying");
        paper.style.setProperty("--dx", (i % 2 ? 1 : -1) * (36 + i * 11) + "%");
        paper.style.setProperty(
          "--spin",
          (i % 2 ? 1 : -1) * (30 + i * 29) + "deg",
        );
        paper.style.animationDelay = i * 65 + "ms";
      }
    }
    if (action === "tear")
      props.insertAdjacentHTML("beforeend", '<i class="tear"></i>');
  }
  function refreshVolume() {
    volumeButton.textContent =
      adventure.sound && !mute.checked ? "Sound on" : "Sound off";
  }
  volumeButton.onclick = () => {
    const enable = !adventure.sound || mute.checked;
    if (enable && mute.checked) {
      mute.checked = false;
      mute.onchange();
    }
    adventure.unlock();
    adventure.sound = enable;
    refreshVolume();
  };
  function dismiss() {
    stage.remove();
    puppet.replaceChildren();
    props.replaceChildren();
    document.querySelector(".story")?.removeAttribute("inert");
  }
  function idle() {
    const desk = document.querySelector(".story .desk");
    if (!reviewVisible || !desk) {
      dismiss();
      return;
    }
    stage.className = "theatre19 resting";
    caption.textContent = "";
    gesture("neutral", "glasses");
    desk.prepend(stage);
    document.querySelector(".story").inert = false;
    desk.focus({ preventScroll: true });
  }
  function perform(key, done, visible, cues = window.performances[key]) {
    if (scene) return;
    zone("quiet");
    if (!visible) {
      done();
      return;
    }
    const controller = new AbortController(),
      signal = controller.signal;
    scene = stage;
    adventure.duck(true);
    document.body.append(stage);
    const story = document.querySelector(".story");
    if (story) story.inert = true;
    stage.className = "theatre19 " + key;
    stage.dataset.scene = key;
    if(key==='ending'){
      stage.classList.add('openStage');
      player.classList.remove('pulling');
    }
    stage.classList.toggle("textOnly", !visible);
    caption.textContent = "";

    refreshVolume();
    volumeButton.focus({ preventScroll: true });
    const wait = (ms) =>
      new Promise((resolve) => {
        const finish = () => {
          clearTimeout(timer);
          signal.removeEventListener("abort", finish);
          resolve();
        };
        const timer = setTimeout(finish, ms);
        signal.addEventListener("abort", finish, { once: true });
      });
    function finish() {
      if (signal.aborted) return;
      controller.abort();
      stopSound();
      stage
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.cancel());
      scene = null;
      adventure.duck(false);
      if (story) story.inert = false;
      if (!reviewVisible || key === "bye") dismiss();
      done();
    }
    const preload = (i) => {
      if (visible && cues[i] && window.catLines?.[cues[i][2]])
        void bank(window.catLines[cues[i][2]][0]);
    };
    async function play() {
      preload(0);
      for (const [i, [pose, action, text]] of cues.entries()) {
        if (signal.aborted) return;
        preload(i + 1);
        if (visible) gesture(pose, action);
        if (action === "offstage") {
          caption.textContent = "";
          await wait(600);
          if (signal.aborted) return;
        }
        caption.textContent = text;
        const duration = (window.catLines?.[text]?.[2] || Math.max(1.1,text.length/16)) * 1000;
        const reading = Math.max(940, duration, text.length * 42);
        await Promise.all([wait(reading), visible ? speak(text) : null]);
        if (signal.aborted) return;
        if (visible && action === "exitCake") {
          act(puppet, "walk");
          player.dataset.action = "walkingOut";
        }
        if (visible && action === "curtain") player.classList.add("pulling");
        await wait(
          {
            stare: 950,
            sigh: 650,
            scratch: 520,
            pocket: 400,
            leave: 420,
            exitCake: 850,
            peekExit: 850,
          }[action] || 145,
        );
        if (signal.aborted) return;
      }
      finish();
    }
    play().catch((error) => {
      console.error(error);
      finish();
    });
  }
  let signing = false;
  async function sign(host, imprint) {
    signing = claim("certificate");
    if (!signing) { imprint(); return; }
    const cat=host.querySelector(".signer"), pad=host.querySelector(".inkpad");
    const move=async (frames,duration)=>{
      if(!host.isConnected)return false;
      const motion=cat.animate(frames,{duration:reduced.matches?0:duration,fill:"forwards",easing:"ease-in-out"});
      try{await motion.finished}catch{return false}
      return host.isConnected
    };
    act(cat,"walk");pad.hidden=false;
    const rest="translate(0,0)", dip="translate(-6%,9%) rotate(-12deg)";
    if(!await move(["translate(150%,0)","translate(60%,-6%)",rest].map(transform=>({transform})),850))return;
    act(cat,"point");
    if(!await move([rest,dip,dip,rest].map(transform=>({transform})),700))return;
    const reach="translate(var(--reach),0) scale(.54)";
    if(!await move([rest,reach+" translateY(-4%)",reach+" translateY(10%) rotate(-12deg)"].map(transform=>({transform})),570))return;
    imprint();stageEffect("stamp");
    if(!await move([{transform:reach+" translateY(10%) rotate(-12deg)"},{transform:reach+" translateY(-4%)"},{transform:rest}],540))return;
    pad.hidden=true;
    act(cat,"approve");
    await move([{transform:rest},{transform:"rotate(-9deg)"},{transform:rest}],700)
  }
  function scratch(){
    stopSound();
    const a=adventure.audio;
    if(!a||!adventure.sound||document.hidden)return;
    const n=Math.floor(a.sampleRate*.43),buffer=a.createBuffer(1,n,a.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<n;i++){
      const u=i/n;
      data[i]=Math.sin(Math.PI*u)*(.4*Math.sin(960*u+175*Math.sin(8*u))+Math.random()-.5);
    }
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain();
    filter.type='bandpass';filter.frequency.setValueAtTime(2400,a.currentTime);
    filter.frequency.exponentialRampToValueAtTime(330,a.currentTime+.42);
    g.gain.value=.098;src.buffer=buffer;src.connect(filter).connect(g).connect(adventure.output);
    voices.add(src);src.onended=()=>voices.delete(src);src.start();
  }
  function intermission(done){
    const room=document.createElement('section');
    scene=room;room.className='almostEnd';zone('quiet');
    room.innerHTML=`<i></i><i></i><article>
      <h1>Wellllll..... that's it, I guess. 😂</h1>
      <p>Thank you for surviving the court, making your own birthday cake and somehow tolerating this entire stupid website. Hopefully, it wasn't a complete waste of your time.....😭😂</p>
      <p>Anywayssss, before you close this website, there's one last thing you should know.....</p>
      <strong>Wait.....</strong></article>
      <article hidden><h1>You didn't actually think that was everything, right?? 😭😂</h1>
      <p>The actual birthday wish is still left.....</p>
      <button>Okay, Continue.</button></article><button class="endVolume"></button>`;
    document.body.append(room);
    const [first,second]=room.querySelectorAll('article');
    const volume=room.querySelector('.endVolume'),next=second.querySelector('button');
    const sync=()=>volume.textContent=adventure.sound?'Sound on':'Sound off';
    sync();volume.onclick=()=>{adventure.toggle();sync()};
    next.onclick=async()=>{
      next.disabled=true;stopSound();
      if(!reduced.matches)await room.animate([{opacity:1},{opacity:0}],{duration:430,fill:'forwards'}).finished;
      room.remove();scene=null;done();
    };
    function invitation(){
      scene=room;room.hidden=false;room.scrollTop=0;second.hidden=false;
      sync();next.focus({preventScroll:true});
      if(!reduced.matches)second.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:510});
    }
    const start=performance.now(),brief=reduced.matches;
    let interrupted=false,lastChord=-3;
    function frame(now){
      const t=(now-start)/1000,cut=brief?10:13;
      const progress=x=>Math.max(0,Math.min(1,x));
      const angle=brief?0:progress(t/cut)-progress((t-cut-.55)/1.35);
      room.style.setProperty('--fold',String(.63*angle));
      if(t<cut&&t-lastChord>2.3){closingChord();lastChord=t}
      if(!interrupted&&t>=cut){interrupted=true;scratch()}
      for(const [i,node] of Array.from(first.children).entries()){
        node.style.opacity=brief?1:progress((t-[0,1.25,7.4,cut][i])*1.7);
      }
      if(t>=cut+1.92){
        room.style.setProperty('--fold','0');
        room.hidden=true;first.hidden=true;scene=null;
        perform('ending',invitation,claim('ending'));
        return;
      }
      requestAnimationFrame(frame);
    }
    frame(start);
  }
  function ending(done) {
    if (scene) return;
    slow = false;
    perform(
      "certificate",
      () => intermission(done),
      (signing || claim("certificate")) && show.checked,
    );
  }
  function review(render) {
    const ready = () => {
      render();
      idle();
    };
    if (reviewStarted) {
      ready();
      return;
    }
    reviewStarted = true;
    reviewVisible = claim("verdict");
    perform("review", ready, reviewVisible);
  }
  function reaction(i) {
    if (reviewVisible) perform("vote" + i, idle, true);
  }
  function form(render) {
    const ready = () => {
      render();
      idle();
    };
    if (formPlayed) {
      ready();
      return;
    }
    formPlayed = true;
    perform("form", ready, reviewVisible);
  }
  function goodbye(done, declined) {
    const visible = reviewVisible;
    reviewVisible = false;
    perform(
      "bye",
      () => {
        dismiss();
        done();
      },
      visible,
      declined ? [...window.performances.decline, ...window.performances.bye] : window.performances.bye,
    );
  }
  // Reuse the same rig, prop and mouth analyser as the earlier performances.
  async function encore(done){
    if(!claim('encore'))return done();
    const line="Website khatam ho gayi...\nMeri salary kab milegi?";
    const take=bank('encore');
    scene=stage;stage.className='theatre19 encore19';stage.dataset.scene='encore';
    caption.textContent='';document.body.append(stage);refreshVolume();
    gesture('walk','resign');
    const sheet=prop('sheet','paper','I resign');
    const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const move=async(el,a,b,ms)=>{
      if(!reduced.matches)await el.animate([{transform:a},{transform:b}],{duration:ms,fill:'forwards',easing:'ease-in-out'}).finished;
    };
    try{
      await move(player,'translateX(-72vw)','translateX(0)',1450);
      act(puppet,'neutral');
      await take;
      caption.textContent=line;
      const pose=setTimeout(()=>act(puppet,'fold'),1820);
      await Promise.all([pause(3980),speak(line,['encore',0,3.8])]);
      clearTimeout(pose);
      caption.textContent='';
      stage.querySelector('.company').append(sheet);
      sheet.classList.add('fallen19');
      await move(sheet,'translateY(-95%) rotate(-6deg)','translateY(0) rotate(15deg)',510);
      stageEffect('resignation');
      act(puppet,'walk');
      await move(player,'translateX(0)','translateX(72vw)',1570);
      await pause(450);
    }finally{
      sheet.remove();
      player.getAnimations().forEach(a=>a.cancel());
      stopSound();scene=null;dismiss();done();
    }
  }
  return {
    encore,
    judge() {
      zone("court");
      return { visible: claim("court"), show, act, speak, bank, stopSound, audible };
    },
    zone,
    say,
    reset,
    phase,
    fault,
    sign,
    ending,
    review,
    reaction,
    form,
    goodbye,
    quality: (v) => (slow = v),
    pin: (ok) => visit("pin", ok ? "right" : "wrong"),
    calibrated: () => say("mirror"),
  };
})();
