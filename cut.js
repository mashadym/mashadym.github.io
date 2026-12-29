// Заставка-игра на главной: 7 кликов режут огурец, из кружочков складывается имя, потом открывается сайт.
// Слово и цвета — в начале файла. Показывается при входе на сайт и при обновлении страницы, не при переходах внутри сайта.
(function () {
  const root = document.documentElement, box = document.getElementById("cut");
  if (!box || !root.classList.contains("cut-on")) return;
  const ROWS = ["MASHA", "DYM"], LET = ROWS.join("").split(""), CUTS = LET.length - 1;
  const C = { line: "#33233d", cloth: "#d9bfe0", cloth2: "#e6d3eb", wood: "#f0bf7d", wood2: "#e2a55e", wood3: "#c98745", skin: "#f8cfb2", skin2: "#eba988", nail: "#e8433f",
    green: "#4c9a45", green2: "#73bb58", green3: "#2f7440", flesh: "#e4f2b4", flesh2: "#c6e08a", seed: "#fbffe6", steel: "#dfe6ee", steel2: "#a9b6c6", sleeve: "#ffd84d", sleeve2: "#f3b52c", cuff: "#fff" };
  const cv = box.querySelector("canvas"), g = cv.getContext("2d"), tip = box.querySelector(".cut-tip"), bar = box.querySelector(".cut-bar");
  const others = [...document.body.children].filter((e) => e !== box && e.tagName !== "SCRIPT");
  others.forEach((e) => (e.inert = true));
  for (let i = 0; i < CUTS; i++) bar.appendChild(document.createElement("i"));

  const W = 236, H = 252, T = 15, R = 19, CX = W / 2, X0 = 46, CY = 84; // размеры сцены в «пикселях игры»
  let vw, vh, px, k, ox, oy, n = 0, last = -9, end = 0, done = false, raf, slide = 0, now = 0;
  const slices = [], bits = [];
  function size() {
    vw = box.clientWidth; vh = box.clientHeight;
    const u = Math.min(vw / W, (vh - 84) / H); // сколько экранных px в одном игровом
    px = Math.max(1.6, u * .62);               // размер «пикселя» на экране
    cv.width = Math.ceil(vw / px); cv.height = Math.ceil(vh / px);
    cv.style.width = cv.width * px + "px"; cv.style.height = cv.height * px + "px";
    k = u / px; ox = (vw / px - W * k) / 2; oy = Math.max(0, ((vh - 84) / px - H * k) / 2) + 26 * k;
  }
  const slot = (i) => { const r = i < ROWS[0].length ? 0 : 1, w = ROWS[r].length, j = r ? i - ROWS[0].length : i; return [CX + (j - (w - 1) / 2) * 41, 139 + r * 41.5]; };
  const clamp = (v) => Math.max(0, Math.min(1, v)), out = (v) => 1 - Math.pow(1 - clamp(v), 3);
  const back = (v) => { v = clamp(v) - 1; return v * v * (2.4 * v + 1.4) + 1; };

  function cut() {
    if (n >= CUTS) return;
    const t = performance.now() / 1000;
    slices.push({ i: n, t: t + .06, x: X0 - T / 2, y: CY });
    n++; last = t; bar.children[n - 1].className = "on";
    for (let q = 0; q < 9; q++) bits.push({ t, x: X0, y: CY + (Math.random() - .5) * 26, a: Math.PI * (.6 + Math.random() * .8), v: 30 + Math.random() * 55, c: Math.random() < .5 ? C.green2 : C.flesh });
    const l = CUTS - n;
    tip.textContent = l ? (l === 1 ? "One more!" : ["Chop!", "Nice!", "Keep going!"][n % 3] + " " + l + " to go") : "Bon appétit!";
    if (!l) { end = t; slices.push({ i: CUTS, t: t + .38, x: X0 + T / 2, y: CY }); setTimeout(close, 2300); }
  }
  function close() {
    if (done) return; done = true;
    try { sessionStorage.setItem("cut", "1"); } catch (e) {}
    others.forEach((e) => (e.inert = false));
    root.classList.remove("cut-lock"); box.classList.add("bye");
    setTimeout(() => { cancelAnimationFrame(raf); root.classList.remove("cut-on"); box.remove(); }, 750);
  }

  function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  function paint(f, lw) { if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = C.line; g.stroke(); } }
  function ell(x, y, a, b) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); }

  function board() {
    g.fillStyle = "rgba(70,30,90,.22)"; rr(6, 51, W - 8, 170, 16); g.fill();
    rr(4, 44, W - 8, 172, 15); paint(C.wood3, 2.4);
    g.save(); rr(5.2, 45.2, W - 10.4, 163, 14); g.clip(); g.fillStyle = C.wood; g.fillRect(0, 40, W, 180);
    g.strokeStyle = C.wood2; g.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) { g.beginPath(); const y = 56 + i * 18.5; g.moveTo(-4, y); g.bezierCurveTo(60, y - 5 + (i % 3) * 4, 150, y + 6 - (i % 2) * 7, W + 6, y - 1); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(16, 47.5, W - 60, 2.4); g.restore();
    rr(W - 25, 172, 11, 26, 5.5); paint(C.cloth, 2); // прорезь-ручка
  }
  function disc(x, y, sx, s, ch, shadow) {
    if (shadow) { g.fillStyle = "rgba(110,55,15,.28)"; ell(x + 1.5, y + 3.5, R * s, R * s * .97); g.fill(); }
    g.save(); g.translate(x, y); g.scale(Math.max(.16, sx) * s, s);
    ell(0, 0, R, R); paint(C.green, 2.2); ell(0, 0, R - 3, R - 3); paint(C.flesh2); ell(0, 0, R - 4.6, R - 4.6); paint(C.flesh);
    for (let q = 0; q < 9; q++) { const a = q * Math.PI * 2 / 9 + .3; g.save(); g.rotate(a); ell(11.4, 0, 2, .95); paint(C.seed); g.restore(); }
    if (ch) { g.fillStyle = C.line; g.font = "700 19px 'Libre Caslon Text', Georgia, serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(ch, 0, 6.8); }
    g.restore();
  }
  function cucumber() {
    if (end && now > end + .38) return;
    const x = X0 + slide, len = (LET.length - n) * T + (n < CUTS ? 12 : 0), top = CY - R;
    g.fillStyle = "rgba(110,55,15,.28)"; rr(x - 2, top + 5, len + 3, R * 2, [8, 17, 17, 8]); g.fill();
    rr(x, top, len, R * 2, n ? [4, 17, 17, 4] : 17); paint(C.green);
    g.save(); g.clip(); g.fillStyle = C.green3; g.fillRect(x, CY + 11, len, 9); g.fillStyle = C.green2;
    rr(x + 4, CY - 13.5, len - 14, 4.4, 2.2); g.fill(); rr(x + 9, CY - 3.5, len - 26, 2.6, 1.3); g.fill(); rr(x + 5, CY + 5, len - 18, 2.4, 1.2); g.fill();
    g.fillStyle = C.green3; for (let q = 0; q < 9; q++) g.fillRect(x + 11 + q * 13 + (q % 2) * 4, CY - 7 + (q % 3) * 7, 2, 2);
    g.fillStyle = "#d3efb0"; rr(x + 7, CY - 12.6, Math.max(4, len * .3), 1.9, 1); g.fill(); g.restore();
    rr(x, top, len, R * 2, n ? [4, 17, 17, 4] : 17); paint(null, 2.2);
    if (n) { ell(x + 1.5, CY, 6, R - .4); paint(C.green, 2.2); ell(x + 1.5, CY, 4, R - 3.4); paint(C.flesh2); ell(x + 1.5, CY, 3, R - 5.4); paint(C.flesh); }
  }
  function arm(x, y, len) { // рукав вправо
    rr(x, y - 17, len, 35, 5); paint(C.sleeve, 2.3); g.fillStyle = C.sleeve2; g.fillRect(x + 12, y + 9, len, 7.6);
    g.fillStyle = "#fff3b8"; for (let q = 0; q < 14; q++) g.fillRect(x + 17 + q * 14, y - 15.6, 4, 32);
    rr(x - 4, y - 19, 13, 39, 5); paint(C.cuff, 2.3);
  }
  function holdHand() { // рука, которая придерживает
    const lv = end ? out((now - end - .22) / .5) * 210 : 0, x = X0 + slide + (LET.length - n) * T - 1 + lv + (n >= CUTS - 1 ? 9 : 0), y = CY + 1;
    g.fillStyle = "rgba(70,20,60,.2)"; rr(x + 4, y - 9, 56, 34, 14); g.fill();
    arm(x + 47, y, 420);
    rr(x + 12, y - 18, 40, 37, 14); paint(C.skin, 2.3); g.fillStyle = C.skin2; rr(x + 20, y + 10, 24, 6, 3); g.fill();
    rr(x + 13, y + 13, 25, 11, 5.5); paint(C.skin, 2.3); rr(x + 14.5, y + 15, 7, 6.4, 3); paint(C.nail);       // большой палец
    [[-20, 0], [-11, -5], [-2, -5], [7, -1]].forEach(([dy, dx]) => { rr(x + dx, y + dy, 30, 10.4, 5.2); paint(C.skin, 2.1); rr(x + dx + 1.8, y + dy + 2, 6.6, 6.2, 3); paint(C.nail); g.fillStyle = "#fff8"; g.fillRect(x + dx + 3.4, y + dy + 3, 2.6, 1.4); });
    g.fillStyle = C.skin; g.fillRect(x + 27, y - 15, 13, 28);
  }
  function knife() {
    const d = now - last, down = d < .07 ? d / .07 : d < .13 ? 1 : 1 - out((d - .13) / .22);
    const idle = n ? 0 : Math.sin(now * 3.2) * 2.2, away = end ? out((now - end - .3) / .5) * 170 : 0, y = CY - 52 + down * 24 + idle - away, x = X0 + 1, up = 1 - down;
    g.fillStyle = "rgba(60,20,50,.2)"; rr(x - 7 - up * 7, y - 4 + up * 9, 9, 66, 4); g.fill();
    g.beginPath(); g.moveTo(x - 4.5, y - 10); g.lineTo(x + 5.5, y - 10); g.lineTo(x + 5.5, y + 45); g.quadraticCurveTo(x + 4.5, y + 60, x - 4.5, y + 66); g.closePath(); paint(C.steel, 2.3);
    g.fillStyle = C.steel2; g.fillRect(x + 1.6, y - 8, 2.8, 53); g.fillStyle = "#fff"; g.fillRect(x - 3, y - 4, 1.8, 44);
    // рукав и кулак
    rr(x - 17, y - 320, 36, 268, 4); paint(C.sleeve, 2.3); g.fillStyle = "#fff3b8"; for (let q = 0; q < 18; q++) g.fillRect(x - 15.8, y - 68 - q * 14, 33.6, 4); g.fillStyle = C.sleeve2; g.fillRect(x + 10, y - 318, 7.8, 262);
    rr(x - 20, y - 59, 42, 13, 5); paint(C.cuff, 2.3);
    rr(x - 5, y - 24, 11, 16, 3); paint("#7b4a9e", 2.2);
    rr(x - 17, y - 48, 36, 33, 13); paint(C.skin, 2.3);
    [0, 1, 2].forEach((q) => { rr(x - 19, y - 42 + q * 9, 25, 10, 5); paint(C.skin, 2); });
    g.fillStyle = C.skin; g.fillRect(x + 1, y - 40, 9, 24); g.fillStyle = C.skin2; rr(x + 11, y - 38, 5, 18, 2.5); g.fill();
  }
  function frame(ms) {
    now = ms / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.cloth; g.fillRect(0, 0, cv.width, cv.height);
    const hit = now - last < .16 ? Math.sin((now - last) * 60) * 1.6 * (1 - (now - last) / .16) : 0;
    g.setTransform(k, 0, 0, k, ox, oy + hit * k);
    const c = 26, x1 = -Math.ceil(ox / k / c) - 1, x2 = Math.ceil((cv.width - ox) / k / c) + 1, y1 = -Math.ceil(oy / k / c) - 1, y2 = Math.ceil((cv.height - oy) / k / c) + 1;
    for (let i = x1; i < x2; i++) for (let j = y1; j < y2; j++) { if (!(i & 1) || !(j & 1)) { g.fillStyle = !(i & 1) && !(j & 1) ? "#f3e8f5" : C.cloth2; g.fillRect(i * c, j * c, c + .4, c + .4); } } // скатерть
    board();
    slide += ((now - last < .1 ? 1 : 0) * T - slide) * (now - last < .1 ? 1 : .22);
    const fly = [];
    slices.forEach((s) => {
      const p = (now - s.t) / .42, [tx, ty] = slot(s.i), ch = LET[s.i];
      if (p < 1) { fly.push(() => { const q = Math.max(0, p), e = q * q * (3 - 2 * q); disc(s.x + (tx - s.x) * e, s.y + (ty - s.y) * e - Math.sin(q * Math.PI) * 26, Math.abs(Math.cos((1 - e) * Math.PI * 1.5)), 1 + Math.sin(q * Math.PI) * .18, q > .55 ? ch : "", false); }); return; }
      const w = end ? Math.max(0, now - end - .85 - s.i * .055) : 0, hop = w > 0 && w < .42 ? Math.sin(w / .42 * Math.PI) * 13 : 0, b = now - s.t - .42, sq = b < .2 ? Math.sin(b / .2 * Math.PI) * .09 : 0;
      if (hop) { g.fillStyle = "rgba(110,55,15,.28)"; ell(tx + 1.5, ty + 3.5, R * .92, R * .9); g.fill(); }
      disc(tx, ty - hop, 1 + sq, 1 - sq * .4, ch, !hop);
    });
    cucumber(); holdHand(); knife(); fly.forEach((f) => f());
    for (let q = bits.length - 1; q >= 0; q--) { const b = bits[q], d = now - b.t; if (d > .5) { bits.splice(q, 1); continue; } g.fillStyle = b.c; g.fillRect(b.x + Math.cos(b.a) * b.v * d, b.y - Math.sin(b.a) * b.v * d + 190 * d * d, 2.6, 2.6); }
    raf = requestAnimationFrame(frame);
  }

  size(); addEventListener("resize", size);
  box.addEventListener("pointerdown", (e) => { if (!e.target.closest("button") && !done) { e.preventDefault(); cut(); } });
  addEventListener("keydown", (e) => { if (done || e.repeat) return; if (e.key === "Escape") close(); else if ((e.key === " " || e.key === "Enter") && !e.target.closest("button")) { e.preventDefault(); cut(); } });
  box.querySelector("button").addEventListener("click", close);
  raf = requestAnimationFrame(frame);
})();
