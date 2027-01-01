// Landing-page motion: rising headline words, moving strip, floating tiles, scroll zoom
(() => {
  if (/explorer/.test(location.pathname) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const css = document.createElement("style");
  css.textContent = `.word{display:inline-block;animation:word .9s cubic-bezier(.2,.8,.2,1) both}
  @keyframes word{from{opacity:0;transform:translateY(.8em) rotate(5deg)}}
  .strip{overflow:hidden;white-space:nowrap;background:#352822;color:#f6c19f;padding:14px 0;font-weight:700}
  .strip div{display:inline-block;animation:slide 24s linear infinite}
  .strip span{padding:0 28px}
  @keyframes slide{to{transform:translateX(-50%)}}
  @keyframes float{50%{transform:translateY(-10px)}}
  .progress{position:fixed;top:0;left:0;width:100%;height:4px;background:#a8552d;z-index:999;transform-origin:left;scale:0 1}
  @supports (animation-timeline:view()){
    .card{animation:grow linear both;animation-timeline:view();animation-range:entry 0% entry 80%}
    @keyframes grow{from{scale:.86;rotate:-2deg}}
  }`;
  document.head.append(css);
  addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("h1").forEach((h) => {
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      let n = 0;
      texts.forEach((t) => t.replaceWith(...t.textContent.split(/(\s+)/).map((part) => {
        if (!part.trim()) return part;
        const s = document.createElement("span");
        s.className = "word";
        s.style.animationDelay = n++ * 0.09 + "s";
        s.textContent = part;
        return s;
      })));
    });
    const bar = document.createElement("div");
    bar.className = "progress";
    document.body.append(bar);
    addEventListener("scroll", () => {
      bar.style.scale = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) + " 1";
    }, { passive: true });
  });
})();
