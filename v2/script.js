// Вариант 2: одна страница. Кейсы берутся из projects.js и arts.js.
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ALL = [...window.PROJECTS.map((p) => ({ ...p, group: p.tag === "Type" ? "type" : p.tag === "Book" ? "books" : "identity" })), ...window.ARTS.map((p) => ({ ...p, group: "arts" }))];
  ALL.forEach((p) => (p.id = slug(p.title)));

  // видео играют, только когда видны
  const vio = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !calm) { const q = v.play(); if (q) q.catch(() => {}); } else v.pause(); }), { rootMargin: "80px" });
  function media(m, alt, eager) {
    let e;
    if (m.video) { e = el("video"); e.muted = e.defaultMuted = e.loop = e.playsInline = true; ["muted", "loop", "playsinline"].forEach((a) => e.setAttribute(a, "")); e.preload = eager ? "auto" : "metadata"; if (m.poster) e.poster = m.poster; e.src = m.video; e.setAttribute("aria-label", alt); vio.observe(e); }
    else { e = new Image(); e.alt = alt; if (!eager) e.loading = "lazy"; e.decoding = "async"; e.src = m.src; }
    if (m.w && m.h) { e.width = m.w; e.height = m.h; e.style.height = ""; }
    return e;
  }

  // карточки
  const wide = { lume: 1, shu: 1 }, tile = { "custom-t-shirt": 1, "lazy-puzzle-forced-fun-community": 1 };
  const box = { identity: $("#gridIdentity"), type: $("#gridType"), books: $("#gridBooks"), arts: $("#gridArts") };
  ALL.forEach((p) => {
    const a = el("a", "card" + (wide[p.id] ? " w" : "") + (tile[p.id] ? " on-tile" : "")); a.href = "#/" + p.id;
    const s = el("span", "shot"); s.append(media(p.images[0], p.title)); const c = el("span", "cap"); c.append(el("span", "", p.title), el("span", "meta", p.group === "books" ? p.meta : p.tag + ", " + p.meta)); a.append(s, c); box[p.group].append(a);
  });
  $$("[data-count]").forEach((e) => (e.textContent = ALL.filter((p) => p.group === e.dataset.count).length));

  // слайдер
  const stage = $("#stage"), top = ["la-strada", "lume", "art-of-glass", "vol-calendar", "font-engine11", "shu"].map((i) => ALL.find((p) => p.id === i)).filter(Boolean);
  const barEl = el("div", "hero-bar"), title = el("a", "hero-title"), name = el("b"), nums = el("div", "nums"); title.append(name, el("span", "pill s", "Open")); barEl.append(title, nums);
  const slides = top.map((p, i) => { const s = el("a", "slide"); s.href = "#/" + p.id; s.tabIndex = -1; s.setAttribute("aria-label", p.title); s.append(media(p.images[0], p.title, i < 2)); stage.append(s); const b = el("button", "", i + 1); b.type = "button"; b.setAttribute("aria-label", p.title); b.onclick = () => go(i); nums.append(b); return s; });
  stage.append(barEl);
  let cur = -1, prog = 0, prev = 0, hold = false;
  function go(i) { cur = (i + top.length) % top.length; prog = 0; slides.forEach((s, j) => s.classList.toggle("on", j === cur)); [...nums.children].forEach((b, j) => { b.classList.toggle("on", j === cur); b.style.setProperty("--p", calm ? 100 : 0); if (j === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); name.textContent = top[cur].title; title.href = "#/" + top[cur].id; }
  go(0);
  stage.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold = true; }); stage.addEventListener("pointerleave", () => (hold = false));
  if (!calm) requestAnimationFrame(function tick(t) { const d = Math.min(100, t - prev); prev = t; if (!hold && !document.hidden && !dlg.open) { prog += d / 5200 * 100; if (prog >= 100) go(cur + 1); else nums.children[cur].style.setProperty("--p", prog); } requestAnimationFrame(tick); });

  // пилюля раздела
  const dock = $("#dock"), secs = $$("[data-name]"), links = secs.map((s) => { const a = el("a", "pill", s.dataset.name); a.href = "#" + s.id; dock.append(a); return a; });
  const more = el("button", "pill dots", "•••"); more.type = "button"; more.setAttribute("aria-label", "All sections"); dock.append(more);
  let small = false, full = false;
  function draw() {
    const phone = innerWidth <= 760; small = phone || (scrollY > 60 && dock.getBoundingClientRect().top < 40); if (!small) full = false;
    let at = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) at = i; }); if (scrollY > 60 && scrollY + innerHeight > document.documentElement.scrollHeight - 40) at = secs.length - 1;
    dock.classList.toggle("small", small && !full); more.hidden = !small || full; links.forEach((a, i) => { a.classList.toggle("on", small && i === at); a.hidden = small && !full && i !== at; });
  }
  more.onclick = () => { full = true; draw(); links[0].focus({ preventScroll: true }); };
  let y0 = 0; addEventListener("scroll", () => { if (full && Math.abs(scrollY - y0) > 60) full = false; if (!full) y0 = scrollY; draw(); }, { passive: true }); addEventListener("resize", draw); draw();

  // овощ в шапке
  const veg = ["🥒", "🍅", "🥕", "🌽", "🍆", "🧅", "🥬"]; let v = 0; $("#veg").onclick = (e) => (e.currentTarget.textContent = veg[++v % veg.length]);

  // Engine11 вживую
  const tt = $("#tt"), ts = $("#ts"), words = ["Type me", "Bicycle", "Gear 11", "Ride on", "Metal", "La Strada"]; let w = 0;
  if (!tt.isContentEditable) tt.contentEditable = "true";
  const fit = () => (tt.style.fontSize = ts.value * Math.min(1, innerWidth / 1440) * (innerWidth < 760 ? 1.55 : 1) + "px");
  ts.oninput = fit; addEventListener("resize", fit); fit();
  $("#tn").onclick = () => (tt.textContent = words[++w % words.length]);
  tt.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); tt.blur(); } });

  // записки
  const said = {};
  function toast(id, text, img, href) {
    if (said[id]) return; said[id] = 1; const a = el(href ? "a" : "button", "toast"); if (href) a.href = href; if (img) { const i = new Image(); i.src = img; i.alt = ""; a.append(i); } a.append(el("span", "", text)); $("#toasts").append(a);
    const off = () => { a.classList.add("out"); setTimeout(() => a.remove(), 350); }; a.addEventListener("click", off); setTimeout(off, 7000);
  }
  const tio = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting || dlg.open) return; if (e.target.id === "type") toast("t", "Engine11 is my own typeface. Click the word and type yours :)"); }), { threshold: .25 });

  // кейс: адрес #/имя
  const dlg = $("#case"); let open = null, back = "";
  tio.observe($("#type"));
  function show(p) {
    open = p; $("#caseName").textContent = p.title; $("#caseTitle").textContent = p.title; $("#caseText").textContent = p.text || ""; $("#caseText").hidden = !p.text;
    const t = $("#caseTags"); t.replaceChildren(...[p.tag, p.meta, ...(p.credits || []).filter(([k]) => k !== "Client").map(([k, x]) => k + ": " + x)].filter(Boolean).map((x) => el("span", "pill", x)));
    $("#casePics").replaceChildren(...p.images.map((m, i) => media(m, p.title + ", " + (i + 1), i < 2)));
    $("#caseMore").textContent = "Next: " + step(1).title;
    if (!dlg.open) { $("#caseTitle").tabIndex = -1; $("#caseTitle").autofocus = true; dlg.showModal(); document.documentElement.classList.add("lock"); } dlg.scrollTop = 0; document.title = p.title + " — Masha Dym";
  }
  const step = (d) => ALL[(ALL.indexOf(open) + d + ALL.length) % ALL.length], to = (p) => history.replaceState(null, "", "#/" + p.id) || show(p);
  $("#casePrev").onclick = () => to(step(-1)); $("#caseNext").onclick = $("#caseMore").onclick = () => to(step(1));
  function route() { const m = location.hash.match(/^#\/(.+)/), p = m && ALL.find((x) => x.id === m[1]); if (p) show(p); else if (dlg.open) dlg.close(); }
  $("#caseClose").onclick = () => dlg.close();
  dlg.addEventListener("close", () => { $("#casePics").replaceChildren(); document.documentElement.classList.remove("lock"); document.title = "Masha Dym"; if (/^#\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); });
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") to(step(1)); if (e.key === "ArrowLeft") to(step(-1)); });
  addEventListener("hashchange", route); route();
})();
