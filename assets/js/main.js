const cursor = document.getElementById("cursor");
const ring = document.getElementById("cursorRing");
const bgGlow = document.getElementById("bg-glow");
let cx = 0,
  cy = 0,
  rx = 0,
  ry = 0;
let lastMove = 0;
let curRunning = false;

document.addEventListener("mousemove", (e) => {
  cx = e.clientX;
  cy = e.clientY;
  lastMove = performance.now();
  if (!curRunning) {
    curRunning = true;
    requestAnimationFrame(cursorLoop);
  }
});

document
  .querySelectorAll(
    "a, button, .chip, .w-card, .info-item, .ct-item, .stat, .drift-wall__tile",
  )
  .forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursor.classList.add("hover");
      ring.classList.add("hover");
    });
    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("hover");
      ring.classList.remove("hover");
    });
  });

function cursorLoop(ts) {
  if (cursor) {
    cursor.style.left = cx + "px";
    cursor.style.top = cy + "px";
  }
  rx += (cx - rx) * 0.15;
  ry += (cy - ry) * 0.15;
  if (ring) {
    ring.style.left = rx + "px";
    ring.style.top = ry + "px";
  }
  if (bgGlow) {
    bgGlow.style.setProperty("--mx", ((cx / window.innerWidth) * 100).toFixed(2) + "%");
    bgGlow.style.setProperty("--my", ((cy / window.innerHeight) * 100).toFixed(2) + "%");
  }
  if (ts - lastMove > 300) {
    curRunning = false;
    return;
  }
  requestAnimationFrame(cursorLoop);
}
requestAnimationFrame(cursorLoop);

const scrollerEl = document.getElementById("page-scroll");
const isMobileLayout = () => window.matchMedia("(max-width: 768px)").matches;
const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
function isAnime() { return document.documentElement.getAttribute("data-style") === "anime"; }
function reducedMotion() { return motionMedia; }

function getScrollTop() {
  if (isAnime() && scrollerEl) return scrollerEl.scrollTop;
  return isMobileLayout() || !scrollerEl
    ? window.scrollY || document.documentElement.scrollTop
    : scrollerEl.scrollTop;
}
function getScrollMax() {
  if (isAnime() && scrollerEl) return scrollerEl.scrollHeight - scrollerEl.clientHeight;
  return isMobileLayout() || !scrollerEl
    ? document.documentElement.scrollHeight - window.innerHeight
    : scrollerEl.scrollHeight - scrollerEl.clientHeight;
}
function scrollToTarget(top) {
  const behavior = isAnime() && reducedMotion().matches ? "auto" : "smooth";
  if (!isAnime() && isMobileLayout()) {
    window.scrollTo({ top, behavior });
  } else {
    scrollerEl.scrollTo({ top, behavior });
  }
}
function getOffsetTopFor(el) {
  return el.offsetTop;
}

const bar = document.getElementById("bar");
const nav = document.getElementById("nav");
const frameLabel = document.querySelector(".cinema-label-top");
const sections = document.querySelectorAll(".slide");
const links = document.querySelectorAll(".nav-list a");

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      const el = e.target;

      if (el.classList.contains("r")) {
        el.classList.toggle("v", e.isIntersecting);
      }

      if (!e.isIntersecting) return;

      el.classList.add("v");

      // Update frame counter based on Slide Index
      if (el.classList.contains("slide")) {
        const index = Array.from(sections).indexOf(el) + 1;
        const frameNum = String(index).padStart(3, "0");
        if (frameLabel)
          frameLabel.textContent = `FRAME ${frameNum}`;

        links.forEach((a) =>
          a.classList.toggle("on", a.getAttribute("href") === "#" + el.id),
        );
      }

      // Stats counter (one-shot, re-running a count-up every scroll would be noisy)
      el.querySelectorAll("[data-count]").forEach((num) => {
        if (num.classList.contains("done")) return;
        num.classList.add("done");
        const target = parseInt(num.dataset.count);
        const suffix = num.dataset.count >= 90 ? "" : "+";
        let current = 0;
        const step = target / 30;
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          num.textContent =
            Math.floor(current) + (current >= target ? suffix : "");
          if (current >= target) clearInterval(timer);
        }, 30);
      });

    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
);

document.querySelectorAll(".r, .slide").forEach((el) => io.observe(el));

// rAF-throttled: max 1x style write per frame walau scroll event nge-fire puluhan kali
let scrollScheduled = false;
function resetKinetic() {
  document.querySelectorAll(".slide[data-kinetic]").forEach((el) => {
    el.removeAttribute("data-kinetic");
    el.style.removeProperty("--kinetic-y");
  });
}
function applyKinetic() {
  // Native scroll only; called inside one rAF, never self-scheduling idle.
  if (!scrollerEl || !isAnime() || reducedMotion().matches) { resetKinetic(); return; }
  const viewportHeight = scrollerEl.clientHeight || window.innerHeight;
  sections.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const progress = (viewportHeight - rect.top) / (viewportHeight + rect.height);
    const shift = Math.max(-12, Math.min(12, (progress - 0.5) * 24));
    el.setAttribute("data-kinetic", "active");
    el.style.setProperty("--kinetic-y", shift.toFixed(2) + "px");
  });
}
function handleScroll() {
  if (scrollScheduled) return;
  scrollScheduled = true;
  requestAnimationFrame(() => {
    scrollScheduled = false;
    const y = getScrollTop();
    // Nav backdrop
    if (nav) nav.classList.toggle("scrolled", y > 20);
    // Progress bar — scaleX, bukan width (ga picu layout)
    const max = getScrollMax();
    const ratio = max > 0 ? Math.min(y / max, 1) : 0;
    if (bar && isAnime()) {
      // Anime gauge is a vertical ink rail: fill on the Y axis.
      bar.style.transform = "scaleY(" + ratio + ")";
    } else if (bar) {
      bar.style.transform = "scaleX(" + ratio + ")";
    }
    if (isAnime()) applyKinetic();
    if (isAnime()) updateAnimeRail();
  });
}

// Desktop: the cinema-frame container scrolls.
if (scrollerEl) scrollerEl.addEventListener("scroll", handleScroll, { passive: true });
// Mobile: the window/document scrolls (see CSS @media max-width:768px,
// where #page-scroll becomes position:static/overflow:visible).
window.addEventListener("scroll", handleScroll, { passive: true });
window.addEventListener("resize", handleScroll, { passive: true });
motionMedia.addEventListener?.("change", () => {
  if (!isAnime()) return;
  if (reducedMotion().matches) resetKinetic(); else handleScroll();
});

// Drawer (mobile hamburger menu) — defined before the anchor click handler
// below so closeDrawer() is unambiguously available when links are clicked.
const hbg = document.getElementById("hbg");
const drawer = document.getElementById("drawer");
let openDrawerState = false;
if (hbg) hbg.addEventListener("click", () => {
  openDrawerState = !openDrawerState;
  drawer.classList.toggle("show", openDrawerState);
});
function closeDrawer() {
  openDrawerState = false;
  drawer.classList.remove("show");
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      const offset = getOffsetTopFor(target);
      scrollToTarget(offset);
      if (typeof closeDrawer === "function") closeDrawer();
    }
  });
});

// ── ANIME CHAPTER RAIL ──
// Injected only for the anime style; classic never creates these nodes.
const ANIME_CHAPTER_LABELS = {
  home: "Prologue",
  about: "About",
  gallery: "Gallery",
  skills: "Skills",
  workflow: "Process",
  services: "Services",
  portfolio: "Work",
  statistic: "Stats",
  contact: "Contact",
};
var animeRail = null;

function setupAnimeRail() {
  if (!isAnime()) return;
  const clip = document.getElementById("page-clip");
  if (!clip || clip.querySelector(".anime-rail")) return;
  const rail = document.createElement("nav");
  rail.className = "anime-rail";
  rail.setAttribute("aria-label", "Chapters");
  const head = document.createElement("span");
  head.className = "anime-rail-head";
  head.textContent = "CH";
  rail.appendChild(head);
  Array.from(sections).forEach((section, index) => {
    const id = section.id;
    if (!id) return;
    const link = document.createElement("a");
    link.className = "anime-rail-item";
    link.href = "#" + id;
    link.dataset.chapter = id;
    const num = id === "home" ? "00" : String(index + 1).padStart(2, "0");
    link.innerHTML = "<b>" + num + "</b><em>" + (ANIME_CHAPTER_LABELS[id] || id) + "</em>";
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToTarget(getOffsetTopFor(section));
      if (typeof closeDrawer === "function") closeDrawer();
    });
    rail.appendChild(link);
  });
  clip.appendChild(rail);
  animeRail = rail;
  updateAnimeRail();
}

function updateAnimeRail() {
  if (!animeRail || !scrollerEl) return;
  const probe = scrollerEl.scrollTop + scrollerEl.clientHeight * 0.35;
  let activeId = "";
  Array.from(sections).forEach((section) => {
    if (section.offsetTop <= probe) activeId = section.id;
  });
  animeRail.querySelectorAll(".anime-rail-item").forEach((item) => {
    const on = item.dataset.chapter === activeId;
    item.classList.toggle("is-active", on);
    if (on) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  });
}

setupAnimeRail();

document.querySelectorAll(".magnetic").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    if (isAnime()) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.25;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.25;
    btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-2px)`;
  });
  btn.addEventListener("mouseleave", () => (btn.style.transform = ""));
});

function openLb(src) {
  const lb = document.createElement("div");
  lb.className = "lb";
  lb.innerHTML = `<img src="${src}" alt="">`;
  lb.onclick = () => lb.remove();
  document.body.appendChild(lb);
}

// ── PORTFOLIO FILTER + PAGINATION ──
const PORT_PAGE_SIZE = 6;
let portFilter = "all";
let portPage = 1;

function portCards() {
  return Array.from(document.querySelectorAll("#portfolio .w-card"));
}

function portVisible(cards) {
  return cards.filter((c) => portFilter === "all" || c.dataset.cat === portFilter);
}

function portTotalPages(count) {
  return Math.max(1, Math.ceil(count / PORT_PAGE_SIZE));
}

function renderPortfolio() {
  const all = portCards();
  const visible = portVisible(all);
  const total = portTotalPages(visible.length);
  portPage = Math.min(portPage, total);

  const start = (portPage - 1) * PORT_PAGE_SIZE;
  const end = start + PORT_PAGE_SIZE;

  all.forEach((c) => {
    const match = visible.includes(c);
    const inPage = match && visible.indexOf(c) >= start && visible.indexOf(c) < end;
    if (inPage) {
      c.classList.remove("hidden");
      c.style.opacity = "1";
      c.style.transform = "";
    } else {
      c.style.opacity = "0";
      c.style.transform = "scale(0.9)";
      setTimeout(() => c.classList.add("hidden"), 200);
    }
  });

  const ind = document.getElementById("portInd");
  const prev = document.getElementById("portPrev");
  const next = document.getElementById("portNext");
  if (ind) ind.textContent = `${portPage} / ${total}`;
  if (prev) prev.disabled = portPage <= 1;
  if (next) next.disabled = portPage >= total;
}

document.querySelectorAll(".flt[data-f]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".flt[data-f]").forEach((b) => b.classList.remove("on"));
    btn.classList.add("on");
    portFilter = btn.dataset.f;
    portPage = 1;
    renderPortfolio();
  });
});

document.getElementById("portPrev")?.addEventListener("click", () => {
  if (portPage > 1) { portPage--; renderPortfolio(); }
});
document.getElementById("portNext")?.addEventListener("click", () => {
  portPage++; renderPortfolio();
});

renderPortfolio(); // initial paint — page 1

const cars = {};
function initCar(id) {
  const el = document.getElementById(id);
  if (!el) return;
  cars[id] = { cur: 0, total: el.querySelectorAll(".car-slide").length };
}
function carGo(id, numId, dir) {
  if (!cars[id]) initCar(id);
  const c = cars[id];
  c.cur = (c.cur + dir + c.total) % c.total;
  document.getElementById(id).querySelector(".car-track").style.transform =
    `translateX(-${c.cur * 100}%)`;
  if (numId) document.getElementById(numId).textContent = c.cur + 1;
}
window.carNext = (id, numId) => carGo(id, numId, 1);
window.carPrev = (id, numId) => carGo(id, numId, -1);
window.addEventListener("load", () => {
  ["mobCar"].forEach(initCar); // hanya mobCar yg ada di DOM
});

document.querySelectorAll("img:not(.avatar-img)").forEach((img) => {
  img.addEventListener(
    "error",
    () => {
      const fallback = document.createElement("div");
      fallback.className = `${img.className || ""} img-fallback-box`.trim();
      fallback.textContent = img.alt
        ? `${img.alt} preview unavailable`
        : "Preview unavailable";
      if (img.onclick) fallback.onclick = img.onclick;
      img.replaceWith(fallback);
    },
    { once: true },
  );
});

const GSCRIPT =
  "https://script.google.com/macros/s/AKfycbwgIf3vi8t7ytRhMmvceOYm_cj9QzlT4Ll__n9IWYllqSKedbToITi57yTeTOAGa9hY/exec";
const cfEl = document.getElementById("cf");
if (cfEl) cfEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const btn = document.getElementById("sbtn");
  btn.disabled = true;
  btn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> Sending…';
  fetch(GSCRIPT, { method: "POST", body: new FormData(e.target) })
    .then(() => {
      const ok = document.getElementById("form-ok");
      ok.style.display = "block";
      e.target.reset();
      btn.disabled = false;
      btn.innerHTML = '<i class="bx bx-send"></i> Send Message';
      setTimeout(() => (ok.style.display = "none"), 6000);
    })
    .catch(() => {
      btn.disabled = false;
      btn.innerHTML = '<i class="bx bx-send"></i> Send Message';
    });
});

const photo = document.querySelector(".photo-frame img");

function updateImageWithEffect(newSrc) {
  photo.classList.add("animate-effect");

  setTimeout(() => {
    photo.src = newSrc;
  }, 200);

  setTimeout(() => {
    photo.classList.remove("animate-effect");
  }, 400);
}

if (photo) {
  // Warm hover-swap images setelah load biar hover pertama ga nunggu download
  window.addEventListener("load", () => {
    ["assets/img/dw/hehe1.webp", "assets/img/dw/hehe.webp"].forEach((src) => {
      const im = new Image();
      im.src = src;
    });
  });

  photo.addEventListener("mouseover", () => {
    updateImageWithEffect("assets/img/dw/hehe1.webp");
  });

  photo.addEventListener("mouseout", () => {
    updateImageWithEffect("assets/img/dw/hehe.webp");
  });
}
// 1. Fungsi untuk Counter Angka (0% -> target%)
function animateCounter(el, target) {
  let current = 0;
  const duration = 1500; // durasi dalam ms
  const step = target / (duration / 20); // 20ms per update

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = Math.floor(target) + "%";
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current) + "%";
    }
  }, 20);
}

// 2. Fungsi Utama Animasi
function runSkillAnimations(card) {
  if (isAnime() && reducedMotion().matches) return;
  const bar = card.querySelector(".sk-bar-fill");
  const label = card.querySelector(".sk-bar-label span:last-child");
  const targetVal = parseFloat(bar.dataset.w) * 100;
  
  // Reset awal
  bar.style.transform = `scaleX(0)`;
  label.textContent = "0%";
  
  // Trigger Animasi (sedikit delay agar smooth)
  setTimeout(() => {
    bar.style.transform = `scaleX(${bar.dataset.w})`;
    animateCounter(label, targetVal);
  }, 200);
}

// Badge glow + progress bar — JALAN HANYA SAAT HOVER card (bukan otomatis pas scroll)
document.querySelectorAll('.sk-card').forEach((card) => {
  let badgeTimer = null;
  card.addEventListener('mouseenter', () => {
    runSkillAnimations(card);
    const items = card.querySelectorAll('.sk-row');
    let idx = 0;
    const tick = () => {
      items.forEach((it) => it.querySelector('.badge').classList.remove('highlight'));
      if (idx < items.length) {
        items[idx].querySelector('.badge').classList.add('highlight');
        idx++;
        badgeTimer = setTimeout(tick, 300);
      }
    };
    tick();
  });
  card.addEventListener('mouseleave', () => {
    clearTimeout(badgeTimer);
    card.querySelectorAll('.badge').forEach((b) => b.classList.remove('highlight'));
    const bar = card.querySelector(".sk-bar-fill");
    if (bar) {
      bar.style.transform = "scaleX(0)";
      const label = card.querySelector(".sk-bar-label span:last-child");
      if (label) label.textContent = "0%";
    }
  });
});

// ── State terpusat ────────────────────────────────────────────
const ChatState = {
  sessionId: null,
  // Array of { sender, message } yang sudah dirender di DOM
  rendered: [],
  // Jumlah baris yang udah kita kirim ke server (pending write)
  pendingServerRows: 0,
  // Lock: true saat sedang animasi typing atau transisi
  animating: false,
  pollingTimer: null,
};

// ── Init session ──────────────────────────────────────────────
function initSession() {
  let id = localStorage.getItem("ianoBotSession");
  if (!id) {
    id = "session_" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("ianoBotSession", id);
  }
  ChatState.sessionId = id;
}

// ── DOM refs ──────────────────────────────────────────────────
const chatFab     = document.getElementById("chatFab");
const chatWindow  = document.getElementById("chatWindow");
const closeChat   = document.getElementById("closeChat");
const chatBody    = document.getElementById("chatBody");
const chatInput   = document.getElementById("chatInput");
const sendChatBtn = document.getElementById("sendChatBtn");
const chatOptions = document.querySelectorAll(".chat-opt");

// ── Jawaban lokal untuk template buttons ──────────────────────
const botAnswers = {
  stack:        "Gwa biasa pake MERN/MEVN stack, tapi belakangan sering megang Laravel, Next.js, sama Python buat automation. Cek section Skills ya!",
  avail:        "Saat ini gwa lagi ga available sih buat full-time role, tapi gwa bisa considering kalo ada part-time project based! Mau ngobrol lebih lanjut? Langsung WA aja di section Contact.",
  typing:       "Hobi aja sih dari dulu main 10fastfingers & Monkeytype jaman kuliah hahaha. Lumayan ngebantu ngetik code cepet tanpa mikirin keyboard.",
  wpm_game:     "Mau adu cepet ngetik? Klik tombol 'Beat My WPM!' di section Home ya, nanti bakal muncul modal game-nya!",
  coding_stats: "Penasaran sama jam terbang gwa? Klik icon bar chart di box 'Years Experience' di section Home buat liat statistik GitHub & WakaTime gwa.",
};

// ── Render helpers ────────────────────────────────────────────
function buildMsgEl(sender, text) {
  const div = document.createElement("div");
  div.className = `chat-msg ${sender}`;
  div.textContent = text;
  return div;
}

function buildTypingEl() {
  const div = document.createElement("div");
  div.className = "chat-msg bot";
  div.id = "__typing__";
  div.innerHTML = `
    <div class="typing-indicator" style="padding:0 4px;margin:0;">
      <span></span><span></span><span></span>
    </div>`;
  return div;
}
 
function scrollBottom() {
  chatBody.scrollTop = chatBody.scrollHeight;
}
 
// Tambah satu baris ke DOM + state, tanpa polling interference
function appendMsg(sender, text) {
  ChatState.rendered.push({ sender, message: text });
  chatBody.appendChild(buildMsgEl(sender, text));
  scrollBottom();
}
 
// Full re-render dari array (dipakai pas load awal)
function renderAll(history) {
  chatBody.innerHTML = '<div class="chat-msg bot">Halo! Gwa asisten virtualnya rıan. Mau tanya apa nih?</div>';
  history.forEach(({ sender, message }) => {
    if (message && message.toString().trim()) {
      chatBody.appendChild(buildMsgEl(sender, message));
    }
  });
  scrollBottom();
}
 
// ── Polling ───────────────────────────────────────────────────
// Hash sederhana buat detect perubahan konten server
function hashHistory(arr) {
  return arr.map((r) => `${r.sender}|${r.message}`).join("||");
}
 
let lastServerHash = "";
 
async function poll() {
  // Jangan ganggu kalau lagi animasi
  if (ChatState.animating) return;
 
  let history;
  try {
    const res = await fetch(
      `${GSCRIPT}?action=getChat&sessionId=${ChatState.sessionId}&t=${Date.now()}`
    );
    history = await res.json();
  } catch {
    return; // network error, skip
  }
 
  const newHash = hashHistory(history);
 
  // Kalau konten sama, skip
  if (newHash === lastServerHash) return;
 
  // Hitung berapa baris server yang "extra" di luar yang kita tunggu
  // rendered.length = jumlah baris yang udah ada di layar
  // pendingServerRows = jumlah baris yang kita kirim tapi server belum tentu confirm
  const expectedMin = ChatState.rendered.length - ChatState.pendingServerRows;
 
  if (history.length <= expectedMin) {
    // Server belum up-to-date (data lebih sedikit dari ekspektasi), skip
    return;
  }
 
  // Ada baris baru dari server yang belum ada di layar
  // Cek apakah ada baris di luar yang udah kita render
  if (history.length > ChatState.rendered.length) {
    // Ambil baris-baris baru
    const newRows = history.slice(ChatState.rendered.length);
 
    for (const row of newRows) {
      if (!row.message || !row.message.toString().trim()) continue;
 
      // Kalau itu bot reply (kemungkinan dari spreadsheet manual)
      if (row.sender === "bot") {
        ChatState.animating = true;
        chatBody.appendChild(buildTypingEl());
        scrollBottom();
 
        await new Promise((r) => setTimeout(r, 1200));
 
        const tyEl = document.getElementById("__typing__");
        if (tyEl) tyEl.remove();
        appendMsg("bot", row.message);
        ChatState.animating = false;
      } else {
        appendMsg(row.sender, row.message);
      }
    }
 
    // Reset pending counter — server udah caught up
    ChatState.pendingServerRows = 0;
    lastServerHash = hashHistory(history);
    return;
  }
 
  // Jumlah sama tapi hash beda → konten berubah (edit di spreadsheet)
  // Re-render bersih
  ChatState.rendered = history.filter((r) => r.message && r.message.toString().trim());
  renderAll(ChatState.rendered);
  ChatState.pendingServerRows = 0;
  lastServerHash = newHash;
}
 
// ── Load awal saat chat dibuka ────────────────────────────────
async function loadInitial() {
  try {
    const res = await fetch(
      `${GSCRIPT}?action=getChat&sessionId=${ChatState.sessionId}&t=${Date.now()}`
    );
    const history = await res.json();
    const valid = history.filter((r) => r.message && r.message.toString().trim());
    ChatState.rendered = valid;
    ChatState.pendingServerRows = 0;
    lastServerHash = hashHistory(valid);
    if (valid.length > 0) renderAll(valid);
  } catch {
    // Kalau gagal, biarkan greeting default tetap tampil
  }
}
 
// ── Kirim pesan user (input manual) ──────────────────────────
async function sendCustomMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
 
  // Render lokal SEGERA
  appendMsg("user", text);
  // Tandai 1 baris pending ke server
  ChatState.pendingServerRows += 1;
 
  // Kirim ke server (background)
  const fd = new FormData();
  fd.append("action", "chat");
  fd.append("sessionId", ChatState.sessionId);
  fd.append("sender", "user");
  fd.append("message", text);
  fd.append("isTemplate", "false");
 
  try {
    await fetch(GSCRIPT, { method: "POST", body: fd });
    // Server confirmed write, kurangi pending
    ChatState.pendingServerRows = Math.max(0, ChatState.pendingServerRows - 1);
  } catch {
    ChatState.pendingServerRows = Math.max(0, ChatState.pendingServerRows - 1);
  }
}
 
// ── Template button click ─────────────────────────────────────
if (chatOptions) chatOptions.forEach((btn) => {
  btn.addEventListener("click", async () => {
    const qText = btn.textContent.trim();
    const qKey  = btn.dataset.q || "default";
    const botReply = botAnswers[qKey] || "Gwa asisten virtualnya rıan. Mau ngobrol apa nih?";
 
    // Disable tombol sementara
    const optionsEl = document.getElementById("chatOptions");
    optionsEl.style.opacity = "0.5";
    optionsEl.style.pointerEvents = "none";
 
    // 1. Render user message lokal SEGERA
    appendMsg("user", qText);
    ChatState.pendingServerRows += 1; // pending: user row
 
    // 2. Kirim user message ke server (background, jangan tunggu)
    const fdUser = new FormData();
    fdUser.append("action", "chat");
    fdUser.append("sessionId", ChatState.sessionId);
    fdUser.append("sender", "user");
    fdUser.append("message", qText);
    fdUser.append("isTemplate", "true");
    fetch(GSCRIPT, { method: "POST", body: fdUser })
      .then(() => { ChatState.pendingServerRows = Math.max(0, ChatState.pendingServerRows - 1); })
      .catch(() => { ChatState.pendingServerRows = Math.max(0, ChatState.pendingServerRows - 1); });
 
    // 3. Typing animation
    ChatState.animating = true;
    chatBody.appendChild(buildTypingEl());
    scrollBottom();
 
    await new Promise((r) => setTimeout(r, 1000));
 
    const tyEl = document.getElementById("__typing__");
    if (tyEl) tyEl.remove();
 
    // 4. Render bot reply lokal
    appendMsg("bot", botReply);
    ChatState.pendingServerRows += 1; // pending: bot row
 
    ChatState.animating = false;
 
    // 5. Kirim bot reply ke server (background)
    const fdBot = new FormData();
    fdBot.append("action", "chat");
    fdBot.append("sessionId", ChatState.sessionId);
    fdBot.append("sender", "bot");
    fdBot.append("message", botReply);
    fdBot.append("isTemplate", "true");
    fetch(GSCRIPT, { method: "POST", body: fdBot })
      .then(() => { ChatState.pendingServerRows = Math.max(0, ChatState.pendingServerRows - 1); })
      .catch(() => { ChatState.pendingServerRows = Math.max(0, ChatState.pendingServerRows - 1); });
 
    optionsEl.style.opacity = "1";
    optionsEl.style.pointerEvents = "auto";
  });
});
 
// ── Event listeners ───────────────────────────────────────────
if (chatFab) {
  chatFab.addEventListener("click", () => {
    chatWindow.classList.add("open");
    loadInitial();
    ChatState.pollingTimer = setInterval(poll, 3000);
  });
}

if (closeChat) {
  closeChat.addEventListener("click", () => {
    chatWindow.classList.remove("open");
    clearInterval(ChatState.pollingTimer);
  });
}

if (sendChatBtn) sendChatBtn.addEventListener("click", sendCustomMessage);
if (chatInput)
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendCustomMessage();
  });
 
// Init
initSession();

// --- BEAT WPM MODAL LOGIC ---
const wpmModal = document.getElementById('wpmModal');
const wpmTrigger = document.getElementById('wpmTrigger');
const wpmClose = document.getElementById('wpmClose');
const wpmNameModal = document.getElementById("wpmNameModal");
const wpmPlayerName = document.getElementById("wpmPlayerName");
const btnSubmitName = document.getElementById("btnSubmitName");
const btnCancelName = document.getElementById("btnCancelName");
const typTarget = document.getElementById('typTarget');
const typInput = document.getElementById('typInput');
const typWPM = document.getElementById('typWPM');
const typAcc = document.getElementById('typAcc');
const typTimer = document.getElementById('typTimer');
const typReset = document.getElementById('typReset');

const originalText = typTarget ? typTarget.innerText : "";
let startTime = null;
let typingInterval = null;
if (typInput) typInput.addEventListener("paste", (e) => {
  e.preventDefault();
  // Opsional: ganti text target sementara buat nge-troll yang copas
  typTarget.innerText = "Eits, dilarang copas! Ketik manual dong bos 😜";
  setTimeout(() => {
    typTarget.innerText = originalText;
  }, 2000);
});
// Buka Tutup Modal
if(wpmTrigger) {
  wpmTrigger.addEventListener('click', () => {
    wpmModal.classList.add('open');
    typInput.focus(); // Langsung auto focus ke input
  });
}
if (wpmClose) wpmClose.addEventListener('click', () => wpmModal.classList.remove('open'));

// Tutup modal kalo klik area luar box
if (wpmModal) {
  wpmModal.addEventListener('click', (e) => {
    if (e.target === wpmModal) wpmModal.classList.remove('open');
  });
}

function calculateStats() {
  const typedText = typInput.value;
  const timeElapsed = (Date.now() - startTime) / 1000 / 60; // dalam menit
  
  // WPM (1 kata = 5 karakter)
  const wordsTyped = typedText.length / 5;
  const wpm = Math.round(wordsTyped / timeElapsed) || 0;
  
  // Akurasi
  let correctChars = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === originalText[i]) correctChars++;
  }
  const accuracy = Math.round((correctChars / Math.max(typedText.length, 1)) * 100);

  typWPM.innerText = wpm;
  typAcc.innerText = accuracy + '%';
  
  // Kalau selesai ngetik semuanya
  if (typedText === originalText) {
    clearInterval(typingInterval);
    typInput.disabled = true;
    typInput.style.borderColor = "var(--green)";

    if (wpm > 95) {
      typWPM.style.color = "var(--green)";
      typWPM.innerText += " 🔥 (You Win!)";
    }

    // Tampilkan modal custom input nama, kosongkan input sebelumnya
    wpmPlayerName.value = "";
    wpmNameModal.style.display = "flex";
    wpmNameModal.classList.add("open");
    wpmPlayerName.focus();

    // Remove event listener lama biar ga numpuk duplikasi submit saat test ulang
    btnSubmitName.onclick = null;
    btnCancelName.onclick = null;

    // Aksi ketika tombol Submit Score ditekan
    btnSubmitName.onclick = () => {
      let playerName = wpmPlayerName.value.trim() || "Anonymous";

      // Tutup modal nama
      wpmNameModal.style.display = "none";
      wpmNameModal.classList.remove("open");

      // Beri feedback loading ke user di text target utama
      typTarget.innerText = "⏳ Lagi nyimpen skor lu ke database...";
      typTarget.style.color = "var(--gold)";

      const fd = new FormData();
      fd.append("action", "save_wpm");
      fd.append("name", playerName);
      fd.append("wpm", wpm);
      fd.append("accuracy", accuracy);

      fetch(GSCRIPT, { method: "POST", body: fd })
        .then((res) => res.json())
        .then((data) => {
          if (data.status === "success") {
            typTarget.innerText = `✅ Mantap ${playerName}! Skor lu udah sukses disimpen ke Leaderboard.`;
            typTarget.style.color = "var(--green)";
          } else {
            throw new Error();
          }
        })
        .catch(() => {
          typTarget.innerText =
            "❌ Yahh, gagal nyimpen ke database. Cek konfigurasi / koneksi lu.";
          typTarget.style.color = "var(--red)";
        });
    };

    // Aksi ketika tombol Cancel ditekan
    btnCancelName.onclick = () => {
      wpmNameModal.style.display = "none";
      wpmNameModal.classList.remove("open");
      typTarget.innerText =
        "Skor tidak disimpan. Tekan tombol reset untuk mencoba kembali.";
    };
  }
}

if (typInput) typInput.addEventListener('input', () => {
  if (!startTime && typInput.value.length > 0) {
    startTime = Date.now();
    typingInterval = setInterval(() => {
      const s = Math.floor((Date.now() - startTime) / 1000);
      typTimer.innerText = s + 's';
    }, 1000);
  }
  calculateStats();
});

if (typReset) typReset.addEventListener('click', () => {
  clearInterval(typingInterval);
  startTime = null;
  typInput.value = '';
  typInput.disabled = false;
  typInput.style.borderColor = 'var(--line2)';
  typWPM.innerText = '0';
  typWPM.style.color = 'var(--gold)';
  typAcc.innerText = '100%';
  typTimer.innerText = '0s';
  typTarget.innerText = originalText;
  typTarget.style.color = "var(--text)";
  typInput.focus();
});

// ── LIVE LEADERBOARD LOGIC ──
const wpmLeaderboardBtn = document.getElementById('wpmLeaderboardBtn');
const wpmLeaderboardModal = document.getElementById('wpmLeaderboardModal');
const closeLeaderboardBtn = document.getElementById('closeLeaderboardBtn');
const leaderboardLoading = document.getElementById('leaderboardLoading');
const leaderboardTable = document.getElementById('leaderboardTable');
const leaderboardRows = document.getElementById('leaderboardRows');

// Efek hover membesar dikit pada icon piala
if(wpmLeaderboardBtn) {
  wpmLeaderboardBtn.addEventListener('mouseenter', () => wpmLeaderboardBtn.style.transform = 'scale(1.2)');
  wpmLeaderboardBtn.addEventListener('mouseleave', () => wpmLeaderboardBtn.style.transform = 'scale(1)');
  
  // Klik icon piala buat buka leaderboard
  wpmLeaderboardBtn.addEventListener('click', () => {
    wpmLeaderboardModal.style.display = 'flex';
    wpmLeaderboardModal.classList.add('open');
    
    // Tampilkan loading, sembunyikan tabel dulu
    leaderboardLoading.style.display = 'block';
    leaderboardLoading.innerText = '⏳ Loading data...';
    leaderboardTable.style.display = 'none';
    leaderboardRows.innerHTML = '';
    
    // Tarik data dari GSCRIPT
    fetch(`${GSCRIPT}?action=get_leaderboard`)
      .then(res => res.json())
      .then(data => {
        leaderboardLoading.style.display = 'none';
        
        if(data.length === 0) {
          leaderboardLoading.style.display = 'block';
          leaderboardLoading.innerText = '📭 Belum ada skor yang tercatat.';
          return;
        }
        
        // Buat baris tabel berdasarkan data yang dapet
        data.forEach((row, index) => {
          let medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`;
          let highlightStyle = index === 0 ? 'color: var(--gold); font-weight: 600;' : '';
          
          let tr = document.createElement('tr');
          tr.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
          tr.innerHTML = `
            <td style="padding: 0.7rem 0.5rem; font-size: 1.1rem;">${medal}</td>
            <td style="padding: 0.7rem 0.5rem; ${highlightStyle}">${row.name}</td>
            <td style="padding: 0.7rem 0.5rem; text-align: center; font-weight: 500; color: var(--green);">${Math.round(row.wpm)}</td>
            <td style="padding: 0.7rem 0.5rem; text-align: center; color: #9ea1ad;">${row.accuracy}</td>
          `;
          leaderboardRows.appendChild(tr);
        });
        
        leaderboardTable.style.display = 'table';
      })
      .catch(() => {
        leaderboardLoading.style.display = 'block';
        leaderboardLoading.innerText = '❌ Gagal memuat leaderboard.';
      });
  });
}

// Tutup modal Leaderboard
if(closeLeaderboardBtn) {
  closeLeaderboardBtn.addEventListener('click', () => {
    wpmLeaderboardModal.style.display = 'none';
    wpmLeaderboardModal.classList.remove('open');
  });
}

// --- EXPERIENCE / CODING STATS MODAL LOGIC ---
const expModal = document.getElementById('expModal');
const expTrigger = document.getElementById('expTrigger');
const expClose = document.getElementById('expClose');

// Buka Modal
if (expTrigger) {
  expTrigger.addEventListener('click', () => {
    expModal.classList.add('open');
  });
}

// Tutup Modal dari tombol X
if (expClose) {
  expClose.addEventListener('click', () => {
    expModal.classList.remove('open');
  });
}

// Tutup Modal kalo klik area luar box (background gelap)
if (expModal) {
  expModal.addEventListener('click', (e) => {
    if (e.target === expModal) expModal.classList.remove('open');
  });
}

// ── DRIFT WALL (ReactBits DriftWall — vanilla port) ──────────
(function () {
  const IMAGES = [
    ["assets/img/b. Main Dashboard.png", "Main Dashboard"],
    ["assets/img/a. Room Availability Tooltip.png", "Room Availability Tooltip"],
    ["assets/img/c. Forecast Market Segment Dashboard.png", "Forecast Dashboard"],
    ["assets/img/d. Market Segment 2 & 3.png", "Market Segment"],
    ["assets/img/e. Dynamic Chart.png", "Dynamic Chart"],
    ["assets/img/f. Role Based Access Control.png", "Role Based Access"],
    ["assets/img/1. multiple-properties.png", "Multiple Properties"],
    ["assets/img/2. dashboard-view.png", "Dashboard View"],
    ["assets/img/3. dashboard-custom.png", "Custom Dashboard"],
    ["assets/img/4. dashboard-intuitive.png", "Intuitive Dashboard"],
    ["assets/img/5. folio-listing-frontdesk.png", "Front Desk Folio"],
    ["assets/img/6. room-availability.png", "Room Availability"],
    ["assets/img/7. room-availability-move-rsv-dragndrop.png", "Drag & Drop Booking"],
    ["assets/img/8. floor-plan.png", "Floor Plan"],
    ["assets/img/9. create-reservation.png", "Create Reservation"],
    ["assets/img/10. edit-guest-profile.png", "Edit Guest Profile"],
    ["assets/img/11. night-audit-precheck.png", "Night Audit"],
    ["assets/img/12. housekeeping-shifting.png", "Housekeeping Shifting"],
    ["assets/img/13. housekeeping-rosting.png", "Housekeeping Rostering"],
    ["assets/img/14. housekeeping-room.png", "Housekeeping Room"],
    ["assets/img/15. housekeeping-scheduler.png", "Housekeeping Scheduler"],
    ["assets/img/16. housekeeping-scheduler-list.png", "Scheduler List"],
    ["assets/img/17. rate-setup.png", "Rate Setup"],
    ["assets/img/18. event-management-timeline.png", "Event Timeline"],
    ["assets/img/19. booking-engine-analytics.png", "Booking Analytics"],
    ["assets/img/20. role-management.png", "Role Management"],
    ["assets/img/21. role-template.png", "Role Template"],
    ["assets/img/mobs/1.png", "Mobile UI"],
    ["assets/img/mobs/2.png", "Mobile UI"],
    ["assets/img/mobs/3.png", "Mobile UI"],
    ["assets/img/mobs/4.png", "Mobile UI"],
    ["assets/img/mobs/5.png", "Mobile UI"],
    ["assets/img/mobs/6.png", "Mobile UI"],
    ["assets/img/mobs/7.png", "Mobile UI"],
    ["assets/img/mobs/8.png", "Mobile UI"],
    ["assets/img/mobs/9.png", "Mobile UI"],
    ["assets/img/mobs/10.png", "Mobile UI"],
    ["assets/img/mobs/11.png", "Mobile UI"],
    ["assets/img/mainpage.png", "IanPlayer"],
    ["assets/img/dashboard-expert.png", "Dashboard Expert"],
    ["assets/img/proto.png", "Vape Thing UI"],
    ["assets/img/whatsapp.png", "WhatsApp Redesign"],
    ["assets/img/compas/Kompas.png", "Kompas Redesign"],
    ["assets/img/calligraphsy/1. Landing Guest.png", "Calligraphy System"],
  ];

  const THUMBS = {
    "assets/img/b. Main Dashboard.png": "assets/img/dw/b-main-dashboard.webp",
    "assets/img/a. Room Availability Tooltip.png": "assets/img/dw/a-room-tooltip.webp",
    "assets/img/c. Forecast Market Segment Dashboard.png": "assets/img/dw/c-forecast.webp",
    "assets/img/d. Market Segment 2 & 3.png": "assets/img/dw/d-market-segment.webp",
    "assets/img/e. Dynamic Chart.png": "assets/img/dw/e-dynamic-chart.webp",
    "assets/img/f. Role Based Access Control.png": "assets/img/dw/f-role-access.webp",
    "assets/img/1. multiple-properties.png": "assets/img/dw/1. multiple-properties.webp",
    "assets/img/2. dashboard-view.png": "assets/img/dw/2. dashboard-view.webp",
    "assets/img/3. dashboard-custom.png": "assets/img/dw/3. dashboard-custom.webp",
    "assets/img/4. dashboard-intuitive.png": "assets/img/dw/4. dashboard-intuitive.webp",
    "assets/img/5. folio-listing-frontdesk.png": "assets/img/dw/5. folio-listing-frontdesk.webp",
    "assets/img/6. room-availability.png": "assets/img/dw/6. room-availability.webp",
    "assets/img/7. room-availability-move-rsv-dragndrop.png": "assets/img/dw/7. room-availability-move-rsv-dragndrop.webp",
    "assets/img/8. floor-plan.png": "assets/img/dw/8. floor-plan.webp",
    "assets/img/9. create-reservation.png": "assets/img/dw/9. create-reservation.webp",
    "assets/img/10. edit-guest-profile.png": "assets/img/dw/10. edit-guest-profile.webp",
    "assets/img/11. night-audit-precheck.png": "assets/img/dw/11. night-audit-precheck.webp",
    "assets/img/12. housekeeping-shifting.png": "assets/img/dw/12. housekeeping-shifting.webp",
    "assets/img/13. housekeeping-rosting.png": "assets/img/dw/13. housekeeping-rosting.webp",
    "assets/img/14. housekeeping-room.png": "assets/img/dw/14. housekeeping-room.webp",
    "assets/img/15. housekeeping-scheduler.png": "assets/img/dw/15. housekeeping-scheduler.webp",
    "assets/img/16. housekeeping-scheduler-list.png": "assets/img/dw/16. housekeeping-scheduler-list.webp",
    "assets/img/17. rate-setup.png": "assets/img/dw/17. rate-setup.webp",
    "assets/img/18. event-management-timeline.png": "assets/img/dw/18. event-management-timeline.webp",
    "assets/img/19. booking-engine-analytics.png": "assets/img/dw/19. booking-engine-analytics.webp",
    "assets/img/20. role-management.png": "assets/img/dw/20. role-management.webp",
    "assets/img/21. role-template.png": "assets/img/dw/21. role-template.webp",
    "assets/img/mobs/1.png": "assets/img/dw/mobs-1.webp",
    "assets/img/mobs/2.png": "assets/img/dw/mobs-2.webp",
    "assets/img/mobs/3.png": "assets/img/dw/mobs-3.webp",
    "assets/img/mobs/4.png": "assets/img/dw/mobs-4.webp",
    "assets/img/mobs/5.png": "assets/img/dw/mobs-5.webp",
    "assets/img/mobs/6.png": "assets/img/dw/mobs-6.webp",
    "assets/img/mobs/7.png": "assets/img/dw/mobs-7.webp",
    "assets/img/mobs/8.png": "assets/img/dw/mobs-8.webp",
    "assets/img/mobs/9.png": "assets/img/dw/mobs-9.webp",
    "assets/img/mobs/10.png": "assets/img/dw/mobs-10.webp",
    "assets/img/mobs/11.png": "assets/img/dw/mobs-11.webp",
    "assets/img/mainpage.png": "assets/img/dw/mainpage.webp",
    "assets/img/dashboard-expert.png": "assets/img/dw/dashboard-expert.webp",
    "assets/img/proto.png": "assets/img/dw/proto.webp",
    "assets/img/whatsapp.png": "assets/img/dw/whatsapp.webp",
    "assets/img/compas/Kompas.png": "assets/img/dw/kompas.webp",
    "assets/img/calligraphsy/1. Landing Guest.png": "assets/img/dw/calligraphsy-landing-guest.webp",
  };

  const vw = window.innerWidth || 1200;
  const CFG = {
    columns: vw < 768 ? 4 : 9,
    tileW: vw < 768 ? 122 : 200,
    tileH: vw < 768 ? 82 : 134,
    gap: vw < 768 ? 10 : 14,
    radius: 12,
    tilt: 16, turn: -14, roll: 0, perspective: 1200, depth: 120,
    speed: 42, direction: "up", variance: 0.45,
    // Parallax tilt mati di mobile: tiap frame nulis transform 3D di plane
    // besar = mahal di GPU HP, padahal ga ada pointer/hover di touch device
    parallax: vw < 768 ? 0 : 0.6,
    lift: 64, fade: 0.45, dim: 0.55, overlay: "#14161d",
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("iano:style-change", function (event) {
    const next = event.detail && event.detail.style;
    if (!next) return;
    const currentAnime = isAnime();
    if ((next === "anime") !== currentAnime) window.location.reload();
  });

  // Anime uses
  if (isAnime()) {
    const host = document.querySelector("#gallery .wrap");
    if (!host) return;
    host.querySelector(".anime-gallery-grid")?.remove();
    const grid = document.createElement("div");
    grid.className = "anime-gallery-grid";
    grid.setAttribute("aria-label", "Project screenshot gallery");
    IMAGES.forEach((it) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "anime-gallery-item";
      tile.setAttribute("aria-label", "Open " + it[1]);
      tile.innerHTML = '<img src="' + (THUMBS[it[0]] || it[0]) + '" alt="' + it[1] + '" loading="lazy" decoding="async"><span>' + it[1] + '</span>';
      tile.addEventListener("click", () => openLb(it[0]));
      grid.appendChild(tile);
    });
    const intro = host.querySelector(".gal-intro");
    if (intro) intro.insertAdjacentElement("afterend", grid);
    return;
  }

  const host = document.querySelector("#gallery .wrap");
  if (!host) return;

  // Root + CSS vars
  const root = document.createElement("div");
  root.className = "drift-wall";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Drifting wall of project screenshots");
  const vars = {
    "--dw-tile-w": CFG.tileW + "px",
    "--dw-tile-h": CFG.tileH + "px",
    "--dw-gap": CFG.gap + "px",
    "--dw-radius": CFG.radius + "px",
    "--dw-perspective": CFG.perspective + "px",
    "--dw-lift": CFG.lift + "px",
    "--dw-dim": CFG.dim,
    "--dw-gray": 0,
    "--dw-overlay": CFG.overlay,
    "--dw-edge": Math.max(0, (1 - CFG.fade) * 100) + "%",
  };
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  const intro = host.querySelector(".gal-intro");
  const anchor = intro ? intro.nextElementSibling : host.querySelector(".stats");
  host.insertBefore(root, anchor);

  // Columns
  const cols = Array.from({ length: CFG.columns }, () => []);
  IMAGES.forEach((it, i) => cols[i % CFG.columns].push(it));

  const plane = document.createElement("div");
  plane.className = "drift-wall__plane";
  root.appendChild(plane);

  const colEls = cols.map(() => {
    const colEl = document.createElement("div");
    colEl.className = "drift-wall__col";
    const track = document.createElement("div");
    track.className = "drift-wall__track";
    colEl.appendChild(track);
    plane.appendChild(colEl);
    return track;
  });

  const unitH = CFG.tileH + CFG.gap;
  const meta = cols.map((col) => ({
    copyH: Math.max(unitH, col.length * unitH),
    copies: 0,
  }));

  function buildTiles() {
    cols.forEach((col, c) => {
      const track = colEls[c];
      track.innerHTML = "";
      const m = meta[c];
      for (let k = 0; k < m.copies; k++) {
        col.forEach((it, i) => {
          const id = c + "-" + k + "-" + i;
          const tile = document.createElement("div");
          tile.className = "drift-wall__tile";
          tile.tabIndex = 0;
          tile.setAttribute("role", "button");
          tile.setAttribute("aria-label", it[1]);
          tile.dataset.tileId = id;
          tile.dataset.col = c;
          tile.innerHTML =
            '<span class="drift-wall__inner"><img src="' + (THUMBS[it[0]] || it[0]) + '" alt="' + it[1] +
            '" loading="lazy" decoding="async" draggable="false"><span class="drift-wall__overlay" aria-hidden="true"></span></span>';
          tile.addEventListener("click", () => openLb(it[0]));
          tile.addEventListener("focus", () => activate(id, c));
          tile.addEventListener("blur", release);
          track.appendChild(tile);
        });
      }
    });
  }

  let containerH = 600;
  const ro = new ResizeObserver((es) => {
    containerH = es[0].contentRect.height || 600;
    meta.forEach((m, c) => {
      m.copyH = Math.max(unitH, cols[c].length * unitH);
      m.copies = Math.max(2, Math.ceil((containerH * 1.6) / m.copyH) + 1);
    });
    buildTiles();
  });
  ro.observe(root);

  const baseV = cols.map((_, c) => {
    const dirSign = CFG.direction === "up" ? 1 : -1;
    const altSign = c % 2 === 0 ? 1 : -1;
    const pseudo = ((c * 0.6180339887 + 0.35) % 1) * 2 - 1;
    return CFG.speed * (1 + CFG.variance * pseudo) * dirSign * altSign;
  });

  const offsets = meta.map((m, c) => m.copyH * ((c * 0.37) % 1));
  const velocities = cols.map(() => 0);
  const pointer = { x: 0, y: 0 };
  const damped = { x: 0, y: 0 };
  let activeId = null;
  let hoveredCol = -1;
  let lastTs = null;
  let hitPending = null;
  let hitScheduled = false;

  function activate(id, c) {
    root
      .querySelectorAll(".drift-wall__tile.is-active")
      .forEach((t) => t.classList.remove("is-active"));
    const tile = root.querySelector('[data-tile-id="' + id + '"]');
    if (tile) tile.classList.add("is-active");
    activeId = id;
    hoveredCol = c;
  }
  function release() {
    root
      .querySelectorAll(".drift-wall__tile.is-active")
      .forEach((t) => t.classList.remove("is-active"));
    activeId = null;
    hoveredCol = -1;
  }

  function applyPlane(px, py) {
    plane.style.transform =
      "translate(-50%, -50%) scale(1.18) rotateX(" + (CFG.tilt + py) +
      "deg) rotateY(" + (CFG.turn + px) + "deg) rotateZ(" + CFG.roll +
      "deg) translateZ(" + -CFG.depth + "px)";
  }

  root.addEventListener("pointermove", (e) => {
    // Touch: ga ada hover/parallax, dan elementFromPoint tiap frame =
    // hit-test paksa yang bikin scroll ketarik. Skip total di touch.
    if (e.pointerType && e.pointerType !== "mouse") return;
    const rect = root.getBoundingClientRect();
    if (!rect.width) return;
    if (CFG.parallax > 0 && !reduced) {
      pointer.x = (e.clientX - rect.left) / rect.width - 0.5;
      pointer.y = (e.clientY - rect.top) / rect.height - 0.5;
    }
    hitPending = [e.clientX, e.clientY];
    if (!hitScheduled) {
      hitScheduled = true;
      requestAnimationFrame(flushHit);
    }
  });
  function flushHit() {
    hitScheduled = false;
    const p = hitPending;
    hitPending = null;
    if (!p) return;
    const hit = document.elementFromPoint(p[0], p[1]);
    const tile = hit && hit.closest ? hit.closest("[data-tile-id]") : null;
    if (!tile) return;
    const id = tile.dataset.tileId;
    if (id !== activeId) activate(id, Number(tile.dataset.col));
  }
  root.addEventListener("pointerleave", () => {
    pointer.x = 0;
    pointer.y = 0;
    release();
  });

  if (reduced) {
    applyPlane(0, 0);
    meta.forEach((m, c) => {
      colEls[c].style.transform = "translate3d(0, " + -offsets[c] + "px, 0)";
    });
    return;
  }

  function frame(ts) {
    if (isAnime()) { cancelAnimationFrame(rafId); rafId = null; return; }
    if (lastTs === null) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    if (CFG.parallax > 0) {
      const maxTilt = CFG.parallax * 8;
      const damp = 1 - Math.exp(-dt / 0.12);
      damped.x += (pointer.x * maxTilt - damped.x) * damp;
      damped.y += (-pointer.y * maxTilt - damped.y) * damp;
      applyPlane(damped.x, damped.y);
    }
    for (let c = 0; c < colEls.length; c++) {
      const m = meta[c];
      if (!m) continue;
      const factor = hoveredCol === c ? 0 : 1;
      const target = baseV[c] * factor;
      const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
      velocities[c] += (target - velocities[c]) * ease;
      let next = (offsets[c] + velocities[c] * dt) % m.copyH;
      if (next < 0) next += m.copyH;
      offsets[c] = next;
      colEls[c].style.transform = "translate3d(0, " + -next + "px, 0)";
    }
    rafId = requestAnimationFrame(frame);
  }
  // Loop cuma jalan saat drift-wall kelihatan di layar; pause pas di-scroll keluar
  applyPlane(0, 0); // posisi plane dasar (wajib — CSS ga punya default transform)
  let rafId = null;
  const galleryIO = new IntersectionObserver((es) => {
    if (isAnime()) { if (rafId) cancelAnimationFrame(rafId); rafId = null; return; }
    if (es[0].isIntersecting && !rafId) {
      lastTs = null;
      rafId = requestAnimationFrame(frame);
    } else if (!es[0].isIntersecting && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
  galleryIO.observe(root);
})();