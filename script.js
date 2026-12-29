// Собирает страницу из projects.js. Обычно здесь ничего менять не нужно.
(function () {
  const P = window.PROJECTS || [];
  const S = window.SITE || {};
  const $ = (id) => document.getElementById(id);
  const tints = ["#e9e4d8", "#dfe6e0", "#e6dde6", "#dde3ea", "#efe2d6", "#e3e3e3"];

  // Видео играют сами, когда видны на экране
  const vio = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { const v = e.target; if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); });
  }, { threshold: 0.1 }) : null;
  function autoplay(v) {
    const go = () => { const p = v.play(); if (p) p.catch(() => {}); };
    v.addEventListener("loadedmetadata", go, { once: true });
    v.addEventListener("canplay", go, { once: true });
    if (vio) vio.observe(v); else go();
  }
  // На случай, если браузер заблокировал автозапуск до первого касания
  ["touchstart", "click", "scroll"].forEach((ev) => window.addEventListener(ev, () => {
    document.querySelectorAll("video").forEach((v) => { if (v.paused && v.getBoundingClientRect().top < innerHeight) { const p = v.play(); if (p) p.catch(() => {}); } });
  }, { passive: true }));

  // Картинка с заглушкой на время загрузки (и если файла нет)
  function picture(img, title, i, crop) {
    const box = document.createElement("div");
    box.className = "img";
    box.style.background = tints[i % tints.length];
    if (!crop && img && img.w && img.h) box.style.aspectRatio = img.w + " / " + img.h;
    const ph = document.createElement("span");
    ph.className = "placeholder";
    ph.textContent = title;
    box.appendChild(ph);
    if (img && img.video) {
      // Видео: без звука, по кругу, само запускается (так разрешают браузеры и iPhone)
      const v = document.createElement("video");
      v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      ["muted", "autoplay", "loop", "playsinline", "webkit-playsinline"].forEach((a) => v.setAttribute(a, ""));
      v.preload = "auto";
      if (img.poster) v.poster = img.poster;
      v.src = img.video;
      ph.remove();
      box.classList.add("loaded", "is-video");
      box.appendChild(v);
      autoplay(v);
    } else if (img && img.src) {
      const el = new Image();
      el.alt = title;
      el.loading = "lazy";
      el.decoding = "async";
      el.onload = () => { ph.remove(); box.classList.add("loaded"); };
      el.onerror = () => el.remove();
      el.src = img.src;
      box.appendChild(el);
    }
    return box;
  }

  document.querySelectorAll(".hero video").forEach(autoplay);
  const PAGE = document.body.dataset.page || "work";
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };

  // Тексты
  set("intro", S.intro || "");
  set("wordmark", S.name || "");
  set("statement", (S.intro || "").replace(/\. (Ex|Work with) /g, ".\n$1 "));  // «Ex» и «Work with» — с новой строки

  // Активный пункт в верхнем меню
  document.querySelectorAll(".util a").forEach((a) => {
    if (a.dataset.page === PAGE) a.classList.add("active");
  });

  // Строка сообщения справа вверху: письмо уходит на S.email через formsubmit.co
  const topBar = document.querySelector(".top");
  if (topBar && S.email) {
    const f = document.createElement("form");
    f.className = "note";
    f.innerHTML =
      '<div class="note-line"><input name="message" type="text" placeholder="Write me something…" aria-label="Your message" maxlength="2000" autocomplete="off" required><button type="submit">Send</button></div>' +
      '<div class="note-more"><input name="email" type="email" placeholder="Your e-mail, if you want a reply" aria-label="Your e-mail (optional)" autocomplete="email"></div>' +
      '<input class="note-trap" name="_honey" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="note-status" role="status"></p>';
    const msg = f.elements.message, mail = f.elements.email, btn = f.querySelector("button"), st = f.querySelector(".note-status");
    const state = () => f.classList.toggle("open", !!msg.value.trim());
    msg.addEventListener("input", () => { st.textContent = ""; state(); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = msg.value.trim();
      if (!text || btn.disabled) return;
      btn.disabled = true; st.textContent = "Sending…";
      const data = { message: text, page: location.href, _subject: "Message from your portfolio", _template: "box", _honey: f.elements._honey.value };
      if (mail.value.trim()) data.email = mail.value.trim();
      try {
        const res = await fetch("https://formsubmit.co/ajax/" + S.email, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        const out = await res.json();
        if (!res.ok || String(out.success) !== "true") throw new Error(out.message || "failed");
        f.reset(); state(); st.textContent = "Thank you, it’s sent.";
      } catch (err) {
        // текст не теряем: предлагаем отправить обычным письмом
        console.warn("note:", err.message);
        st.textContent = "It didn’t go through. ";
        const a = document.createElement("a");
        a.href = "mailto:" + S.email + "?body=" + encodeURIComponent(text);
        a.textContent = "Send by e-mail";
        st.appendChild(a);
      }
      btn.disabled = false;
    });
    topBar.appendChild(f);
  }

  // Разделы; у текущего — число работ
  const sec = $("sections");
  (S.sections || []).forEach((s) => {
    if (!sec) return;
    const a = document.createElement("a");
    a.href = s.href;
    if (s.key === PAGE) {
      a.classList.add("active");
      const c = document.createElement("span");
      c.className = "count";
      c.textContent = "[" + P.length + "]";
      a.appendChild(c);
    }
    a.appendChild(document.createTextNode(s.label));
    sec.appendChild(a);
  });

  // Сетка: одна карточка на проект (обложка = первая картинка).
  // Все карточки одной высоты, ширина зависит от пропорций картинки.
  // На главной сверху — нумерованный список, номера повторяются в подписях
  const list = $("caseIndex"), num = (i) => String(i + 1).padStart(2, "0");
  if (list) P.forEach((p, pi) => {
    const li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("span");
    b.type = "button"; n.textContent = num(pi); b.append(n, p.title);
    b.addEventListener("click", () => open(pi, 0));
    li.appendChild(b); list.appendChild(li);
  });
  const grid = $("work");
  if (grid) P.forEach((p, pi) => {
    const cover = (p.images || [])[0];
    const card = document.createElement("article");
    card.className = "card";
    card.tabIndex = 0;
    card.appendChild(picture(cover, p.title, pi, true));
    const cap = document.createElement("div");
    cap.className = "cap";
    const h = document.createElement("h3");
    h.textContent = (list ? num(pi) + "  " : "") + (p.tag ? "[" + p.tag + "] " : "") + p.title;
    const m = document.createElement("p");
    m.textContent = p.meta || "";
    cap.append(h, m);
    card.appendChild(cap);
    card.addEventListener("click", () => open(pi, 0));
    card.addEventListener("keydown", (e) => { if (e.key === "Enter") open(pi, 0); });
    grid.appendChild(card);
  });

  // Низ страницы: дата обновления и права
  if ($("legal")) $("legal").textContent = "© " + new Date().getFullYear() + " " + (S.name || "") + ". All rights reserved." + (S.updated ? " · " + S.updated : "");

  // Окно проекта: все картинки + описание
  const viewer = $("viewer");
  function open(pi, k) {
    const p = P[pi];
    const holder = $("viewerImg");
    holder.innerHTML = "";
    p.images.forEach((img, j) => {
      const b = picture(img, p.title, j);
      b.id = "v" + j;
      holder.appendChild(b);
    });
    $("viewerTitle").textContent = p.title;
    $("viewerMeta").textContent = [p.tag, p.meta].filter(Boolean).join(" · ");
    $("viewerText").textContent = p.text || "";
    // Титры в конце описания: "credits": [["Design", "Maria Dym"], ...]
    const old = viewer.querySelector(".credits"); if (old) old.remove();
    if (p.credits && p.credits.length) {
      const dl = document.createElement("dl");
      dl.className = "credits";
      p.credits.forEach(([k, v]) => {
        const dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = k; dd.textContent = v; dl.append(dt, dd);
      });
      $("viewerText").after(dl);
    }
    if (viewer.showModal) viewer.showModal();
    // открываем с самого начала, чтобы первая картинка была видна целиком
    holder.scrollTop = 0;
    if (k > 0) { const t = holder.querySelector("#v" + k); if (t) holder.scrollTop = t.offsetTop - holder.offsetTop; }
  }
  if (viewer) {
    $("closeViewer").addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  }

  // Меню на телефоне
  const mm = $("mobileMenu"), mb = $("menuBtn");
  if (mm && mb) {
    const toggle = (open) => { mm.classList.toggle("open", open); mb.setAttribute("aria-expanded", open); document.body.classList.toggle("menu-open", open); };
    mb.addEventListener("click", () => toggle(true));
    $("menuClose").addEventListener("click", () => toggle(false));
    mm.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  }

  // Подгоняем имя: на компьютере — по высоте окна (вертикально), на телефоне — во всю ширину
  function fitWordmark() {
    const el = $("wordmark");
    if (!el) return;
    if (window.innerWidth <= 760) {
      el.style.fontSize = "100px";
      const w = el.parentElement.clientWidth - 2 * 14;
      el.style.fontSize = (100 * w / el.getBoundingClientRect().width) + "px";
      return;
    }
    const box = el.parentElement;
    el.style.fontSize = "200px";
    const ratio = (box.clientHeight - 20) / el.getBoundingClientRect().height;
    el.style.fontSize = Math.min(200 * ratio, box.clientWidth * 1.3) + "px";
  }
  window.addEventListener("resize", fitWordmark);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWordmark);
  fitWordmark();
})();
