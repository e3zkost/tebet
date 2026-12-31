// Click feedback on every button: ripple, soft click sound, vibration
(() => {
  const css = document.createElement("style");
  css.textContent = `@view-transition{navigation:auto}
  button,.btn,.nav-links a{transition:transform .15s,box-shadow .2s,background-color .2s}
  button:hover:not(:disabled),.btn:hover{box-shadow:0 6px 16px rgba(168,85,45,.22)}
  button:active:not(:disabled),.btn:active{transform:scale(.94)}
  :focus-visible{outline:3px solid #a8552d;outline-offset:2px}
  .ripple{position:fixed;z-index:999;width:16px;height:16px;margin:-8px;border-radius:50%;background:#e2966a;pointer-events:none;animation:rip .5s ease-out forwards}
  @keyframes rip{from{opacity:.7}to{opacity:0;transform:scale(6)}}
  .sound-btn{position:fixed;left:12px;bottom:12px;z-index:998;border:1px solid #e2966a;background:#fff8f2;color:#352822;border-radius:99px;padding:8px 14px;cursor:pointer}
  .tour-bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
  .tour-bar [aria-pressed=true]{background:#352822;color:#fff}
  @media(prefers-reduced-motion:reduce){.ripple{display:none}@view-transition{navigation:none}}`;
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
