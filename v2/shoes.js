// Заставка: гора туфель. Их можно хватать, таскать и швырять. Физика — matter.js (MIT).
// Добавить туфлю: положить webp в shoes/ и строку в shoes-data.js. Размер и количество — в build().
(function () {
  const root = document.documentElement, box = document.getElementById("shoes"), M = window.Matter; if (!box || !M) { root.classList.remove("sh-on"); return; }
  const { Engine, Body, Bodies, Composite, Constraint, Vertices, Query, Sleeping } = M, LAYERS = 3;
  box.innerHTML = '<canvas aria-label="A pile of toy shoes you can throw around"></canvas><p class="sh-hint">Grab a shoe and throw it</p><button class="sh-open" type="button">Open portfolio</button>';
  const cv = box.querySelector("canvas"), g = cv.getContext("2d"), hint = box.querySelector(".sh-hint"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let eng, items = [], walls = [], W, H, q, raf, last, acc = 0, live = false, grab = null, timers = [], sprites;

  // картинки с мягкой тенью по контуру, чтобы туфли отделялись друг от друга
  const load = () => sprites || (sprites = Promise.all(window.SHOES.map(([id, w, h, parts]) => new Promise((ok) => { const i = new Image(); i.onload = () => { const p = 26, c = document.createElement("canvas"); c.width = w + p * 2; c.height = h + p * 2; const x = c.getContext("2d"); x.shadowColor = "rgba(50, 8, 24, .42)"; x.shadowBlur = 20; x.drawImage(i, p, p); ok({ w, h, parts, c, p }); }; i.onerror = () => ok(null); i.src = "shoes/" + id + ".webp"; }))).then((a) => a.filter(Boolean)));

  function size() {
    W = box.clientWidth; H = box.clientHeight; q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q;
    if (!eng) return; Composite.remove(eng.world, walls); const o = { isStatic: true, friction: 1, restitution: .1 }, T = 600;
    walls = [Bodies.rectangle(W / 2, H + T / 2 - 8, W + T * 4, T, o), Bodies.rectangle(-T / 2, H / 2 - H, T, H * 8, o), Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 8, o), Bodies.rectangle(W / 2, -H * 2.5 - T / 2, W + T * 4, T, o)];
    Composite.add(eng.world, walls); items.forEach((b) => { Sleeping.set(b, false); if (b.position.x > W - 20 || b.position.y > H) Body.setPosition(b, { x: Math.min(b.position.x, W - 80), y: Math.min(b.position.y, H - 120) }); });
  }
  function shoe(s, k, flip, layer, x, y, a) {
    const cat = 2 << layer, f = flip ? -1 : 1, parts = s.parts.map((v) => { const pts = []; for (let i = 0; i < v.length; i += 2) pts.push({ x: v[i] * k * f, y: v[i + 1] * k }); Vertices.clockwiseSort(pts); const c = Vertices.centre(pts); return Bodies.fromVertices(c.x, c.y, [pts]); }).filter(Boolean);
    const b = Body.create({ parts, friction: .85, frictionStatic: 1.4, frictionAir: .008, restitution: .12, density: .001, sleepThreshold: 45 }); b.parts.forEach((p) => { p.collisionFilter = { category: cat, mask: cat | 1, group: 0 }; p.friction = .85; p.restitution = .12; });
    b.sp = { s, k, f, cx: b.position.x, cy: b.position.y }; b.layer = layer; Body.setPosition(b, { x, y }); Body.setAngle(b, a); return b;
  }
  async function build() {
    timers.forEach(clearTimeout); timers = []; items = []; grab = null; walls = []; eng = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 }); eng.gravity.y = 1.15; size();
    const sp = await load(); if (!live) return; const world = eng.world, side = Math.max(112, Math.min(230, Math.sqrt(W * H) * .178)), n = Math.round((W > H ? .72 : .66) * W * H / (side * side)), order = []; // side — размер туфли, n — сколько в одном слое
    for (let l = 0; l < LAYERS; l++) { let bag = []; for (let i = 0; i < n; i++) { if (!bag.length) bag = sp.slice().sort(() => Math.random() - .5); order.push([bag.pop(), l, i]); } }
    order.sort((a, b) => a[2] - b[2] || a[1] - b[1]);
    // пока туфли сыплются, их держат невидимые скаты: так складывается гора с вершиной. Потом скаты исчезают
    const top = Math.min(W * .3, side * 2.1), foot = W * .5, y1 = H * .16, y2 = H, L = Math.hypot(foot - top, y2 - y1) + H * .1, an = Math.atan2(y2 - y1, foot - top), T = 200;
    const guides = W < H ? [] : [1, -1].map((s) => Bodies.rectangle(W / 2 + s * ((top + foot) / 2 + Math.sin(an) * T / 2), (y1 + y2) / 2 - Math.cos(an) * T / 2, L, T, { isStatic: true, angle: s * an, friction: .2 })).concat([1, -1].map((s) => Bodies.rectangle(W / 2 + s * (top + T / 2), y1 - H * 2, T, H * 4, { isStatic: true, friction: 0 })));
    Composite.add(world, guides); const free = (eng.free = () => guides.splice(0).forEach((b) => Composite.remove(world, b)));
    const add = ([s, l, i]) => { const spread = Math.min(W * .3, side * 1.7) * (1 - i / n * .7), k = side * (.94 + Math.random() * .12) / Math.pow(s.w * s.h, .5); const b = shoe(s, k, Math.random() < .5, l, W / 2 + (Math.random() * 2 - 1) * spread, still ? H * .2 - i * side * .5 : -side * (.8 + Math.random()), (Math.random() - .5) * 1.6); Body.setAngularVelocity(b, (Math.random() - .5) * .08); items.push(b); Composite.add(world, b); };
    if (still) { order.forEach(add); for (let i = 0; i < 500; i++) Engine.update(eng, 1000 / 60); free(); }
    else { order.forEach((o, i) => timers.push(setTimeout(() => live && add(o), i * 42))), timers.push(setTimeout(free, order.length * 42 + 1500)); }
  }

  function draw() {
    g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = "high";
    for (const b of items.slice().sort((a, c) => (a.top || a.layer) - (c.top || c.layer))) { const { s, k, f, cx, cy } = b.sp, m = b === (grab && grab.b) ? 1.05 : 1, c = Math.cos(b.angle) * q * m, n = Math.sin(b.angle) * q * m; g.setTransform(c, n, -n, c, b.position.x * q, b.position.y * q); g.translate(-cx, -cy); g.scale(k * f, k); g.drawImage(s.c, -s.w / 2 - s.p, -s.h / 2 - s.p); }
  }
  function loop(t) {
    raf = requestAnimationFrame(loop); if (!eng) return; acc = Math.min(50, acc + (t - (last || t))); last = t;
    while (acc >= 1000 / 60) { acc -= 1000 / 60; Engine.update(eng, 1000 / 60); for (const b of items) { const v = Math.hypot(b.velocity.x, b.velocity.y), mx = 48; if (v > mx) Body.setVelocity(b, { x: b.velocity.x / v * mx, y: b.velocity.y / v * mx }); if (Math.abs(b.angularVelocity) > .35) Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * .35); } }
    draw();
  }

  /* ---------- схватить и бросить ---------- */
  let z = LAYERS; const at = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const under = (p, fat) => { const o = fat ? [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]] : [[0, 0]]; const s = items.slice().sort((a, c) => (c.top || c.layer) - (a.top || a.layer)); for (const [x, y] of o) for (const b of s) if (Query.point([b], { x: p.x + x, y: p.y + y }).length) return b; };
  const wake = () => items.forEach((b) => Sleeping.set(b, false));
  cv.addEventListener("pointerdown", (e) => {
    if (grab) return; const p = at(e), b = under(p, e.pointerType !== "mouse"); if (!b) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); wake(); b.top = ++z;
    const d = { x: p.x - b.position.x, y: p.y - b.position.y }, c = Constraint.create({ pointA: p, bodyB: b, pointB: d, length: 0, stiffness: .16, damping: .12 }); Composite.add(eng.world, c); grab = { b, c, id: e.pointerId, moved: 0, p }; cv.style.cursor = "grabbing"; hint.classList.add("gone"); if (eng.free) eng.free();
  });
  cv.addEventListener("pointermove", (e) => { const p = at(e); if (grab && grab.id === e.pointerId) { grab.moved += Math.hypot(p.x - grab.p.x, p.y - grab.p.y); grab.p = p; grab.c.pointA = p; Sleeping.set(grab.b, false); } else if (!grab && e.pointerType === "mouse") cv.style.cursor = under(p) ? "grab" : ""; });
  const drop = (e) => { if (!grab || grab.id !== e.pointerId) return; const { b, c, moved } = grab; Composite.remove(eng.world, c); if (moved < 6 && e.type === "pointerup") { Body.setVelocity(b, { x: (Math.random() - .5) * 8, y: -17 }); Body.setAngularVelocity(b, (Math.random() - .5) * .25); } wake(); grab = null; cv.style.cursor = ""; };
  cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);

  /* ---------- вход и выход ---------- */
  const others = [...document.body.children].filter((e) => e !== box && e.tagName !== "SCRIPT" && e.tagName !== "DIALOG");
  function open() { live = true; box.hidden = false; root.classList.add("sh-on", "lock"); others.forEach((e) => (e.inert = true)); box.classList.remove("bye"); hint.classList.remove("gone"); last = 0; acc = 0; build(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function leave() { if (!live) return; live = false; try { sessionStorage.setItem("shoes", "1"); } catch (e) {} timers.forEach(clearTimeout); others.forEach((e) => (e.inert = false)); root.classList.remove("lock"); box.classList.add("bye"); setTimeout(() => { if (live) return; cancelAnimationFrame(raf); eng = null; items = []; box.hidden = true; root.classList.remove("sh-on"); }, 750); }
  box.querySelector(".sh-open").onclick = leave;
  addEventListener("keydown", (e) => { if (live && e.key === "Escape") leave(); }); addEventListener("resize", () => live && size());
  document.addEventListener("click", (e) => { if (e.target.closest("[data-shoes]")) { e.preventDefault(); open(); } });
  if (root.classList.contains("sh-on")) open();
  window.__shoes = () => ({ ms: (() => { const t = performance.now(); for (let i = 0; i < 30; i++) Engine.update(eng, 1000 / 60); return ((performance.now() - t) / 30).toFixed(1); })(), n: items.length, top: Math.min(...items.map((b) => b.bounds.min.y)), out: items.filter((b) => b.position.x < -20 || b.position.x > W + 20 || b.position.y > H + 20).length, asleep: items.filter((b) => b.isSleeping).length, pos: items.map((b) => [b.position.x | 0, b.position.y | 0, b.layer, b.top || 0]) });
})();
