/* Shared behaviour: mobile menu, active nav link, reveal-on-scroll, simple bar charts. */
(() => {
  // content is visible by default; animations only switch on once this script is running
  document.documentElement.classList.add("js");
  const menu = document.querySelector("nav .menu"), links = document.querySelector("nav .links");
  if (menu) menu.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
  });
  links?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));

  // highlight the nav link of the section in view (home page anchors only)
  const anchors = [...document.querySelectorAll('nav .links a[href^="#"]')];
  if (anchors.length) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) anchors.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("section[id]").forEach(s => io.observe(s));
  }

  // bar charts: <div class="bars" data-bars='[["label", 0.87, "win"], ...]' data-max="1" data-digits="3" data-scale="100" data-suffix="%">
  document.querySelectorAll(".bars[data-bars]").forEach(el => {
    const rows = JSON.parse(el.dataset.bars), max = +(el.dataset.max || 1), digits = +(el.dataset.digits ?? 3);
    const suffix = el.dataset.suffix || "", scale = +(el.dataset.scale || 1);
    el.innerHTML = rows.map(([label, v, cls]) =>
      `<div class="bar ${cls || ""}"><span>${label}</span><i><s style="width:${Math.max(1, 100 * v / max)}%"></s></i><b>${(v * scale).toFixed(digits)}${suffix}</b></div>`).join("");
  });

  const rv = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => rv.observe(el));
  // safety net: never leave content hidden, even if the observer doesn't fire
  setTimeout(() => document.querySelectorAll(".reveal").forEach(el => el.classList.add("in")), 2500);
})();
