/**
 * Site motion. No dependencies.
 *
 * The site has one signature moment, the gold ring drawn around the lobby halo on the homepage,
 * and it is pure CSS (global.css, "Hero ring"). This script only adds motion that answers the
 * visitor's own action:
 *
 * - the people wall shows the portrait of the name under the pointer or keyboard focus;
 * - the work index rings the project being read as the visitor scrolls the work section;
 * - the reading ring on case studies shows how much of the page has been read.
 *
 * Content never waits for this script, and nothing here hides anything.
 */

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** People wall: answers the visitor's own action, so it stays on with reduced motion too. */
function mountPeople() {
  document.querySelectorAll<HTMLElement>("[data-people]").forEach((wall) => {
    const portraits = wall.querySelectorAll<HTMLElement>(".people-portrait");
    const rows = wall.querySelectorAll<HTMLElement>("[data-person]");
    let current = 0;
    let layer = 1;

    const show = (index: number) => {
      if (index === current) return;
      portraits[current]?.classList.remove("is-active");
      rows[current]?.classList.remove("is-active");
      const next = portraits[index];
      if (next) next.style.zIndex = String(++layer);
      next?.classList.add("is-active");
      rows[index]?.classList.add("is-active");
      current = index;
    };

    rows.forEach((row, index) => {
      row.addEventListener("pointerenter", () => show(index));
      row.addEventListener("focus", () => show(index));
    });
  });
}

/**
 * Work index (homepage, 1024 px and up): the project crossing the middle of the screen gets the
 * ring in the index beside it, and its frame takes the accent. The index stays plain in-page links
 * without JavaScript. The ring is a state, not decoration, so it also follows with reduced motion
 * (the CSS drops the drawing transition there).
 */
function mountWorkIndex() {
  const toc = document.querySelector<HTMLElement>("[data-work-toc]");
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-work-link]")];
  const plates = [...document.querySelectorAll<HTMLElement>("[data-work-plate]")];
  if (!toc || !links.length || !plates.length || !("IntersectionObserver" in window)) return;

  let current = "";
  const select = (id: string) => {
    if (!id || id === current) return;
    current = id;
    for (const link of links) {
      const on = link.dataset.workLink === id;
      link.classList.toggle("is-current", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    for (const plate of plates) plate.classList.toggle("is-current", plate.dataset.workPlate === id);
  };

  /* A thin band across the middle of the screen. Between two projects the last one keeps the
     ring, so the index never goes blank while the visitor is inside the section. */
  const band = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) select((entry.target as HTMLElement).dataset.workPlate ?? "");
      }
    },
    { rootMargin: "-46% 0px -46% 0px" },
  );
  plates.forEach((plate) => band.observe(plate));
  toc.classList.add("is-armed");
  select(plates[0]?.dataset.workPlate ?? "");
}

/**
 * Reading ring (case studies): a small gold ring in the corner fills as the article is read and
 * takes the visitor back to the top. It appears once the hero has scrolled away. Without
 * JavaScript it stays hidden, and the page is unchanged.
 */
function mountReadingRing() {
  const ring = document.querySelector<HTMLElement>("[data-reading-ring]");
  const article = document.querySelector<HTMLElement>("[data-reading]");
  if (!ring || !article) return;

  let queued = false;
  const update = () => {
    queued = false;
    const box = article.getBoundingClientRect();
    const span = Math.max(box.height - window.innerHeight, 1);
    const read = clamp(-box.top / span);
    ring.style.setProperty("--read", read.toFixed(4));
    ring.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6);
    ring.classList.toggle("is-done", read >= 0.995);
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  window.addEventListener("pageshow", queue);
  if ("ResizeObserver" in window) new ResizeObserver(queue).observe(article);
  update();
}

mountPeople();
mountWorkIndex();
mountReadingRing();
