// Apple-style motion: "+" cards, fade-up on scroll, images that grow, auto gallery
addEventListener("DOMContentLoaded", () => setTimeout(() => {
  if (/explorer/.test(location.pathname)) return;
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
    head.onclick = toggle;
    head.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
  });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }));
  document.querySelectorAll("main h1, main h2, main p, .card, .welcome > *").forEach((el) => {
    if (el.parentElement.closest(".card")) return;
    el.classList.add("up");
    seen.observe(el);
  });
  const images = document.querySelectorAll("[data-zoom]");
  const grow = () => images.forEach((img) => {
    const t = Math.min(1, Math.max(0, (innerHeight - img.parentElement.getBoundingClientRect().top - 200) / (innerHeight * 0.7)));
    img.style.scale = still ? 1 : 0.86 + 0.14 * t;
  });
  addEventListener("scroll", grow, { passive: true });
  grow();
  const track = document.querySelector(".track");
  if (!track) return;
  const play = document.querySelector("[data-play]");
  let playing = !still;
  const go = (dir) => {
    const step = track.firstElementChild.offsetWidth + 16;
    const end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 5;
    track.scrollTo({ left: dir > 0 && end ? 0 : track.scrollLeft + dir * step, behavior: "smooth" });
  };
  const label = () => (play.textContent = playing ? "Pause" : "Play");
  document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  play.onclick = () => { playing = !playing; label(); };
  label();
  setInterval(() => { if (playing && !document.hidden) go(1); }, 4000);
}));
