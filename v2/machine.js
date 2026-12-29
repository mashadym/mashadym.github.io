// Заставка: звуковая машинка DYM-11. 16 звуков, дорожка на 16 шагов, крутилки, запись с микрофона.
// Свои записи: положить файлы в v2/sounds/ и вписать сюда, например { aah: "sounds/aah.mp3" } — заменят синтезированные.
const SAMPLES = {};
(function () {
  const root = document.documentElement, box = document.getElementById("machine");
  const PADS = [
    ["aah", "Aah", "voice", "Q"], ["ooh", "Ooh", "voice", "W"], ["hey", "Hey", "voice", "E"], ["sha", "Sha", "voice", "R"],
    ["chord", "Chord", "keys", "T"], ["note", "Note", "keys", "Y"], ["bass", "Bass", "keys", "U"], ["bell", "Bell", "keys", "I"],
    ["thump", "Thump", "buttons", "A"], ["clack", "Clack", "buttons", "S"], ["tick", "Tick", "buttons", "D"], ["type", "Typing", "buttons", "F"],
    ["rain", "Rain", "outside", "G"], ["sea", "Sea", "outside", "H"], ["birds", "Birds", "outside", "J"], ["bike", "Bike", "outside", "K"]
  ].map(([id, name, group, key]) => ({ id, name, group, key, steps: new Array(16).fill(0) }));
  const by = (id) => PADS.find((p) => p.id === id), put = (id, str) => (by(id).steps = [...str].map((c) => +(c === "x")));
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  function starter() { PADS.forEach((p) => p.steps.fill(0)); put("thump", "x..x..x...x.x..."); put("clack", "....x.......x..x"); put("tick", "x.x.x.x.x.x.x.xx"); put("chord", "x.........x....."); put("bass", "x..x....x..x...."); put("sha", "............x..."); put("bike", "........x......."); }

  /* ---------- разметка ---------- */
  box.innerHTML = '<button class="mc-skip" type="button">Skip</button><div class="mc" role="group" aria-label="DYM-11, a small sound machine">' +
    '<div class="mc-name"><b>DYM-11</b><span>Sound machine<br>of Masha Dym</span></div>' +
    '<div class="mc-screen"><canvas class="mc-wave" aria-hidden="true"></canvas><b class="mc-pos">01.01</b><span class="mc-say" role="status">Press any pink button</span><i class="mc-bpm"></i><i class="mc-mode"></i></div>' +
    '<canvas class="mc-grill" aria-hidden="true"></canvas>' +
    '<div class="mc-knobs"></div><div class="mc-mid"><div class="mc-pads"></div><div class="mc-steps" role="group" aria-label="Steps"></div></div>' +
    '<div class="mc-side"><button data-a="play" class="k hot" type="button"><span>Play</span></button><button data-a="rec" class="k" type="button"><span>Rec</span></button><button data-a="mic" class="k" type="button"><span>Your voice</span></button><button data-a="mix" class="k pale" type="button"><span>Shuffle</span></button><button data-a="clear" class="k pale" type="button"><span>Clear</span></button><button data-a="open" class="k open" type="button"><span>Open portfolio</span></button></div></div>';
  const $ = (s) => box.querySelector(s), say = $(".mc-say"), pos = $(".mc-pos"), bpmEl = $(".mc-bpm"), modeEl = $(".mc-mode"), padsEl = $(".mc-pads"), stepsEl = $(".mc-steps");
  PADS.forEach((p, i) => {
    if (i % 4 === 0) padsEl.append(el("em", "g" + (i / 4), p.group));
    p.b = el("button", "pad " + p.group, "<span>" + p.name + "</span><kbd>" + p.key + "</kbd>"); p.b.type = "button"; p.b.style.setProperty("--n", i); padsEl.append(p.b);
    p.b.addEventListener("pointerdown", (e) => { e.preventDefault(); p.b.focus({ preventScroll: true }); hit(p); });
    p.b.addEventListener("click", (e) => { if (e.detail === 0) hit(p); }); // Enter и пробел
  });
  const stepB = [...Array(16)].map((_, i) => { const b = el("button", "st"); b.type = "button"; b.onclick = () => { sel.steps[i] ^= 1; if (sel.steps[i] && !on) hitSound(sel); paint(); }; stepsEl.append(b); return b; });
  let sel = PADS[8], on = false, rec = false, step = 0, micOn = false;
  function paint() {
    stepB.forEach((b, i) => { b.className = "st " + sel.group + (sel.steps[i] ? " on" : "") + (on && i === shown ? " now" : ""); b.setAttribute("aria-pressed", !!sel.steps[i]); b.setAttribute("aria-label", sel.name + ", step " + (i + 1)); });
    PADS.forEach((p) => { p.b.classList.toggle("sel", p === sel); p.b.classList.toggle("has", p.steps.some(Boolean)); });
    $('[data-a="play"]').classList.toggle("on", on); $('[data-a="play"] span').textContent = on ? "Stop" : "Play"; $('[data-a="rec"]').classList.toggle("on", rec); $('[data-a="mic"]').classList.toggle("on", micOn);
    bpmEl.textContent = Math.round(V.tempo) + " bpm"; modeEl.textContent = micOn ? "mic" : rec ? "rec" : on ? "loop" : "";
  }

  /* ---------- крутилки ---------- */
  const V = { volume: 80, tempo: 96, tone: 100, echo: 18 };
  const KN = [["volume", "Volume", 0, 100], ["tempo", "Tempo", 60, 170], ["tone", "Tone", 0, 100], ["echo", "Echo", 0, 100]];
  KN.forEach(([k, name, lo, hi]) => {
    const w = el("div", "kn", "<span>" + name + "</span>"), d = el("div", "dial " + k, "<i></i>"); d.tabIndex = 0; d.setAttribute("role", "slider"); d.setAttribute("aria-label", name); d.setAttribute("aria-valuemin", lo); d.setAttribute("aria-valuemax", hi); w.append(d); $(".mc-knobs").append(w);
    const set = (v, talk) => { V[k] = Math.max(lo, Math.min(hi, v)); d.style.setProperty("--a", -135 + (V[k] - lo) / (hi - lo) * 270 + "deg"); d.setAttribute("aria-valuenow", Math.round(V[k])); knobs(); if (talk) { say.textContent = name + " " + Math.round(V[k]); paint(); } };
    let y = 0, v0 = 0;
    d.addEventListener("pointerdown", (e) => { d.setPointerCapture(e.pointerId); y = e.clientY - e.clientX; v0 = V[k]; e.preventDefault(); d.focus({ preventScroll: true }); });
    d.addEventListener("pointermove", (e) => { if (d.hasPointerCapture(e.pointerId)) set(v0 + (y - (e.clientY - e.clientX)) * (hi - lo) / 190, true); });
    d.addEventListener("wheel", (e) => { e.preventDefault(); set(V[k] - Math.sign(e.deltaY) * (hi - lo) / 40, true); }, { passive: false });
    d.addEventListener("keydown", (e) => { const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); set(V[k] + s * (hi - lo) / 20, true); } });
    KN[k] = set;
  });

  /* ---------- звук ---------- */
  let ac, out, lp, dl, fb, an, noiseB; const buf = {};
  function audio() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); lp = ac.createBiquadFilter(); lp.type = "lowpass"; dl = ac.createDelay(1.5); fb = ac.createGain(); const wet = ac.createGain(), cp = ac.createDynamicsCompressor(); an = ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .72;
      out.connect(lp); lp.connect(cp); lp.connect(wet); wet.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(cp); audio.wet = wet; const m = ac.createGain(); cp.connect(m); m.connect(an); an.connect(ac.destination); audio.master = m;
      noiseB = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      Object.entries(SAMPLES).forEach(([id, u]) => fetch(u).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((b) => (buf[id] = b)).catch(() => {}));
      knobs();
    }
    if (ac.state !== "running") ac.resume();
    return ac;
  }
  function knobs() { if (!ac) return; const t = ac.currentTime; audio.master.gain.setTargetAtTime(Math.pow(V.volume / 100, 1.6) * 1.1, t, .02); lp.frequency.setTargetAtTime(180 * Math.pow(100, V.tone / 100), t, .02); audio.wet.gain.setTargetAtTime(V.echo / 100 * .75, t, .02); fb.gain.setTargetAtTime(.18 + V.echo / 100 * .5, t, .02); dl.delayTime.setTargetAtTime(60 / V.tempo * .75, t, .05); }
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to || out); return g; };
  const env = (p, t, a, pk, d, end) => { p.setValueAtTime(.0001, t); p.linearRampToValueAtTime(pk, t + a); p.exponentialRampToValueAtTime(end || .0001, t + a + d); };
  function osc(type, f, t, len, to) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + len); return o; }
  function noise(t, len, type, f, q, to) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseB; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; s.connect(b); b.connect(to); s.start(t, Math.random() * 2); s.stop(t + len); return b; }
  // голос-заготовка: источник + три форманты, которые двигаются от гласной к гласной
  const F = { a: [820, 1250, 2700], o: [420, 780, 2500], u: [320, 720, 2400], e: [520, 1950, 2650], i: [300, 2300, 3000], m: [250, 1000, 2100] };
  function vox(t, f0, f1, from, to, len, v) {
    const g = gain(0), o = ac.createOscillator(), vb = ac.createOscillator(), va = ac.createGain(); env(g.gain, t, .035, v, len); o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + len * .8); vb.frequency.value = 5.4; va.gain.value = f0 * .012; vb.connect(va); va.connect(o.frequency);
    F[from].forEach((f, i) => { const b = ac.createBiquadFilter(); b.type = "bandpass"; b.Q.value = [7, 10, 12][i]; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(F[to][i], t + Math.min(.22, len * .5)); const h = ac.createGain(); h.gain.value = [1.5, .95, .45][i]; o.connect(b); b.connect(h); h.connect(g); });
    [o, vb].forEach((x) => { x.start(t); x.stop(t + len + .1); });
  }
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12), penta = [69, 72, 74, 76, 79, 81]; let mel = 0;
  function ep(n, t, len, v) { const g = gain(0); env(g.gain, t, .004, v, len); const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(); c.frequency.value = hz(n); m.frequency.value = hz(n) * 2; mg.gain.setValueAtTime(hz(n) * 1.4, t); mg.gain.exponentialRampToValueAtTime(1, t + len * .5); m.connect(mg); mg.connect(c.frequency); c.connect(g); [c, m].forEach((x) => { x.start(t); x.stop(t + len + .1); }); }
  const S = {
    aah: (t) => vox(t, 233, 220, "a", "a", .75, .5), ooh: (t) => vox(t, 294, 277, "u", "o", .7, .6),
    hey: (t) => { const g = gain(0); env(g.gain, t, .01, .1, .08); noise(t, .1, "bandpass", 1500, 1, g); vox(t + .04, 262, 330, "e", "i", .38, .55); },
    sha: (t) => { const g = gain(0); env(g.gain, t, .05, .22, .13); noise(t, .2, "bandpass", 3600, 1.6, g); vox(t + .13, 247, 208, "a", "a", .4, .5); },
    chord: (t) => [57, 60, 64, 67, 71].forEach((n, i) => ep(n, t + i * .009, 1.5, .1)), note: (t) => ep(penta[mel++ * 2 % penta.length], t, .8, .2),
    bass: (t) => { const g = gain(0), f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(120, t + .3); f.connect(g); env(g.gain, t, .005, .5, .42); osc("sawtooth", 55, t, .5, f); osc("sine", 55, t, .5, g); },
    bell: (t) => [1, 2.76, 5.4].forEach((r, i) => { const g = gain(0); env(g.gain, t, .002, .16 / (i + 1), 1.4 / (i + 1)); osc("sine", 880 * r, t, 1.6, g); }),
    thump: (t) => { const g = gain(0); env(g.gain, t, .002, 1, .3); const o = osc("sine", 150, t, .4, g); o.frequency.exponentialRampToValueAtTime(43, t + .11); },
    clack: (t) => { const g = gain(0); env(g.gain, t, .001, .5, .13); noise(t, .16, "bandpass", 1900, .8, g); const h = gain(0); env(h.gain, t, .001, .35, .07); osc("triangle", 330, t, .1, h); },
    tick: (t) => { const g = gain(0); env(g.gain, t, .001, .2, .035); noise(t, .06, "highpass", 7500, .7, g); },
    type: (t) => [0, .07, .16].forEach((d, i) => { const g = gain(0); env(g.gain, t + d, .001, .34 - i * .06, .03); noise(t + d, .05, "bandpass", 2400 + i * 500, 2.4, g); const h = gain(0); env(h.gain, t + d, .001, .2, .04); osc("square", 170 + i * 25, t + d, .06, h); }),
    rain: (t) => { const g = gain(0); env(g.gain, t, .25, .1, 1.7); noise(t, 2, "highpass", 2600, .4, g); for (let i = 0; i < 26; i++) { const d = t + Math.random() * 1.7, h = gain(0); env(h.gain, d, .001, .05 + Math.random() * .09, .02); osc("sine", 1500 + Math.random() * 3200, d, .04, h); } },
    sea: (t) => { const g = gain(0); env(g.gain, t, .9, .42, 1.5); const b = noise(t, 2.5, "lowpass", 260, .4, g); b.frequency.linearRampToValueAtTime(1500, t + .95); b.frequency.linearRampToValueAtTime(240, t + 2.4); },
    birds: (t) => { let d = t; for (let i = 0; i < 6; i++) { const g = gain(0), f = 2600 + Math.random() * 1500, l = .05 + Math.random() * .08; env(g.gain, d, .012, .1, l); const o = osc("sine", f, d, l + .05, g); o.frequency.linearRampToValueAtTime(f * (Math.random() < .5 ? 1.35 : .72), d + l); d += l + .03 + Math.random() * .12; } },
    bike: (t) => { let d = t, s = .022; for (let i = 0; i < 24; i++) { const g = gain(0); env(g.gain, d, .001, .2 * (1 - i / 30), .012); noise(d, .02, "bandpass", 4200, 5, g); d += s; s *= 1.055; } }
  };
  function sound(p, t) { if (buf[p.id]) { const s = ac.createBufferSource(); s.buffer = buf[p.id]; s.connect(gain(.95)); s.start(t); } else S[p.id](t); }
  const flash = (p) => { p.b.classList.remove("lit"); void p.b.offsetWidth; p.b.classList.add("lit"); };
  function hitSound(p) { audio(); sound(p, ac.currentTime + .005); flash(p); }
  function hit(p) {
    if (micOn) return; sel = p; hitSound(p); say.textContent = p.name + (buf[p.id] && p.own ? ", you" : "");
    if (rec && on) { const d = 60 / V.tempo / 4, i = Math.round((ac.currentTime - t0) / d); p.steps[((i % 16) + 16) % 16] = 1; }
    paint();
  }

  /* ---------- дорожка ---------- */
  let next = 0, timer, t0 = 0, shown = -1; const queue = [];
  function sched() { while (next < ac.currentTime + .12) { const d = 60 / V.tempo / 4, at = next + (step % 2 ? d * .12 : 0); if (step === 0) t0 = next; PADS.forEach((p) => p.steps[step] && sound(p, at)); queue.push([step, at]); next += d; step = (step + 1) % 16; } }
  function play(v) { audio(); on = v; clearInterval(timer); queue.length = 0; if (on) { step = 0; next = t0 = ac.currentTime + .06; timer = setInterval(sched, 25); sched(); say.textContent = "Add steps below"; } else { shown = -1; pos.textContent = "01.01"; say.textContent = "Stopped"; } paint(); }
  function shuffle() {
    const R = (id, p, base) => (by(id).steps = [...Array(16)].map((_, i) => +(base && base.includes(i) || Math.random() < p(i)))); const beat = (i) => i % 4 === 0, even = (i) => i % 2 === 0;
    PADS.forEach((p) => p.steps.fill(0)); R("thump", (i) => beat(i) ? .55 : .12, [0]); R("clack", () => .06, [4, 12]); R("tick", (i) => even(i) ? .85 : .2); R("bass", (i) => even(i) ? .4 : .1, [0]); R("note", (i) => even(i) ? .3 : .08);
    const one = (g, n) => { for (let i = 0; i < n; i++) { const a = PADS.filter((p) => p.group === g); a[Math.random() * 4 | 0].steps[(Math.random() * 8 | 0) * 2] = 1; } }; one("voice", 3); one("outside", 1); by("chord").steps[Math.random() < .5 ? 0 : 8] = 1;
    if (!on) play(true); say.textContent = "New mix"; paint();
  }

  /* ---------- голос посетителя: остаётся в браузере, никуда не уходит ---------- */
  let mr;
  async function mic() {
    if (micOn) { mr && mr.state === "recording" && mr.stop(); return; }
    if (sel.group !== "voice") sel = by("aah"); const p = sel; audio(); if (on) play(false);
    let st; try { say.textContent = "Allow the microphone"; st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } }); } catch (e) { say.textContent = "No microphone, sorry"; return; }
    micOn = true; paint(); say.textContent = "Say something now"; const ch = []; mr = new MediaRecorder(st); mr.ondataavailable = (e) => ch.push(e.data);
    mr.onstop = async () => {
      st.getTracks().forEach((t) => t.stop()); micOn = false;
      try { const b = await ac.decodeAudioData(await new Blob(ch, { type: mr.mimeType }).arrayBuffer()), d = b.getChannelData(0); let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x)); if (pk < .01) throw 0; let a = 0, z = d.length - 1; while (Math.abs(d[a]) < pk * .08) a++; while (Math.abs(d[z]) < pk * .05) z--; a = Math.max(0, a - 400); const n = ac.createBuffer(1, Math.max(1, z - a), b.sampleRate), q = n.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = d[a + i] / pk * .85; buf[p.id] = n; p.own = true; p.b.classList.add("own"); hitSound(p); say.textContent = "Your voice is on " + p.name; } catch (e) { say.textContent = "Too quiet, try again"; } paint();
    };
    mr.start(); setTimeout(() => mr.state === "recording" && mr.stop(), 2200);
  }

  /* ---------- дисплей и динамик ---------- */
  const wave = $(".mc-wave"), grill = $(".mc-grill"); let raf, wd, fd;
  function fit(c) { const q = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * q), h = Math.round(c.clientHeight * q); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [c.getContext("2d"), w, h, q]; }
  function draw() {
    raf = requestAnimationFrame(draw);
    if (on) { while (queue.length && queue[0][1] <= ac.currentTime) { shown = queue.shift()[0]; pos.textContent = "0" + (Math.floor(shown / 4) + 1) + ".0" + (shown % 4 + 1); PADS.forEach((p) => p.steps[shown] && flash(p)); paint(); } }
    if (an && !wd) { wd = new Uint8Array(an.fftSize); fd = new Uint8Array(an.frequencyBinCount); } if (an) { an.getByteTimeDomainData(wd); an.getByteFrequencyData(fd); }
    { const [g, w, h, q] = fit(wave); g.clearRect(0, 0, w, h); const n = Math.floor(w / (7 * q)); g.fillStyle = "#d9ec5a"; for (let i = 0; i < n; i++) { let v = 0; if (wd) { const k = Math.floor(wd.length / n); for (let j = 0; j < k; j++) v = Math.max(v, Math.abs(wd[i * k + j] - 128) / 128); } const y = Math.max(2 * q, v * h * .92); g.globalAlpha = v > .02 ? 1 : .35; g.fillRect(i * 7 * q, (h - y) / 2, 4 * q, y); } g.globalAlpha = 1; }
    { const [g, w, h, q] = fit(grill); g.clearRect(0, 0, w, h); const s = Math.max(9 * q, w / 17), nx = Math.floor(w / s), ny = Math.floor(h / s), ox = (w - (nx - 1) * s) / 2, oy = (h - (ny - 1) * s) / 2, mx = Math.hypot(nx, ny) / 2; g.fillStyle = "#2b1e35"; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const r = Math.hypot(i - (nx - 1) / 2, j - (ny - 1) / 2) / mx, v = fd ? fd[2 + Math.floor(r * 70)] / 255 : 0; g.beginPath(); g.arc(ox + i * s, oy + j * s, s * (.17 + v * .27), 0, 7); g.fill(); } }
  }

  /* ---------- вход и выход ---------- */
  const others = [...document.body.children].filter((e) => e !== box && e.tagName !== "SCRIPT" && e.tagName !== "DIALOG"); let live = false;
  function openBox() { live = true; box.hidden = false; root.classList.add("mc-on", "lock"); others.forEach((e) => (e.inert = true)); box.classList.remove("bye"); cancelAnimationFrame(raf); draw(); paint(); }
  function leave() {
    if (!live) return; live = false; try { sessionStorage.setItem("machine", "1"); } catch (e) {} if (on) play(false); if (mr && mr.state === "recording") mr.stop();
    if (ac) { audio.master.gain.setTargetAtTime(0, ac.currentTime, .12); setTimeout(() => !live && ac.suspend(), 700); }
    others.forEach((e) => (e.inert = false)); root.classList.remove("lock"); box.classList.add("bye"); setTimeout(() => { if (live) return; cancelAnimationFrame(raf); box.hidden = true; root.classList.remove("mc-on"); }, 750);
  }
  const act = { play: () => play(!on), rec: () => { rec = !rec; if (rec && !on) play(true); say.textContent = rec ? "Play the pads, I remember" : "Rec off"; paint(); }, mic, mix: shuffle, clear: () => { PADS.forEach((p) => p.steps.fill(0)); say.textContent = "All clear"; paint(); }, open: leave };
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) act[b.dataset.a](); }); $(".mc-skip").onclick = leave;
  addEventListener("keydown", (e) => { if (!live || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "Escape") return leave(); if (e.repeat) return; const p = PADS.find((x) => "Key" + x.key === e.code); if (p) { hit(p); p.b.classList.add("down"); setTimeout(() => p.b.classList.remove("down"), 110); } else if (e.code === "Space" && !e.target.closest("button")) { e.preventDefault(); act.play(); } });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-machine]")) { e.preventDefault(); if (ac) { ac.resume(); knobs(); } openBox(); } });
  KN.forEach(([k]) => KN[k](V[k])); starter(); paint(); if (root.classList.contains("mc-on")) openBox();
})();
