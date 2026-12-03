// Blog list: Language and Category filters plus paging, all in the browser.
// Without this script every post shows. Cards carry their tags in data-tags.

const list = document.querySelector("[data-list]");
if (list) {
  const PER_PAGE = 6;
  const items = Array.from(list.children);
  const buttons = Array.from(document.querySelectorAll(".filters .toggle[data-filter]"));
  const pager = document.querySelector("[data-list-pager]");
  const empty = document.querySelector("[data-list-empty]");
  const count = document.querySelector("[data-list-count]");
  const filters = { language: "all", category: "all" };
  let page = Number(list.dataset.startPage) || 1;

  const tagsOf = (li) => (li.dataset.tags || "").split(" ");
  const matches = (li) => {
    const tags = tagsOf(li);
    return (filters.language === "all" || tags.includes(filters.language)) &&
           (filters.category === "all" || tags.includes(filters.category));
  };

  function pagerButton(label, target, { current = false, aria } = {}) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toggle";
    b.textContent = label;
    if (aria) b.setAttribute("aria-label", aria);
    if (current) b.setAttribute("aria-current", "page");
    b.addEventListener("click", () => {
      page = target;
      render();
      list.scrollIntoView({ block: "start" });
      const first = list.querySelector("li:not([hidden]) a");
      if (first) first.focus({ preventScroll: true });
    });
    return b;
  }

  function render() {
    const visible = items.filter(matches);
    const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
    page = Math.min(Math.max(page, 1), pages);
    const shown = visible.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    items.forEach((li) => { li.hidden = !shown.includes(li); });

    buttons.forEach((b) => b.setAttribute("aria-pressed", String(filters[b.dataset.filter] === b.dataset.value)));
    if (empty) empty.hidden = visible.length > 0;
    if (count) {
      const filtered = filters.language !== "all" || filters.category !== "all";
      count.textContent = filtered ? `${visible.length} of ${items.length} posts` : "";
    }

    if (!pager) return;
    pager.replaceChildren();
    pager.hidden = pages < 2;
    if (pages < 2) return;
    if (page > 1) pager.append(pagerButton("Previous", page - 1));
    for (let i = 1; i <= pages; i++) pager.append(pagerButton(String(i), i, { current: i === page, aria: `Page ${i}` }));
    if (page < pages) pager.append(pagerButton("Next", page + 1));
  }

  buttons.forEach((b) => b.addEventListener("click", () => {
    filters[b.dataset.filter] = b.dataset.value;
    page = 1;
    render();
  }));
  const reset = document.querySelector("[data-list-reset]");
  if (reset) reset.addEventListener("click", () => {
    filters.language = "all";
    filters.category = "all";
    page = 1;
    render();
  });
  render();
}
