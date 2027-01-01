// Glassmorphism motion. Edit pickAnimation() to change how each element appears.
(() => {
  const hour = new Date().getHours();
  let sky;
  if (hour >= 5 && hour < 11) sky = "morning";
  else if (hour >= 11 && hour < 16) sky = "noon";
  else if (hour >= 16 && hour < 19) sky = "sunset";
  else sky = "night";
  document.documentElement.dataset.sky = sky;

  addEventListener("pointermove", (e) => {
    const el = e.target.closest(".card,.dash a,.stat-pill,.faq-item");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  });

  function pickAnimation(el, index) {
    if (el.matches("h1, h2")) {
      return { from: { opacity: 0, translate: "0 34px", filter: "blur(12px)" }, ms: 900 };
    } else if (el.matches(".dash a, .stat-pill")) {
      return { from: { opacity: 0, scale: "0.82" }, ms: 700 };
    } else if (el.matches(".card, .faq-item")) {
      return { from: { opacity: 0, translate: (index % 2 ? "60px" : "-60px") + " 20px" }, ms: 850 };
    } else {
      return { from: { opacity: 0, translate: "0 18px" }, ms: 600 };
    }
  }

  function reveal() {
    if (/explorer/.test(location.pathname) || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((entry, i) => {
        const el = entry.target, a = pickAnimation(el, i);
        seen.unobserve(el);
        el.style.opacity = "";
        el.animate([a.from, { opacity: 1, translate: "0 0", scale: "1", filter: "blur(0)" }],
          { duration: a.ms, delay: i * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      });
    });
    document.querySelectorAll("main h1, main h2, main p, main li, main .card, .stat-pill, .faq-item, .dash a").forEach((el) => {
      if (el.parentElement.closest(".card")) return;
      el.style.opacity = "0";
      seen.observe(el);
    });
  }
  addEventListener("DOMContentLoaded", () => setTimeout(reveal));
})();
