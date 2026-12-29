// Заставка-игра на главной: 5 кликов режут огурец (буквы MASHA), остаток нож дорезает сам (DYM), потом открывается сайт.
// Слово и цвета — в начале файла. Показывается при входе на сайт и при обновлении страницы, не при переходах внутри сайта.
(function () {
  const root = document.documentElement, box = document.getElementById("cut");
  if (!box || !root.classList.contains("cut-on")) return;
  const ROWS = ["MASHA", "DYM"], LET = ROWS.join("").split(""), CUTS = LET.length - 1, CLICKS = 5;
  const C = { line: "#33233d", cloth: "#d9bfe0", cloth2: "#e6d3eb", wood: "#f0bf7d", wood2: "#e2a55e", wood3: "#c98745", skin: "#fbdcc6", skin2: "#f1b99b", hair: "#30232f", hair2: "#5d4150", gold: "#f6c445",
    green: "#4c9a45", green2: "#73bb58", green3: "#2f7440", flesh: "#e4f2b4", flesh2: "#c6e08a", seed: "#fbffe6", steel: "#dfe6ee", steel2: "#a9b6c6" };
  const cv = box.querySelector("canvas"), g = cv.getContext("2d"), tip = box.querySelector(".cut-tip"), bar = box.querySelector(".cut-bar"), hud = box.querySelector(".cut-hud");
  const others = [...document.body.children].filter((e) => e !== box && e.tagName !== "SCRIPT");
  others.forEach((e) => (e.inert = true));
  for (let i = 0; i < CLICKS; i++) bar.appendChild(document.createElement("i"));

  const W = 236, H = 252, T = 15, R = 19, CX = W / 2, X0 = 46, CY = 84; // размеры сцены в «пикселях игры»
  let vw, vh, px, k, ox, oy, n = 0, last = -9, end = 0, done = false, raf, slide = 0, now = 0;
  const slices = [], bits = [];
  let side, ak, ax, ay; // аватар: масштаб и место
  function size() {
    vw = box.clientWidth; vh = box.clientHeight; side = vw > vh && vw >= 620;
    const col = side ? Math.min(340, Math.max(190, vw * .25)) : 0, room = 206, BY = 130, BH = 172, dx = side ? vw * .05 : 0; // dx — вся композиция чуть правее центра; BY — середина доски, BH — её высота
    const u = side ? Math.min((vw - 2 * col) / W, vh * .74 / BH) : Math.min(vw / W, (vh - room - 60) / BH); // сколько экранных px в одном игровом
    px = Math.max(1.5, Math.min(2.4, u * .62));          // размер «пикселя» на экране
    cv.width = Math.ceil(vw / px); cv.height = Math.ceil(vh / px);
    cv.style.width = cv.width * px + "px"; cv.style.height = cv.height * px + "px";
    k = u / px; ox = ((vw - W * u) / 2 + dx) / px; oy = ((side ? vh / 2 : Math.min(vh / 2, vh - room - BH * u / 2)) - BY * u) / px; // по высоте доска ровно посередине
    const au = side ? Math.min(col / 116, (vh - 170) / 150) : Math.min(1.42, vw / 270);
    ak = au / px; ax = side ? (Math.max(6, (ox * px - dx - col) * .5) + dx) / px : -8 * ak; ay = cv.height - 140 * ak;
    const st = hud.style; st.cssText = "";
    if (side) { st.left = ax * px + 10 + "px"; st.width = col - 20 + "px"; st.bottom = 128 * au + "px"; }
    else { st.left = 112 * au + "px"; st.right = "12px"; st.bottom = 62 * au + "px"; }
    hud.classList.toggle("side", side);
  }
  const slot = (i) => { const r = i < ROWS[0].length ? 0 : 1, w = ROWS[r].length, j = r ? i - ROWS[0].length : i; return [CX + (j - (w - 1) / 2) * 41, 139 + r * 41.5]; };
  const clamp = (v) => Math.max(0, Math.min(1, v)), out = (v) => 1 - Math.pow(1 - clamp(v), 3);
  const back = (v) => { v = clamp(v) - 1; return v * v * (2.4 * v + 1.4) + 1; };

  let clicks = 0;
  function click() {
    if (clicks >= CLICKS) return;
    bar.children[clicks++].className = "on"; cut();
    const l = CLICKS - clicks;
    tip.textContent = l ? (l === 1 ? "One more!" : ["Chop!", "Nice!"][clicks % 2] + " " + l + " to go") : "Bon appétit!";
    if (!l) for (let i = 1; n + i <= CUTS; i++) setTimeout(cut, i * 230); // остаток нож дорезает сам
  }
  function cut() {
    if (n >= CUTS) return;
    const t = performance.now() / 1000;
    slices.push({ i: n, t: t + .06, x: X0 - T / 2, y: CY });
    n++; last = t;
    for (let q = 0; q < 9; q++) bits.push({ t, x: X0, y: CY + (Math.random() - .5) * 26, a: Math.PI * (.6 + Math.random() * .8), v: 30 + Math.random() * 55, c: Math.random() < .5 ? C.green2 : C.flesh });
    if (n === CUTS) { end = t; slices.push({ i: CUTS, t: t + .38, x: X0 + T / 2, y: CY }); setTimeout(close, 2300); }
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

  // Маша-чиби: большая голова, тёмное каре, очки на волосах, лоскутное платье, фиолетовая сумка
  function spark(x, y, r, c) { g.beginPath(); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, m = q & 1 ? r * .26 : r; g.lineTo(x + Math.sin(a) * m, y - Math.cos(a) * m); } g.closePath(); g.lineJoin = "round"; g.lineWidth = r * .42; g.strokeStyle = c; g.stroke(); g.fillStyle = "#fff"; g.fill(); }
  function limb(x1, y1, cx, cy, x2, y2, a, thumb) { // ручка с варежкой
    g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.lineWidth = 11.4; g.strokeStyle = C.line; g.stroke();
    g.save(); g.translate(x2, y2); g.rotate(a);
    const hand = () => { g.beginPath(); g.ellipse(0, -8, 7.6, 9, 0, 0, 7); g.ellipse(thumb * 7.4, -5.5, 2.9, 5, thumb * .55, 0, 7); };
    hand(); g.lineWidth = 4.4; g.stroke(); g.restore();
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.lineWidth = 7.2; g.strokeStyle = C.skin; g.stroke();
    g.save(); g.translate(x2, y2); g.rotate(a); hand(); g.fillStyle = C.skin; g.fill(); g.fillStyle = "rgba(241,160,135,.4)"; ell(-1, -9.6, 4, 4.6); g.fill(); rr(-5.4, .4, 10.8, 3.4, 1.7); paint(C.gold, 1.5); g.restore();
  }
  function heart(x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .9, y - r * 1.25, x, y - r * .42); g.bezierCurveTo(x + r * .9, y - r * 1.25, x + r * 1.7, y - r * .1, x, y + r); g.closePath(); }
  function masha() {
    const d = now - last, chop = d < .34, e = end ? now - end - .55 : -1, win = e > 0, drop = win ? back(e / .4) : 0;
    const sq = chop ? Math.sin(d / .34 * Math.PI) * .045 : Math.sin(now * 2.4) * .008, jump = win ? Math.abs(Math.sin(e * 6.5)) * 6 : 0;
    g.save(); g.setTransform(ak, 0, 0, ak, ax, ay); g.lineJoin = "round";
    g.translate(58, 142 - jump); g.scale((1 + sq) * .91, (1 - sq) * .91); g.translate(-55, -142);
    // сумка
    path([[20, 118], [21, 107, 32, 108], [43, 109, 43, 122], [44, 136, 38, 140], [27, 143, 17, 139], [16, 128, 20, 118]], "#5d3688", 2.3); g.fillStyle = "#9a72c8"; rr(22.5, 114, 4, 15, 2); g.fill();
    // руки за телом
    if (!win) limb(43, 104, 33, 110, 33, 119, Math.PI - .5, -1);
    // платье
    path([[43, 95], [38, 120, 34, 146], [55, 150, 76, 146], [72, 120, 67, 95]], "#dff0ec", 2.3);
    g.save(); g.clip(); g.fillStyle = "#2f3a70"; g.beginPath(); g.moveTo(30, 90); g.lineTo(45.5, 90); g.lineTo(43, 150); g.lineTo(30, 150); g.fill(); g.beginPath(); g.moveTo(80, 90); g.lineTo(64.5, 90); g.lineTo(67, 150); g.lineTo(80, 150); g.fill();
    g.fillStyle = "#9b4f63"; g.beginPath(); g.moveTo(55, 112); g.lineTo(65, 125); g.lineTo(55, 138); g.lineTo(45, 125); g.fill(); g.fillStyle = C.gold; g.beginPath(); g.moveTo(55, 119); g.lineTo(59.6, 125); g.lineTo(55, 131); g.lineTo(50.4, 125); g.fill();
    g.fillStyle = "#e8433f"; ell(49.5, 107, 2.4, 2.4); g.fill(); g.fillStyle = "rgba(60,30,90,.16)"; g.fillRect(30, 90, 50, 12); g.restore();
    g.setLineDash([2.4, 2]); g.strokeStyle = C.gold; g.lineWidth = 2.6; g.lineCap = "butt"; g.beginPath(); g.moveTo(47, 98); g.quadraticCurveTo(39, 106, 33, 113); g.stroke(); g.setLineDash([]);
    // голова: каре сзади
    const hr = g.createLinearGradient(20, 12, 70, 98); hr.addColorStop(0, "#6a4a5c"); hr.addColorStop(.4, "#3d2b38"); hr.addColorStop(1, "#281c27");
    path([[14, 95], [6, 80, 10, 54], [14, 12, 55, 11], [96, 12, 100, 54], [104, 80, 96, 95], [86, 101, 76, 96], [55, 90, 34, 96], [24, 101, 14, 95]], hr, 2.8);
    // лицо
    const sk = g.createRadialGradient(50, 60, 8, 55, 62, 38); sk.addColorStop(0, "#fff3e9"); sk.addColorStop(.65, "#fee6d5"); sk.addColorStop(1, "#f7c9ae");
    path([[21, 56], [21, 26, 55, 26], [89, 26, 89, 56], [90, 78, 77, 88], [67, 95, 55, 95], [43, 95, 33, 88], [20, 78, 21, 56]], sk, 2.2);
    g.fillStyle = "rgba(255,120,120,.38)"; ell(30.5, 77, 6, 4); g.fill(); ell(79.5, 77, 6, 4); g.fill();
    g.fillStyle = "#eaa488"; ell(55, 72, 1.5, 1.1); g.fill();
    // глаза и рот
    if (win || chop) { path([[32.5, 66], [40, 55.5, 47.5, 66]], null, 2.9); path([[62.5, 66], [70, 55.5, 77.5, 66]], null, 2.9); }
    else {
      const blink = now % 3.4 > 3.28;
      [[40, -1], [70, 1]].forEach(([x, m]) => {
        if (blink) { path([[x - 6, 63], [x, 67, x + 6, 63]], null, 2.6); return; }
        ell(x, 63, 5.7, 9); g.fillStyle = C.line; g.fill(); ell(x, 66.4, 4, 4.6); g.fillStyle = "#8a4f45"; g.fill(); ell(x - 1.7, 58.6, 2.3, 3); g.fillStyle = "#fff"; g.fill(); ell(x + 2, 67.4, 1.3, 1.5); g.fill();
        path([[x - m * 6.6, 57], [x, 50, x + m * 7, 56.4]], null, 2.7); path([[x + m * 6.4, 56], [x + m * 8.6, 55.6, x + m * 10, 53.4]], null, 2.1);
      });
    }
    path([[34, 45.5], [39.5, 42, 45, 44.4]], null, 1.6); path([[65, 44.4], [70.5, 42, 76, 45.5]], null, 1.6);
    if (win) {
      const lips = () => { g.beginPath(); g.moveTo(41, 76); g.quadraticCurveTo(55, 79.5, 69, 76); g.quadraticCurveTo(67, 91.5, 55, 91.5); g.quadraticCurveTo(43, 91.5, 41, 76); g.closePath(); }; lips(); g.save(); g.fillStyle = "#a02c3c"; g.fill(); g.clip(); g.fillStyle = "#fff"; g.fillRect(40, 74, 30, 6.4); g.fillStyle = "#f58a94"; ell(55, 91.5, 8.5, 4.8); g.fill(); g.restore(); lips(); g.lineWidth = 2; g.strokeStyle = C.line; g.stroke();
    } else if (chop) { ell(55, 82, 4, 5); paint("#a02c3c", 1.9); } else path([[45, 79.5], [55, 88.5, 65, 79.5]], null, 2.2);
    // каре: пряди спереди, пробор сбоку
    path([[66, 13.5], [60, 36, 34, 44], [24, 52, 25, 70], [27, 88, 22, 97], [14, 98, 12, 92], [6, 76, 10, 54], [15, 12, 66, 11.5]], hr, 2.3);
    path([[65, 13], [72, 34, 82, 43], [88, 54, 86, 72], [84, 88, 89, 97], [96, 98, 98, 92], [104, 76, 100, 54], [95, 16, 65, 11.5]], hr, 2.3);
    g.strokeStyle = "rgba(255,214,226,.42)"; g.lineCap = "round"; [[3.6, 25, 27, 42, 17.5], [2.2, 19, 35, 16.5, 41], [3, 82, 21, 91, 31], [1.8, 15, 62, 15.5, 80], [1.8, 95, 58, 95, 74]].forEach(([w, a, b, c, h]) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 - (w > 3 ? 2 : 0), (b + h) / 2 - 2.6, c, h); g.stroke(); });
    // очки: сидят на волосах, в конце падают на глаза с сердечками
    const gy = 27 + drop * 36, tilt = 1 - Math.min(1, drop) * .12;
    [[39.5, -1], [70.5, 1]].forEach(([x, m]) => {
      rr(x - 13, gy - 9.5 * tilt, 26, 19 * tilt, 8.5); const gl = g.createLinearGradient(0, gy - 10, 0, gy + 10); gl.addColorStop(0, "#3a2033"); gl.addColorStop(1, "#9c5563"); paint(gl, 2.8);
      if (drop > .7) { heart(x, gy + .6, 6.6 + Math.sin(now * 9) * .7); paint("#ff5b9a", 1.4); g.fillStyle = "#ffd3e4"; ell(x - 2.8, gy - 2.2, 1.6, 1.2); g.fill(); }
      else { g.fillStyle = "rgba(255,255,255,.85)"; rr(x - 8.5, gy - 6, 8, 2.6, 1.3); g.fill(); ell(x - 8, gy - .6, 1.3, 1.3); g.fill(); }
    });
    path([[52, gy - 1], [55, gy - 3.6, 58, gy - 1]], null, 2.8);
    // машущие руки поверх волос
    if (win) limb(43, 104, 24, 114, 7, 103, -.3, 1);
    limb(67, 104, 86, 114, 103, 103, .3 + Math.sin(now * (win ? 12 : 5)) * .2, -1);
    if (win) [[8, 20, 6, "#ffcf3f"], [101, 26, 7.5, "#ff8fbf"], [104, 74, 4.6, "#7ed0ff"], [4, 62, 4.4, "#9be15d"], [80, 5, 4.4, "#7ed0ff"]].forEach(([x, y, r, c], q) => { const z = Math.sin(e * 5 + q * 1.4); if (z > -.4) spark(x, y, r * (.65 + z * .35), c); });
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
    if (end && now > end + .8) [[20, 116, 6, "#ffcf3f"], [214, 118, 7, "#ff8fbf"], [28, 190, 7, "#7ed0ff"], [186, 176, 5, "#9be15d"], [118, 66, 8, "#ffcf3f"], [70, 78, 5, "#ff8fbf"], [172, 74, 6, "#7ed0ff"]].forEach(([x, y, r, c], q) => { const z = Math.sin((now - end) * 5 + q * 1.7); if (z > -.3) spark(x, y, r * (.6 + z * .4), c); });
    masha();
    raf = requestAnimationFrame(frame);
  }

  if (matchMedia("(pointer: coarse)").matches) tip.textContent = tip.textContent.replace("Click", "Tap");
  size(); addEventListener("resize", size);
  box.addEventListener("pointerdown", (e) => { if (!e.target.closest("button") && !done) { e.preventDefault(); click(); } });
  addEventListener("keydown", (e) => { if (done || e.repeat) return; if (e.key === "Escape") close(); else if ((e.key === " " || e.key === "Enter") && !e.target.closest("button")) { e.preventDefault(); click(); } });
  box.querySelector("button").addEventListener("click", close);
  raf = requestAnimationFrame(frame);
})();
