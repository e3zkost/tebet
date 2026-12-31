// Click feedback on every button: ripple, soft click sound, vibration
(() => {
  const css = document.createElement("style");
  css.textContent = `@view-transition{navigation:auto}
    button,.btn,.nav-links a{transition:scale .2s,box-shadow .2s,background-color .2s}
  button:hover:not(:disabled),.btn:hover{box-shadow:0 6px 16px rgba(168,85,45,.22)}
  button:active:not(:disabled),.btn:active{scale:.94}
  .card,.hero-card-preview{transition:transform .2s ease}
  :focus-visible{outline:3px solid #a8552d;outline-offset:2px}
  .ripple{position:fixed;z-index:999;width:16px;height:16px;margin:-8px;border-radius:50%;background:#e2966a;pointer-events:none;animation:rip .5s ease-out forwards}
  @keyframes rip{from{opacity:.7}to{opacity:0;transform:scale(6)}}
  .sound-btn{position:fixed;left:12px;bottom:12px;z-index:998;border:1px solid #e2966a;background:#fff8f2;color:#352822;border-radius:99px;padding:8px 14px;cursor:pointer}
  .tour-bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
  .tour-bar [aria-pressed=true]{background:#352822;color:#fff}
  @media(prefers-reduced-motion:reduce){.ripple{display:none}}`;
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

// Gentle parallax and card tilt
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || /explorer/.test(location.pathname)) return;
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
