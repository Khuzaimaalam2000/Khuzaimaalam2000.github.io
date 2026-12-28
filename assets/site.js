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


  // project pages: show the projects as boxes, open one at a time (#id opens it directly)
  const projects = [...document.querySelectorAll("section.project[id]")];
  const toc = document.querySelector(".hero .toc");
  if (projects.length > 1 && toc) {
    document.documentElement.classList.add("picker-on");
    const area = document.querySelector("nav .links a.on")?.textContent || "all";
    const shortName = Object.fromEntries([...toc.querySelectorAll("a")].map(a => [a.getAttribute("href").slice(1), a.textContent]));
    const picker = document.createElement("section");
    picker.className = "abyss picker-wrap";
    picker.innerHTML = `<div class="picker">${projects.map(s => {
      const title = s.querySelector("h2")?.textContent || s.id;
      const lead = (s.dataset.summary || s.querySelector(".lead, p:not(.eyebrow)")?.textContent || "").trim();
      const short = lead.length > 190 ? lead.slice(0, lead.lastIndexOf(" ", 185)) + "…" : lead;
      const eyebrow = s.querySelector(".eyebrow")?.textContent;
      const pills = s.querySelector(".meta")?.innerHTML || (eyebrow ? `<span class="pill">${eyebrow}</span>` : "");
      return `<a class="card pcard" href="#${s.id}"><div class="meta">${pills}</div><h3>${title}</h3><p>${short}</p><span class="go">Open project →</span></a>`;
    }).join("")}</div>`;
    document.querySelector(".hero").after(picker);
    projects.forEach((s, i) => {
      const back = document.createElement("div");
      back.className = "backbar";
      back.innerHTML = `<a href="#" class="btn ghost">← All ${area.toLowerCase()} projects</a>` +
        (projects[i + 1] ? `<a href="#${projects[i + 1].id}" class="nextp">Next: ${shortName[projects[i + 1].id] || projects[i + 1].querySelector("h2")?.textContent} →</a>` : "");
      s.prepend(back);
      s.classList.add("deep");
      s.classList.remove("abyss");
    });
    const show = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const open = projects.find(s => s.id === id);
      projects.forEach(s => s.classList.toggle("closed", s !== open));
      picker.classList.toggle("closed", !!open);
      if (open) {
        open.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
        open.scrollIntoView({ block: "start" });
      } else if (id === "" && document.readyState === "complete") {
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("hashchange", show);
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href="#"]');
      if (a && a.closest(".backbar")) { e.preventDefault(); history.pushState(null, "", location.pathname); show(); }
    });
    show();
  }

  const rv = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => rv.observe(el));
  // safety net: never leave content hidden, even if the observer doesn't fire
  setTimeout(() => document.querySelectorAll(".reveal").forEach(el => el.classList.add("in")), 2500);
})();
