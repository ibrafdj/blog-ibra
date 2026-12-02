// Contents list for posts: scroll spy, open subsections for the current section,
// keep the current item visible in the side card, and the phone "Contents" bar.
// Loaded only on pages that render a contents list (layouts/_default/single.html).

const post = document.getElementById("post");
const lists = Array.from(document.querySelectorAll("[data-toc]"));

if (post && lists.length) {
  const heads = Array.from(post.querySelectorAll(".prose h2[id], .prose h3[id]"));
  let parentId = null;
  const items = heads.map((h) => {
    if (h.tagName === "H2") parentId = h.id;
    return { el: h, id: h.id, level: h.tagName === "H2" ? 2 : 3, parent: parentId, text: h.textContent.trim() };
  });
  const byId = new Map(items.map((it) => [it.id, it]));
  const side = document.querySelector(".side");
  const bar = document.querySelector("[data-toc-bar]");
  const barBtn = bar && bar.querySelector("button");
  const drop = bar && document.getElementById(barBtn.getAttribute("aria-controls"));
  const current = bar && bar.querySelector("[data-toc-current]");
  let active;

  function spy(force) {
    const line = Math.min(140, window.innerHeight * 0.3);
    let cur = null;
    for (const it of items) {
      if (it.el.getBoundingClientRect().top <= line) cur = it;
      else break;
    }
    const id = cur ? cur.id : null;
    if (id === active && !force) return;
    active = id;
    const section = cur ? cur.parent : null;

    lists.forEach((ol) => {
      ol.querySelectorAll("a[data-id]").forEach((a) => {
        if (a.dataset.id === id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      // subsections show only for the section being read (the open phone dropdown shows all)
      if (drop && !drop.hidden && drop.contains(ol)) return;
      ol.querySelectorAll(":scope > li").forEach((li) => {
        const sub = li.querySelector(":scope > ol");
        if (sub) sub.hidden = li.querySelector(":scope > a").dataset.id !== section;
      });
    });

    if (current) {
      if (!cur) current.textContent = "Introduction";
      else if (cur.level === 3 && byId.get(cur.parent)) current.textContent = byId.get(cur.parent).text + " › " + cur.text;
      else current.textContent = cur.text;
    }

    // keep the current item in view inside a scrolling side card
    const a = side && side.querySelector("[aria-current]");
    if (a && side.scrollHeight > side.clientHeight) {
      const ar = a.getBoundingClientRect();
      const sr = side.getBoundingClientRect();
      if (ar.top < sr.top + 40 || ar.bottom > sr.bottom - 40) side.scrollTop += ar.top - sr.top - sr.height / 2;
    }
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; spy(false); });
  }, { passive: true });
  window.addEventListener("resize", () => spy(true));
  spy(true);

  // phone bar: tap opens the full list as a dropdown
  if (barBtn && drop) {
    const setOpen = (open, focusBack) => {
      drop.hidden = !open;
      barBtn.setAttribute("aria-expanded", String(open));
      bar.toggleAttribute("data-open", open);
      if (open) {
        // show every subsection in the dropdown
        drop.querySelectorAll("ol ol").forEach((o) => { o.hidden = false; });
        const a = drop.querySelector("[aria-current]") || drop.querySelector("a");
        if (a) a.focus();
      } else {
        spy(true);
        if (focusBack) barBtn.focus();
      }
    };
    barBtn.addEventListener("click", () => setOpen(drop.hidden));
    drop.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drop.hidden) setOpen(false, true); });
    document.addEventListener("click", (e) => { if (!drop.hidden && !bar.contains(e.target)) setOpen(false); });
  }
}
