/* Boot preloader: random-letter scramble settling into "Hello" / "iamsagorhowlader" */
(function bootIntro() {
  const boot = document.getElementById("boot");
  const line1 = document.getElementById("bootLine1");
  const line2 = document.getElementById("bootLine2");
  const bar = document.getElementById("bootProgress");
  if (!boot || !line1 || !line2) {
    document.documentElement.classList.remove("js-loading");
    return;
  }

  const HELLO = "Hello";
  const HANDLE = "iamsagorhowlader";
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*";
  let exited = false;

  function exit() {
    if (exited) return;
    exited = true;
    document.documentElement.dataset.bootDone = "1";
    document.dispatchEvent(new Event("boot:exit"));
    boot.classList.add("is-exit");
    setTimeout(() => {
      document.documentElement.classList.remove("js-loading");
      if (boot.parentNode) boot.parentNode.removeChild(boot);
    }, 1000);
  }

  function settle() {
    line1.textContent = HELLO;
    line2.textContent = HANDLE;
    if (bar) bar.style.transform = "scaleX(1)";
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    settle();
    setTimeout(exit, 700);
    return;
  }

  const lines = [
    { el: line1, text: HELLO, lockStart: 260, gap: 82, rand: null, last: -999 },
    { el: line2, text: HANDLE, lockStart: 640, gap: 58, rand: null, last: -999 },
  ];
  const END = lines.reduce((max, l) => Math.max(max, l.lockStart + l.text.length * l.gap), 0);
  const start = performance.now();
  const randGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

  function frame(now) {
    const t = now - start;

    for (const line of lines) {
      if (t - line.last >= 55 || !line.rand) {
        line.rand = Array.from({ length: line.text.length }, randGlyph);
        line.last = t;
      }
      let out = "";
      for (let i = 0; i < line.text.length; i++) {
        out += t >= line.lockStart + i * line.gap ? line.text[i] : line.rand[i];
      }
      line.el.textContent = out;
    }

    if (bar) bar.style.transform = `scaleX(${Math.min(t / END, 1)})`;

    if (t < END) {
      requestAnimationFrame(frame);
    } else {
      settle();
      setTimeout(exit, 750);
    }
  }

  requestAnimationFrame(frame);
})();

const header = document.getElementById("siteHeader");
const progressBar = document.querySelector(".nav-progress span");
const menuButton = document.querySelector(".menu-toggle");
const mobileMenu = document.getElementById("mobileMenu");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const tabLinks = Array.from(document.querySelectorAll(".tab"));
const TAB_FOR_SECTION = {
  home: "home",
  about: "about",
  service: "about",
  work: "work",
  experience: "experience",
  education: "experience",
  play: "play",
  contact: "contact",
};

/* Theme + liquid glass controls */
const themeBtn = document.querySelector(".icon-theme");
const glassBtn = document.querySelector(".icon-glass");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem("theme-v2", theme); } catch (e) {}
  if (themeBtn) {
    themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
    themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#000000" : "#f5f5f7");
}

function setGlass(on) {
  document.documentElement.classList.toggle("glass-on", on);
  try { localStorage.setItem("glass-v2", on ? "on" : "off"); } catch (e) {}
  if (glassBtn) glassBtn.setAttribute("aria-pressed", String(on));
}

setTheme(document.documentElement.getAttribute("data-theme") || "dark");
setGlass(document.documentElement.classList.contains("glass-on"));

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
  });
}
if (glassBtn) {
  glassBtn.addEventListener("click", () => {
    setGlass(!document.documentElement.classList.contains("glass-on"));
  });
}

/* Header state + scroll progress */
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (header) header.classList.toggle("is-scrolled", y > 20);
  if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  ticking = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true }
);
onScroll();

/* Active nav section */
const sections = Array.from(document.querySelectorAll("main section[id]"));
const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
      });
      const tabTarget = TAB_FOR_SECTION[id];
      if (tabTarget) {
        tabLinks.forEach((tab) => {
          tab.classList.toggle("is-active", tab.getAttribute("href") === `#${tabTarget}`);
        });
      }
    }
  },
  { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
);
sections.forEach((s) => sectionObserver.observe(s));

/* Mobile menu */
function closeMenu() {
  if (!menuButton || !mobileMenu) return;
  const wasOpen = mobileMenu.classList.contains("is-open");
  const focusInside = mobileMenu.contains(document.activeElement);
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
  mobileMenu.classList.remove("is-open");
  mobileMenu.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (wasOpen && focusInside) menuButton.focus();
}
function openMenu() {
  if (!menuButton || !mobileMenu) return;
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "Close menu");
  mobileMenu.classList.add("is-open");
  mobileMenu.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  const first = mobileMenu.querySelector("a");
  if (first) setTimeout(() => first.focus(), 60);
}
if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    menuButton.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu();
  });
  mobileMenu.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMenu();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
}

/* Scroll reveal */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* Footer year */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* PWA: register the service worker when served over http(s) */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

/* Dynamic scroll & pointer effects (skipped for reduced motion) */
(function dynamics() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Stagger reveal timing within each section */
  document.querySelectorAll("main section").forEach((section) => {
    section.querySelectorAll(".reveal").forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i, 7) * 70}ms`;
    });
  });

  /* Parallax */
  const parallax = [];
  const portraitCard = document.querySelector(".portrait-card");
  if (portraitCard) parallax.push({ el: portraitCard, factor: 0.08, mode: "var" });
  document.querySelectorAll(".work-visual").forEach((el) => {
    parallax.push({ el, factor: 0.05, mode: "transform" });
  });

  const hero = document.querySelector(".hero");
  const heroCopy = document.querySelector(".hero-copy");
  let lastY = window.scrollY;
  let ticking = false;

  function update() {
    const y = window.scrollY;
    const H = window.innerHeight;

    if (header && window.innerWidth > 1024 && document.body.style.overflow !== "hidden") {
      if (y > lastY + 6 && y > 220) header.classList.add("is-hidden");
      else if (y < lastY - 6) header.classList.remove("is-hidden");
    } else if (header) {
      header.classList.remove("is-hidden");
    }
    lastY = y;

    for (const item of parallax) {
      const r = item.el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > H + 80) continue;
      const center = r.top + r.height / 2 - H / 2;
      const shift = (-center * item.factor).toFixed(2);
      if (item.mode === "var") {
        item.el.style.setProperty("--py", `${shift}px`);
      } else {
        item.el.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
      }
    }

    if (hero && heroCopy) {
      const p = Math.min(1, Math.max(0, y / (H * 0.9)));
      heroCopy.style.opacity = String(1 - p * 0.85);
    }

    ticking = false;
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  update();

  /* Pointer tilt + glare on cards (desktop) */
  if (canHover) {
    const tiltCards = document.querySelectorAll(".work-card, .work-feature, .portrait-card");
    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", `${((px - 0.5) * 8).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${(-(py - 0.5) * 8).toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    /* Magnetic buttons */
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = `translate(${(dx * 6).toFixed(2)}px, ${(dy * 4).toFixed(2)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }
})();

/* Brick Breaker */
(function brickBreaker() {
  const canvas = document.getElementById("brickCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const overlay = document.getElementById("bbOverlay");
  const startBtn = document.getElementById("bbStart");
  const pauseBtn = document.getElementById("bbPause");
  const scoreEl = document.getElementById("bbScore");
  const levelEl = document.getElementById("bbLevel");
  const livesEl = document.getElementById("bbLives");
  const bestEl = document.getElementById("bbBest");
  const msgEl = document.getElementById("bbMessage");
  const section = document.getElementById("play");

  const W = 900;
  const H = 600;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const FONT = {
    A: ["01110", "10001", "11111", "10001", "10001"],
    D: ["11110", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "11110", "10000", "11111"],
    G: ["01110", "10000", "10111", "10001", "01110"],
    H: ["10001", "10001", "11111", "10001", "10001"],
    I: ["11111", "00100", "00100", "00100", "11111"],
    L: ["10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10001", "10001"],
    O: ["11111", "10001", "10001", "10001", "11111"],
    R: ["11110", "10001", "11110", "10100", "10010"],
    S: ["01111", "10000", "01110", "00001", "11110"],
    W: ["10001", "10001", "10101", "11011", "10001"],
  };

  const LEVELS = [
    { name: "HELLO WORLD", lines: ["HELLO", "WORLD"], pad: 46, gap: 12 },
    { name: "iamsagorhowlader", lines: ["IAMSAGOR", "HOWLADER"], pad: 20, gap: 6 },
    { name: "HIRE ME", lines: ["HIRE ME"], pad: 30, gap: 8 },
  ];

  let levelIndex = 0;
  let layout = null;

  function lineCols(text) {
    let cols = 0;
    for (const ch of text) cols += ch === " " ? 4 : 6;
    return Math.max(0, cols - 1);
  }

  function buildLayout(level) {
    const cols = Math.max(...level.lines.map(lineCols));
    const rows = level.lines.length * 5 + (level.lines.length - 1);
    const bw = (W - level.pad * 2 - level.gap * (cols - 1)) / cols;
    const bh = bw;
    const map = Array.from({ length: rows }, () => Array(cols).fill(0));

    level.lines.forEach((line, lineNumber) => {
      let col = 0;
      const top = lineNumber * 6;
      for (const ch of line) {
        if (ch === " ") {
          col += 4;
          continue;
        }
        const glyph = FONT[ch];
        if (!glyph) {
          col += 6;
          continue;
        }
        for (let gy = 0; gy < 5; gy++) {
          for (let gx = 0; gx < 5; gx++) {
            if (glyph[gy][gx] === "1") map[top + gy][col + gx] = 1;
          }
        }
        col += 6;
      }
    });

    const blockH = rows * bh + (rows - 1) * level.gap;
    const top = 60 + Math.max(0, Math.round((300 - blockH) / 2));
    return { map, cols, rows, pad: level.pad, gap: level.gap, bw, bh, top };
  }

  const paddle = { w: 120, h: 14, x: (W - 120) / 2, y: H - 46 };
  const ball = { x: W / 2, y: 0, r: 8, vx: 0, vy: 0, stuck: true, speed: 5.8 };

  let bricks = [];
  let score = 0;
  let lives = 3;
  let best = 0;
  try { best = Number(localStorage.getItem("bbBest") || 0) || 0; } catch (e) { best = 0; }
  let state = "idle"; // idle | running | paused | levelup | over
  let visible = false;
  let raf = null;
  let last = 0;
  let keyLeft = false;
  let keyRight = false;

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  function buildBricks() {
    layout = buildLayout(LEVELS[levelIndex]);
    bricks = [];
    for (let r = 0; r < layout.rows; r++) {
      for (let c = 0; c < layout.cols; c++) {
        if (!layout.map[r][c]) continue;
        bricks.push({
          x: layout.pad + c * (layout.bw + layout.gap),
          y: layout.top + r * (layout.bh + layout.gap),
          w: layout.bw,
          h: layout.bh,
          row: r,
          alive: true,
        });
      }
    }
  }
  function resetBall() {
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r - 3;
    ball.vx = 0;
    ball.vy = 0;
    ball.stuck = true;
  }
  function updateHud() {
    if (score > best) {
      best = score;
      try { localStorage.setItem("bbBest", String(best)); } catch (e) {}
    }
    if (scoreEl) scoreEl.textContent = score;
    if (levelEl) levelEl.textContent = levelIndex + 1;
    if (livesEl) livesEl.textContent = lives;
    if (bestEl) bestEl.textContent = best;
  }
  function showOverlay(msg, label) {
    if (msgEl) msgEl.textContent = msg;
    if (startBtn) startBtn.textContent = label;
    if (overlay) overlay.classList.add("is-visible");
  }
  function hideOverlay() {
    if (overlay) overlay.classList.remove("is-visible");
  }

  function resetGame() {
    levelIndex = 0;
    buildBricks();
    score = 0;
    lives = 3;
    updateHud();
    paddle.x = (W - paddle.w) / 2;
    resetBall();
    state = "idle";
    if (pauseBtn) pauseBtn.textContent = "Pause";
    showOverlay("Tap or click start to play", "Start game");
    draw();
  }

  function launchBall() {
    if (!ball.stuck) return;
    ball.stuck = false;
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
    ball.vx = Math.cos(a) * ball.speed;
    ball.vy = Math.sin(a) * ball.speed;
  }

  function startGame() {
    levelIndex = 0;
    buildBricks();
    score = 0;
    lives = 3;
    updateHud();
    paddle.x = (W - paddle.w) / 2;
    resetBall();
    state = "running";
    hideOverlay();
    launchBall();
    if (pauseBtn) pauseBtn.textContent = "Pause";
    last = performance.now();
  }
  function startLevel() {
    if (state !== "levelup") return;
    state = "running";
    hideOverlay();
    resetBall();
    if (pauseBtn) pauseBtn.textContent = "Pause";
    last = performance.now();
    launchBall();
  }
  function nextLevel() {
    levelIndex++;
    buildBricks();
    paddle.x = (W - paddle.w) / 2;
    resetBall();
    state = "levelup";
    if (pauseBtn) pauseBtn.textContent = "Pause";
    updateHud();
    showOverlay(`Level ${levelIndex + 1} — ${LEVELS[levelIndex].name}`, "Continue");
    draw();
  }
  function resumeGame() {
    if (state !== "paused") return;
    state = "running";
    hideOverlay();
    if (pauseBtn) pauseBtn.textContent = "Pause";
    last = performance.now();
  }
  function endGame(msg) {
    state = "over";
    if (pauseBtn) pauseBtn.textContent = "Pause";
    showOverlay(msg, "Play again");
  }

  function update(dt) {
    if (keyLeft) paddle.x = Math.max(0, paddle.x - 9 * dt);
    if (keyRight) paddle.x = Math.min(W - paddle.w, paddle.x + 9 * dt);

    if (ball.stuck) {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - 3;
      return;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }

    if (
      ball.vy > 0 &&
      ball.y + ball.r >= paddle.y &&
      ball.y - ball.r <= paddle.y + paddle.h &&
      ball.x >= paddle.x - ball.r &&
      ball.x <= paddle.x + paddle.w + ball.r
    ) {
      ball.y = paddle.y - ball.r;
      const hit = Math.max(-1, Math.min(1, (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2)));
      const ang = hit * (Math.PI / 3);
      const sp = Math.max(ball.speed, Math.hypot(ball.vx, ball.vy));
      ball.vx = Math.sin(ang) * sp;
      ball.vy = -Math.cos(ang) * sp;
    }

    for (const b of bricks) {
      if (!b.alive) continue;
      if (
        ball.x + ball.r > b.x &&
        ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y &&
        ball.y - ball.r < b.y + b.h
      ) {
        b.alive = false;
        score++;
        updateHud();
        const ox = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
        const oy = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
        if (ox < oy) ball.vx *= -1;
        else ball.vy *= -1;
        break;
      }
    }

    if (ball.y - ball.r > H) {
      lives--;
      updateHud();
      if (lives <= 0) endGame("Game over — try again");
      else resetBall();
      return;
    }

    if (!bricks.some((b) => b.alive)) {
      if (levelIndex < LEVELS.length - 1) nextLevel();
      else endGame("You cleared it!");
    }
  }

  function draw() {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, W, H);

    for (const b of bricks) {
      ctx.fillStyle = b.alive ? "#f2efe9" : "#161615";
      roundRect(b.x, b.y, b.w, b.h, Math.max(2, b.w * 0.16));
      ctx.fill();
    }

    const dotR = 4;
    const dotGap = 12;
    const dotStart = W - 28 - dotGap * 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(dotStart + i * dotGap, 22, dotR, 0, Math.PI * 2);
      ctx.fillStyle = i < lives ? "#f2efe9" : "#262624";
      ctx.fill();
    }

    ctx.fillStyle = "#f2efe9";
    roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 7);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = "#f2efe9";
    ctx.shadowColor = "rgba(242,239,233,0.4)";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function frame(now) {
    if (!visible) { raf = null; return; }
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 16.667, 2) : 1;
    last = now;
    if (state === "running") update(dt);
    draw();
  }
  function startRender() {
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function stopRender() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  function paddleTo(clientX) {
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * W;
    paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w / 2));
    if (ball.stuck) {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - 3;
    }
  }

  canvas.addEventListener("pointermove", (e) => paddleTo(e.clientX), { passive: true });
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    canvas.focus();
    paddleTo(e.clientX);
    if (state === "running") launchBall();
    else if (state === "paused") resumeGame();
    else if (state === "levelup") startLevel();
    else startGame();
  });

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      if (state === "paused") resumeGame();
      else if (state === "levelup") startLevel();
      else startGame();
    });
  }
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      if (state === "running") {
        state = "paused";
        pauseBtn.textContent = "Resume";
        showOverlay("Paused", "Resume");
      } else if (state === "paused") {
        resumeGame();
      }
    });
  }

  canvas.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keyLeft = true; e.preventDefault(); }
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keyRight = true; e.preventDefault(); }
    else if (e.key === " ") {
      e.preventDefault();
      if (state === "running") launchBall();
      else if (state === "paused") resumeGame();
      else if (state === "levelup") startLevel();
      else startGame();
    } else if (e.key === "p" || e.key === "P") {
      if (pauseBtn) pauseBtn.click();
    }
  });
  canvas.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keyLeft = false;
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keyRight = false;
  });

  resetGame();

  if ("IntersectionObserver" in window && section) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startRender();
        else stopRender();
      },
      { threshold: 0.15 }
    ).observe(section);
  } else {
    visible = true;
    startRender();
  }
})();

/* Animated name in the brand */
(function brandName() {
  const el = document.querySelector(".brand-text");
  if (!el) return;
  const TEXT = el.getAttribute("data-text") || el.textContent;
  const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let animating = false;
  let hue = 210;

  function setBrandColor() {
    hue = (hue + 137.5) % 360;
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const color = `hsl(${hue.toFixed(0)}, 85%, ${dark ? 66 : 46}%)`;
    el.style.color = color;
    el.style.setProperty("--brand-caret", color);
  }

  function scramble(duration) {
    if (reduce || animating) return;
    setBrandColor();
    animating = true;
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const locked = Math.floor(t * TEXT.length);
      let out = "";
      for (let i = 0; i < TEXT.length; i++) {
        if (i < locked || TEXT[i] === " ") out += TEXT[i];
        else out += Math.random() < 0.55 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : TEXT[i];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(frame);
      else {
        el.textContent = TEXT;
        animating = false;
      }
    }
    requestAnimationFrame(frame);
  }

  if (reduce) return;

  function lockWidth() {
    el.style.width = "auto";
    el.textContent = TEXT;
    const w = Math.ceil(el.getBoundingClientRect().width);
    el.style.width = `${w}px`;
  }

  const boot = document.getElementById("boot");
  function begin() {
    lockWidth();
    scramble(950);
  }
  if (boot) {
    let waited = 0;
    const id = setInterval(() => {
      waited += 150;
      if (!document.body.contains(boot) || waited > 5000) {
        clearInterval(id);
        begin();
      }
    }, 150);
  } else {
    setTimeout(begin, 300);
  }

  const brand = el.closest(".brand");
  if (brand) brand.addEventListener("pointerenter", () => scramble(600));

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!animating) lockWidth();
    }, 150);
  });

  // Automatically scramble at a random interval (independent of hover)
  (function autoScramble() {
    const delay = 5500 + Math.random() * 3500;
    setTimeout(() => {
      if (!document.hidden) scramble(700);
      autoScramble();
    }, delay);
  })();
})();

/* Jelly squish on button press */
(function jellyPress() {
  const targets = ".btn, .icon-btn, .tab, .menu-toggle";
  document.addEventListener(
    "pointerdown",
    (event) => {
      const el = event.target.closest(targets);
      if (!el) return;
      el.classList.remove("is-jelly");
      void el.offsetWidth; // restart the animation
      el.classList.add("is-jelly");
      el.addEventListener(
        "animationend",
        () => el.classList.remove("is-jelly"),
        { once: true }
      );
    },
    { passive: true }
  );
})();

/* Contact form (mailto) */
(function contactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const status = document.getElementById("cfStatus");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = document.getElementById("cfName").value.trim();
    const email = document.getElementById("cfEmail").value.trim();
    const message = document.getElementById("cfMessage").value.trim();
    const subject = `Portfolio enquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href =
      "mailto:sagorchandrahowlader@gmail.com" +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    if (status) {
      status.textContent = "Opening your email app…";
    }
  });
})();

/* PWA install prompt */
(function installPrompt() {
  const btn = document.getElementById("installApp");
  if (!btn) return;
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event;
    btn.hidden = false;
  });
  btn.addEventListener("click", async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (e) {}
    deferred = null;
    btn.hidden = true;
  });
  window.addEventListener("appinstalled", () => {
    btn.hidden = true;
    deferred = null;
  });
})();

/* Hero entrance after preloader */
(function heroIntro() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const play = () => hero.classList.add("is-entering");
  if (document.getElementById("boot")) {
    document.addEventListener("boot:exit", play, { once: true });
    setTimeout(play, 4500); // safety
  } else {
    setTimeout(play, 300);
  }
})();

/* Cursor spotlight on service cards */
(function serviceSpotlight() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".svc").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${(((event.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(((event.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  });
})();

/* Scramble text as it scrolls into view */
(function scrollScramble() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const SELECTOR = [
    ".section .display",
    ".contact-title",
    "main .section-label",
    "main .num",
    ".svc-main h3",
    ".work-copy h3",
    ".exp-main h3",
    ".edu-item h3",
  ].join(",");

  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*";
  const DURATION = 700;

  function scramble(el) {
    if (el.dataset.scrambling === "1") return;

    const nodes = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.trim()) nodes.push({ node, text: node.nodeValue });
    }
    if (!nodes.length) return;

    const total = nodes.reduce(
      (sum, item) => sum + Array.from(item.text).filter((ch) => !/\s/.test(ch)).length,
      0
    );
    if (!total) return;

    el.dataset.scrambling = "1";
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / DURATION, 1);
      const locked = Math.floor(progress * total * 1.15);
      let index = 0;

      for (const { node: textNode, text } of nodes) {
        let out = "";
        for (const ch of text) {
          if (/\s/.test(ch)) {
            out += ch;
          } else {
            const keep = index < locked || Math.random() < 0.08;
            out += keep ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
            index++;
          }
        }
        textNode.nodeValue = out;
      }

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        for (const { node: textNode, text } of nodes) textNode.nodeValue = text;
        delete el.dataset.scrambling;
      }
    }

    requestAnimationFrame(frame);
  }

  let started = false;
  const lastRun = new WeakMap();
  function start() {
    if (started) return;
    started = true;
    const targets = document.querySelectorAll(SELECTOR);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          if (el.dataset.scrambling === "1") continue;
          const now = performance.now();
          if (now - (lastRun.get(el) || 0) < 800) continue;
          lastRun.set(el, now);
          setTimeout(() => scramble(el), 90);
        }
      },
      { rootMargin: "-18% 0px -18% 0px", threshold: 0.15 }
    );
    targets.forEach((el) => observer.observe(el));
  }

  if (document.getElementById("boot")) {
    document.addEventListener("boot:exit", start, { once: true });
    setTimeout(start, 4500);
  } else {
    start();
  }
})();
