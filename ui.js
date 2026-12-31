// Click feedback on every button: ripple, soft click sound, vibration
(() => {
  const css = document.createElement("style");
  css.textContent = `  button,.btn,.nav-links a{transition:scale .2s,border-radius .4s cubic-bezier(.34,1.56,.64,1),box-shadow .2s,background-color .2s}
  button:hover:not(:disabled),.btn:hover{box-shadow:0 6px 16px rgba(168,85,45,.22)}
  button:active:not(:disabled),.btn:active{scale:.94}
  @media(hover:hover){button:hover:not(:disabled),.btn:hover{border-radius:22px 8px 22px 8px}}
  .morph{animation:jelly .6s ease}
  @keyframes jelly{30%{border-radius:42% 58% 55% 45%/60% 40% 60% 40%;scale:1.1 .88}60%{border-radius:58% 42% 45% 55%/40% 60% 40% 60%;scale:.94 1.08}}
  .morph-cover{position:fixed;z-index:1000;background:#f6c19f;pointer-events:none}
  .blob{position:fixed;pointer-events:none;background:#f2a878;opacity:.1;mix-blend-mode:multiply;animation:wobble 9s ease-in-out infinite alternate}
  @keyframes wobble{from{border-radius:42% 58% 63% 37%/45% 40% 60% 55%}to{border-radius:63% 37% 40% 60%/58% 63% 37% 42%;rotate:35deg}}
  .card,.hero-card-preview{transition:transform .2s ease}
  :focus-visible{outline:3px solid #a8552d;outline-offset:2px}
  .ripple{position:fixed;z-index:999;width:16px;height:16px;margin:-8px;border-radius:50%;background:#e2966a;pointer-events:none;animation:rip .5s ease-out forwards}
  @keyframes rip{from{opacity:.7}to{opacity:0;transform:scale(6)}}
  .sound-btn{position:fixed;left:12px;bottom:12px;z-index:998;border:1px solid #e2966a;background:#fff8f2;color:#352822;border-radius:99px;padding:8px 14px;cursor:pointer}
  .tour-bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
  .tour-bar [aria-pressed=true]{background:#352822;color:#fff}
  @media(prefers-reduced-motion:reduce){.ripple{display:none}.morph{animation:none!important}}`;
  document.head.append(css);
  let muted = false, audio;
  try { muted = localStorage.getItem("e3zMuted") === "1"; } catch (e) {}
  const toggle = document.createElement("button");
  toggle.className = "sound-btn";
  const label = () => (toggle.textContent = muted ? "Sound off" : "Sound on");
  toggle.onclick = () => { muted = !muted; label(); try { localStorage.setItem("e3zMuted", muted ? "1" : "0"); } catch (e) {} };
  label();
  document.body.append(toggle);
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("button,.btn,.nav-links a")) return;
    const btn = e.target.closest("button,.btn,.nav-links a");
    btn.classList.add("morph");
    btn.addEventListener("animationend", () => btn.classList.remove("morph"), { once: true });
    const r = document.createElement("span");
    r.className = "ripple";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    document.body.append(r);
    setTimeout(() => r.remove(), 500);
    if (navigator.vibrate) navigator.vibrate(12);
    if (muted || !window.AudioContext) return;
    audio = audio || new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.setValueAtTime(620, t);
    o.frequency.exponentialRampToValueAtTime(320, t + 0.07);
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.09);
  });
})();

// Morph page transition and parallax
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const full = { left: "0px", top: "0px", width: "100%", height: "100%", borderRadius: "0%" };
  const blobShape = "40% 60% 55% 45% / 55% 45% 60% 40%";
  function cover(frames) {
    const d = document.createElement("div");
    d.className = "morph-cover";
    document.body.append(d);
    const anim = d.animate(frames, { duration: 700, easing: "cubic-bezier(.7,0,.25,1)", fill: "forwards" });
    return { d, anim };
  }
  try {
    if (sessionStorage.getItem("e3zMorph")) {
      sessionStorage.removeItem("e3zMorph");
      const c = cover([full,
        { left: "12%", top: "18%", width: "76%", height: "64%", borderRadius: blobShape },
        { left: "50%", top: "50%", width: "0px", height: "0px", borderRadius: "50%" }]);
      c.anim.onfinish = () => c.d.remove();
    }
  } catch (e) {}

  let leaving = false;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || leaving || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return;
    if (a.protocol !== location.protocol || a.host !== location.host || !/(\.html|\/)$/.test(a.pathname) || a.pathname === location.pathname) return;
    e.preventDefault();
    leaving = true;
    const src = document.querySelector(a.dataset.morphFrom || null) || a;
    const r = src.getBoundingClientRect();
    cover([
      { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: getComputedStyle(src).borderRadius },
      { left: "-10%", top: "-10%", width: "120%", height: "120%", borderRadius: blobShape, offset: 0.75 },
      full
    ]);
    try { sessionStorage.setItem("e3zMorph", "1"); } catch (err) {}
    setTimeout(() => location.assign(a.href), 700);
  });
  // Back button restores the old page: clear the cover
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    leaving = false;
    document.querySelectorAll(".morph-cover").forEach((n) => n.remove());
  });

  // The 3D explorer keeps a still background so dragging stays precise
  if (/explorer/.test(location.pathname)) return;
  [[6, 14, 240, 0.08, 45], [74, 45, 320, 0.18, -35], [28, 78, 180, 0.3, 70]].forEach(([x, y, size, speed, depth]) => {
    const b = document.createElement("div");
    b.className = "blob";
    b.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px`;
    b.dataset.depth = depth;
    b.dataset.speed = speed;
    document.body.append(b);
  });
  let px = 0, py = 0, queued = false, tilted = null;
  function move() {
    queued = false;
    document.querySelectorAll("[data-depth]").forEach((n) => {
      n.style.translate = `${px * n.dataset.depth}px ${py * n.dataset.depth - scrollY * (n.dataset.speed || 0)}px`;
    });
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(move); }
  }
  function untilt() {
    if (tilted) tilted.style.transform = "";
    tilted = null;
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("deviceorientation", (e) => {
    if (e.gamma === null) return;
    px = Math.max(-0.5, Math.min(0.5, e.gamma / 60));
    py = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
    queue();
  });
  addEventListener("pointermove", (e) => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    queue();
    const card = e.target.closest(".card,.hero-card-preview");
    if (tilted !== card) untilt();
    if (!card) return;
    tilted = card;
    const r = card.getBoundingClientRect();
    card.style.transform = `perspective(700px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 7}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 7}deg)`;
  });
  addEventListener("pointerup", (e) => { if (e.pointerType === "touch") untilt(); });
  addEventListener("pointercancel", untilt);
})();

// Minimalist content: points outside, details on open, text reveals on scroll
(() => {
  if (/explorer/.test(location.pathname)) return;
  const css = document.createElement("style");
  css.textContent = `.card{box-shadow:none}
  .fold-head{cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px}
  .fold-head::after{content:"+";font-size:1.6rem;transition:rotate .35s}
  .fold-head[aria-expanded=true]::after{rotate:45deg}
  .fold{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows .5s ease,opacity .4s,visibility .5s}
  .fold>div{overflow:hidden;min-height:0}
  .fold.open{grid-template-rows:1fr;opacity:1;visibility:visible}
  .dash{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;padding-block:28px}
  .dash a{display:grid;gap:4px;padding:28px 20px;border:1px solid #e2966a;border-radius:24px;text-decoration:none;color:inherit}
  .dash b{font-size:1.4rem}`;
  document.head.append(css);
  function setup() {
    document.querySelectorAll(".card").forEach((card) => {
      const head = card.querySelector("h3");
      if (!head || !head.nextElementSibling) return;
      const fold = document.createElement("div"), inner = document.createElement("div");
      fold.className = "fold";
      while (head.nextSibling) inner.append(head.nextSibling);
      fold.append(inner);
      head.after(fold);
      head.classList.add("fold-head");
      head.tabIndex = 0;
      head.setAttribute("role", "button");
      head.setAttribute("aria-expanded", "false");
      const toggle = () => head.setAttribute("aria-expanded", fold.classList.toggle("open"));
      head.addEventListener("click", toggle);
      head.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    });
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        seen.unobserve(e.target);
        e.target.style.opacity = "";
        e.target.animate([{ opacity: 0, translate: "0 28px", filter: "blur(6px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }],
          { duration: 700, delay: i * 80, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
      });
    });
    document.querySelectorAll("main h1, main h2, main p, main li, .card, .dash a").forEach((n) => {
      if (n.parentElement.closest(".card")) return;
      n.style.opacity = "0";
      seen.observe(n);
    });
  }
  addEventListener("DOMContentLoaded", () => setTimeout(setup));
})();
