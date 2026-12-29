// Заставка-игра на главной: 7 кликов режут огурец, из кружочков складывается имя, потом открывается сайт.
// Слово и цвета — в начале файла. Показывается при входе на сайт и при обновлении страницы, не при переходах внутри сайта.
(function () {
  const root = document.documentElement, box = document.getElementById("cut");
  if (!box || !root.classList.contains("cut-on")) return;
  const ROWS = ["MASHA", "DYM"], LET = ROWS.join("").split(""), CUTS = LET.length - 1;
  const C = { line: "#33233d", cloth: "#d9bfe0", cloth2: "#e6d3eb", wood: "#f0bf7d", wood2: "#e2a55e", wood3: "#c98745", skin: "#fbdcc6", skin2: "#f1b99b", hair: "#30232f", hair2: "#5d4150", gold: "#f6c445",
    green: "#4c9a45", green2: "#73bb58", green3: "#2f7440", flesh: "#e4f2b4", flesh2: "#c6e08a", seed: "#fbffe6", steel: "#dfe6ee", steel2: "#a9b6c6" };
  const cv = box.querySelector("canvas"), g = cv.getContext("2d"), tip = box.querySelector(".cut-tip"), bar = box.querySelector(".cut-bar"), hud = box.querySelector(".cut-hud");
  const others = [...document.body.children].filter((e) => e !== box && e.tagName !== "SCRIPT");
  others.forEach((e) => (e.inert = true));
  for (let i = 0; i < CUTS; i++) bar.appendChild(document.createElement("i"));

  const W = 236, H = 252, T = 15, R = 19, CX = W / 2, X0 = 46, CY = 84; // размеры сцены в «пикселях игры»
  let vw, vh, px, k, ox, oy, n = 0, last = -9, end = 0, done = false, raf, slide = 0, now = 0;
  const slices = [], bits = [];
  let side, ak, ax, ay; // аватар: масштаб и место
  function size() {
    vw = box.clientWidth; vh = box.clientHeight; side = vw > vh && vw >= 620;
    const col = side ? Math.min(340, Math.max(190, vw * .25)) : 0, room = side ? 24 : 196;
    const u = Math.min((vw - col) / W, (vh - room) / H); // сколько экранных px в одном игровом
    px = Math.max(1.5, Math.min(2.4, u * .62));          // размер «пикселя» на экране
    cv.width = Math.ceil(vw / px); cv.height = Math.ceil(vh / px);
    cv.style.width = cv.width * px + "px"; cv.style.height = cv.height * px + "px";
    k = u / px; ox = (col + (vw - col - W * u) / 2) / px; oy = Math.max(0, ((vh - room) - H * u) / 2) / px + 26 * k;
    const au = side ? Math.min(col / 116, (vh - 170) / 150) : Math.min(1.42, vw / 270);
    ak = au / px; ax = side ? Math.max(6, (ox * px - col) * .5) / px : -8 * ak; ay = cv.height - 140 * ak;
    const st = hud.style; st.cssText = "";
    if (side) { st.left = ax * px + 10 + "px"; st.width = col - 20 + "px"; st.bottom = 136 * au + "px"; }
    else { st.left = 112 * au + "px"; st.right = "12px"; st.bottom = 62 * au + "px"; }
    hud.classList.toggle("side", side);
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
  function path(p, f, lw) { // гладкая линия: [x,y] старт, дальше [cx,cy,x,y]
    g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.quadraticCurveTo(...p[i]); if (f) { g.closePath(); paint(f, lw); } else { g.lineWidth = lw; g.lineCap = "round"; g.strokeStyle = C.line; g.stroke(); }
  }
  function holdHand() { // рука, которая придерживает
    const lv = end ? out((now - end - .22) / .5) * 210 : 0;
    g.save(); g.translate(X0 + slide + (LET.length - n) * T + 3 + lv + (n >= CUTS - 1 ? 9 : 0), CY + 1);
    g.fillStyle = "rgba(70,20,60,.2)"; rr(-6, -8, 60, 35, 15); g.fill();
    path([[44, -13], [80, -17, 470, -20], [472, 0, 470, 22], [80, 19, 44, 14]], C.skin, 2.2);
    g.fillStyle = C.skin2; g.beginPath(); g.moveTo(46, 11); g.quadraticCurveTo(80, 13, 470, 14); g.lineTo(470, 21); g.quadraticCurveTo(80, 18, 46, 13.4); g.fill();
    // кисть: округлая «варежка», пальцы намечены короткими штрихами
    path([[50, -13], [38, -14, 28, -18], [14, -23, 1, -21], [-7, -20, -8, -14], [-15, -12, -13.5, -5], [-18, -1, -14.5, 5], [-16, 11, -9, 14], [-7, 19, 1, 18.5], [8, 24, 20, 21], [34, 19, 50, 14]], C.skin, 2.3);
    g.fillStyle = C.skin; g.fillRect(42, -12, 14, 25);
    g.fillStyle = "rgba(241,160,135,.38)"; ell(1, -1, 9, 13); g.fill(); g.fillStyle = C.skin2; ell(25, 17.6, 14, 2.2); g.fill();
    path([[-8, -14], [0, -15.6, 7, -13]], null, 1.7); path([[-13.5, -5], [-4, -7, 5, -4.4]], null, 1.7); path([[-14.5, 5], [-5, 2.4, 4, 4]], null, 1.7);
    path([[-8, 14.4], [2, 8, 12, 11.4], [18, 13, 17, 16.4]], null, 1.9);
    g.fillStyle = C.gold; rr(58, -16, 5, 33, 2.5); paint(C.gold, 1.8);
    g.restore();
  }
  function knife() {
    const d = now - last, down = d < .07 ? d / .07 : d < .13 ? 1 : 1 - out((d - .13) / .22);
    const idle = n ? 0 : Math.sin(now * 3.2) * 2.2, away = end ? out((now - end - .3) / .5) * 170 : 0, y = CY - 52 + down * 24 + idle - away, x = X0 + 1, up = 1 - down;
    g.fillStyle = "rgba(60,20,50,.2)"; rr(x - 7 - up * 7, y - 4 + up * 9, 9, 66, 4); g.fill();
    g.beginPath(); g.moveTo(x - 4.5, y - 10); g.lineTo(x + 5.5, y - 10); g.lineTo(x + 5.5, y + 45); g.quadraticCurveTo(x + 4.5, y + 60, x - 4.5, y + 66); g.closePath(); paint(C.steel, 2.3);
    g.fillStyle = C.steel2; g.fillRect(x + 1.6, y - 8, 2.8, 53); g.fillStyle = "#fff"; g.fillRect(x - 3, y - 4, 1.8, 44);
    // рука и кулак
    path([[x - 11, y - 46], [x - 14, y - 90, x - 17, y - 330], [x, y - 334, x + 20, y - 330], [x + 17, y - 90, x + 13, y - 46]], C.skin, 2.2);
    g.fillStyle = C.skin2; g.beginPath(); g.moveTo(x + 9, y - 46); g.quadraticCurveTo(x + 11, y - 90, x + 12, y - 330); g.lineTo(x + 19, y - 330); g.quadraticCurveTo(x + 16, y - 90, x + 12, y - 46); g.fill();
    rr(x - 5, y - 24, 11, 16, 3); paint("#7b4a9e", 2.2);
    g.save(); g.translate(x, y - 32);
    path([[-11, -19], [-15, -16, -17, -11], [-21, -7, -18.5, -2.5], [-21, 2, -17.5, 6.5], [-18, 13, -10, 14.5], [2, 18, 11, 14], [20, 9, 19, -3], [18, -14, 13, -19]], C.skin, 2.3);
    g.fillStyle = C.skin; g.fillRect(-9.6, -24, 21, 10); g.fillStyle = "rgba(241,160,135,.38)"; ell(-6, 0, 9, 11); g.fill(); g.fillStyle = C.skin2; ell(12.5, 2, 3, 9); g.fill();
    path([[-17, -11], [-9, -13, -2, -10.5]], null, 1.7); path([[-18.5, -2.5], [-10, -5, -2, -2.4]], null, 1.7); path([[-17.5, 6.5], [-9, 3.6, -1, 5.6]], null, 1.7);
    g.restore();
    rr(x - 14, y - 71, 29, 5, 2.5); paint(C.gold, 1.8);
  }

  // Маша: тёмные кудри, очки, лоскутное платье, фиолетовая сумка на цепочке
  function masha() {
    const d = now - last, bob = d < .3 ? Math.sin(d / .3 * Math.PI) * 3 : Math.sin(now * 2) * .8, win = end ? back((now - end - .6) / .45) : 0, joy = end && now > end + .8 ? Math.abs(Math.sin((now - end - .8) * 7)) * 5 : 0;
    g.save(); g.setTransform(ak, 0, 0, ak, ax, ay + 3 * ak); g.lineJoin = "round";
    const y = bob - joy; g.translate(0, y);
    // сумка за плечом
    path([[8, 118], [10, 102, 26, 103], [40, 104, 42, 124], [44, 150, 40, 160], [20, 164, 2, 160], [2, 134, 8, 118]], "#54307c", 2.4); g.fillStyle = "#8a62b8"; rr(12, 112, 5, 22, 2.5); g.fill();
    // машет рукой
    g.save(); g.translate(88, 118); g.rotate(Math.sin(now * (end ? 11 : 4.2)) * (end ? .16 : .09));
    path([[-9, 12], [2, -4, 8, -26], [13, -30, 19, -25], [17, 2, 6, 22]], C.skin, 2.3);
    path([[7, -25], [1, -31, 3, -38], [-1, -44, 4, -47], [8, -49, 10, -43], [11, -56, 15.5, -55], [20, -54, 19, -45], [22, -55, 26.5, -52], [30, -49, 26.5, -41], [31, -46, 34, -42], [36, -36, 28, -30], [25, -23, 19, -23]], C.skin, 2.3);
    g.fillStyle = C.skin; g.fillRect(9.4, -30, 8.6, 8); path([[10, -43], [10, -39, 11.4, -36]], null, 1.6); path([[19, -45], [18, -40, 18.6, -36.5]], null, 1.6); g.fillStyle = C.gold; g.save(); g.rotate(.18); rr(3, -20, 13, 4, 2); paint(C.gold, 1.7); g.restore();
    g.restore();
    // плечи, шея
    path([[14, 164], [12, 118, 26, 109], [38, 103, 43, 101], [55, 106, 68, 101], [76, 104, 87, 110], [98, 118, 97, 164]], C.skin, 2.4);
    path([[24, 164], [25, 126, 31, 107], [35, 104, 39, 103], [45, 116, 56, 125], [67, 116, 73, 103], [77, 104, 81, 107], [87, 126, 87, 164]], "#dff0ec", 2.3); // платье
    g.save(); g.clip(); g.fillStyle = "#2b335f"; g.fillRect(20, 100, 11.5, 70); g.fillRect(80.5, 100, 11, 70); g.beginPath(); g.moveTo(30, 146); g.lineTo(56, 131); g.lineTo(82, 146); g.lineTo(82, 170); g.lineTo(30, 170); g.fill();
    g.fillStyle = "#8d4a5b"; g.beginPath(); g.moveTo(56, 134); g.lineTo(70, 147); g.lineTo(56, 160); g.lineTo(42, 147); g.fill(); g.fillStyle = "#e8433f"; ell(40, 125, 4, 4); g.fill(); g.fillStyle = C.gold; ell(71.5, 127, 3, 3); g.fill(); g.restore();
    path([[31, 107], [35, 104, 39, 103], [45, 116, 56, 125], [67, 116, 73, 103]], null, 2);
    g.setLineDash([2.6, 2.4]); g.strokeStyle = C.gold; g.lineWidth = 3; g.lineCap = "butt"; g.beginPath(); g.moveTo(33, 106); g.quadraticCurveTo(24, 116, 21, 130); g.stroke(); g.setLineDash([]); // цепочка
    rr(46, 86, 19, 24, 8); paint(C.skin, 2.3); g.fillStyle = C.skin; g.fillRect(47.3, 98, 16.4, 13); g.fillStyle = C.skin2; ell(55.5, 96, 8, 4.4); g.fill();
    // волосы сзади
    const B = [[31, 58, 9], [29.5, 69, 7.5], [33, 79, 6.5], [32, 46, 10], [39, 35, 11], [50, 28, 11], [63, 27, 11], [74, 34, 10.5], [80, 45, 9.5], [82, 57, 8.5], [83, 68, 7.5], [79, 78, 6]];
    g.fillStyle = C.line; B.forEach(([a, b, c]) => { ell(a, b, c + 2.4, c + 2.4); g.fill(); }); g.fillStyle = C.hair; B.forEach(([a, b, c]) => { ell(a, b, c, c); g.fill(); }); g.fillRect(34, 35, 44, 44);
    g.strokeStyle = C.line; g.lineWidth = 3; g.lineCap = "round"; [[27, 50, 20, 46], [35, 27, 31, 20], [56, 17, 60, 11], [84, 37, 90, 32], [27, 84, 22, 88], [84, 83, 89, 86]].forEach(([a, b, c, e]) => { g.beginPath(); g.moveTo(a + (56 - a) * .12, b + (60 - b) * .12); g.quadraticCurveTo(a, b - 2, c, e); g.stroke(); });
    // лицо
    path([[32, 56], [32, 34, 56, 34], [80, 34, 80, 56], [81, 74, 72, 85], [64, 94, 56, 94.5], [48, 94, 40, 85], [31, 74, 32, 56]], C.skin, 2.2);
    [[31, 68], [81, 68]].forEach(([a, b]) => { ell(a, b, 4.4, 6); paint(C.skin, 2); ell(a, b + 8.4, 2.3, 2.3); paint(C.gold, 1.4); });
    g.fillStyle = "rgba(240,120,110,.4)"; ell(40.5, 77, 5.2, 3.2); g.fill(); ell(71.5, 77, 5.2, 3.2); g.fill();
    path([[56, 70], [58.6, 74, 55, 74.6]], null, 1.5);
    if (end && now > end + .6) { g.beginPath(); g.moveTo(47.5, 80); g.quadraticCurveTo(56, 83, 64.5, 80); g.quadraticCurveTo(62, 90, 56, 90); g.quadraticCurveTo(50, 90, 47.5, 80); paint("#c93b45", 1.8); } else path([[48, 81], [56, 87.5, 64, 81]], null, 2);
    path([[38.5, 65], [44, 58.5, 49.5, 65]], null, 2.4); path([[62.5, 65], [68, 58.5, 73.5, 65]], null, 2.4); // глаза-улыбка под очками
    // чёлка-кудри
    const F = [[34, 47, 8], [40, 39, 9.5], [51, 35, 10], [63, 36, 10], [73, 41, 9], [79, 50, 7], [30, 57, 6], [82.5, 60, 5.5]];
    g.fillStyle = C.line; F.forEach(([a, b, c]) => { ell(a, b + 1.3, c, c); g.fill(); }); g.fillStyle = C.hair; F.forEach(([a, b, c]) => { ell(a, b, c, c); g.fill(); });
    g.lineCap = "round"; g.strokeStyle = C.hair2; g.lineWidth = 2; [[42, 31, 7, 3.4, 5.2], [57, 25, 8, 3.7, 5.4], [73, 33, 7, 4.2, 6], [31, 51, 6, 2.8, 4.4], [47, 39, 6, 3.5, 5.3], [65, 38, 6, 3.9, 5.7], [81, 54, 6, 5, 6.6], [30, 71, 4.5, 2.6, 4.2], [82, 71, 4.5, 5.2, 7]].forEach(([a, b, c, e, f]) => { g.beginPath(); g.arc(a, b, c, e, f); g.stroke(); });
    // очки: в конце поднимаются на волосы
    const gy = 63 - win * 26; [[44, 0], [68, 1]].forEach(([a]) => { rr(a - 10.5, gy - 7.5, 21, 15.5, 7); paint("#3b2430", 2.2); g.fillStyle = "#7d4a52"; rr(a - 8, gy + 1.5, 16, 4.6, 2.3); g.fill(); g.fillStyle = "#fff"; g.fillRect(a - 6.5, gy - 4.8, 5, 2); g.fillRect(a - 7.5, gy - 2.4, 2, 2); });
    g.strokeStyle = C.line; g.lineWidth = 2.4; g.beginPath(); g.moveTo(53.5, gy - 2); g.quadraticCurveTo(56, gy - 4, 58.5, gy - 2); g.stroke();
    g.restore();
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
    masha();
    raf = requestAnimationFrame(frame);
  }

  size(); addEventListener("resize", size);
  box.addEventListener("pointerdown", (e) => { if (!e.target.closest("button") && !done) { e.preventDefault(); cut(); } });
  addEventListener("keydown", (e) => { if (done || e.repeat) return; if (e.key === "Escape") close(); else if ((e.key === " " || e.key === "Enter") && !e.target.closest("button")) { e.preventDefault(); cut(); } });
  box.querySelector("button").addEventListener("click", close);
  raf = requestAnimationFrame(frame);
})();
