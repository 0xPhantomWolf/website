/**
 * Markup for the Vortex design. Every page is rendered at build time from src/vortex/content.json,
 * so each route ships as static HTML. Behaviour lives in src/scripts/vortex.ts.
 */
import content from "./content.json";

export interface Shot { alt: string; caption: string; kind: string; src: string; srcSmall?: string; w: number; h: number }
export interface Case {
  slug: string; title: string; cardTitle: string; client: string; subtitle: string; description: string; category: string;
  industry: string; date: string; mediaLayout: string; projectUrl: string; projectUrlLabel: string; technologies: string[];
  overview: string; challengeHeading: string; challenge: string; featuresHeading: string; features: { title: string; text: string }[];
  galleryHeading: string; shots: Shot[]; technologyHeading: string; technology: { status: string; text: string }[];
  role: string; when: string; delivered: string; builtWith: string; integrations: string; qa: string; evidence: string;
  summary: string; kinds: string[]; accent: string;
}
export interface Person {
  slug: string; name: string; role: string; intro: string[]; summary: string; portrait: string; thumb: string;
  sections: { title: string; paras: string[]; groups: { title: string; items: string[][] }[] }[];
}
export interface LegalDoc { title: string; notes: string[]; sections: { title: string; blocks: ({ p: string } | { ul: string[] })[] }[] }
interface Content {
  home: { eyebrow: string; title: string; lede: string; spec_head: string; spec_lede: string; specs: [string, string][]; faq: [string, string][]; film: string[] };
  stages: { title: string; summary: string; details: string[] }[];
  about: { lede: string; intro: string[]; challenges: [string, string][]; principles: [string, string][]; mission: string[]; vision: string[] };
  cases: Case[]; people: Person[]; privacy: LegalDoc; terms: LegalDoc;
}
export const C = content as unknown as Content;
export const CASES = C.cases;
export const PEOPLE = C.people;

export const esc = (s: unknown): string =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const isApp = (c: Case) => c.mediaLayout === "mobile";
const words = (t: string) => esc(t).split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
const chip = (t: string, ac = false) => `<span class="chip${ac ? " ac" : ""}">${esc(t)}</span>`;

const ICON: Record<string, string> = {
  web: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
  ai: '<path d="M12 3.5l1.9 4.9 4.9 1.9-4.9 1.9L12 17.1l-1.9-4.9-4.9-1.9 4.9-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  saas: '<path d="M12 3.5 3.5 8 12 12.5 20.5 8z"/><path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  api: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',
  cloud: '<path d="M7 18.5h10a4 4 0 0 0 .7-7.94 6 6 0 0 0-11.5 1.6A3.5 3.5 0 0 0 7 18.5z"/>',
  design: '<path d="M12 19.5l7-7 2.5 2.5-7 7z"/><path d="M17.5 13.5 16 6 3 3l3 13 7.5 1.5"/><circle cx="10.5" cy="10.5" r="1.8"/>',
  qa: '<path d="M12 3l7.5 3v5.5c0 4.4-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5.1-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};
export const icon = (n: string, s = 22) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

let gid = 0;
const VD = "M26 32 L50 96 L74 32 C106 32 110 96 76 96 L61 96";
/** The VD monogram: V and D drawn as one stroke. `glow` adds the soft violet halo; `cls` is added to the stroke. */
export function logoMark(size: number | string, glow = true, cls = ""): string {
  const id = "vd" + ++gid;
  const halo = glow ? `<path class="vd-glow" d="${VD}" fill="none" stroke="#7C5CFF" stroke-opacity=".35" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" style="filter:blur(6px)"/>` : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 128 128" aria-hidden="true" style="display:block;flex:none;overflow:visible"><defs><linearGradient id="${id}" x1="20" y1="100" x2="108" y2="28" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4B2FE0"/><stop offset="1" stop-color="#3DE0FF"/></linearGradient></defs>${halo}<path class="vd-stroke${cls ? " " + cls : ""}" pathLength="100" d="${VD}" fill="none" stroke="url(#${id})" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
export const lockup = (size = 36) =>
  `<a class="logo" href="/" aria-label="Vortex Digital home">${logoMark(size)}<span class="lk"><span class="lk-1">Vortex</span><span class="lk-2">DIGITAL</span></span></a>`;

/* ---------- images ---------- */
const webImg = (s: Shot, sizes: string, eager = false, alt = s.alt) =>
  `<img src="${s.srcSmall ?? s.src}" srcset="${s.srcSmall ? `${s.srcSmall} 800w, ` : ""}${s.src} 1600w" sizes="${sizes}" width="${s.w}" height="${s.h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const appImg = (s: Shot, alt = s.alt, eager = false) =>
  `<img src="${s.src}" width="${s.w}" height="${s.h}" alt="${esc(alt)}" ${eager ? "" : 'loading="lazy" '}decoding="async">`;
const phones = (c: Case, eager = false) =>
  `<div class="phones">${c.shots.map((s, k) => `<div class="ph ph${k}">${appImg(s, k === 0 ? s.alt : "", eager)}</div>`).join("")}</div>`;

/** A project tile: the product fills the card, with its name over a soft shade. */
export function tile(c: Case, cls = "", eager = false): string {
  const media = isApp(c) ? `<div class="tile-media tile-apps">${phones(c, eager)}</div>` : `<div class="tile-media">${webImg(c.shots[0], "(min-width: 1024px) 680px, 92vw", eager, `${c.client} website`)}</div>`;
  return `<a class="tile ${cls}" href="/portfolio/${c.slug}/" style="--ac:${c.accent}" data-cursor="View">${media}<span class="tile-shade" aria-hidden="true"></span><span class="tile-top"><span class="tile-cat">${esc(c.category)}</span><span class="tile-yr">${esc(c.date.slice(0, 4))}</span></span><span class="tile-meta"><span class="tile-name">${esc(c.cardTitle)}</span><span class="tile-sum">${esc(c.summary)}</span><span class="tile-go">View case study ${icon("arrow", 16)}</span></span></a>`;
}

/* ---------- tunnel ---------- */
export function tunnel(n = 18, op = 0.95, dur = 15, spread = 1, ysc = 0.6, small = false): string {
  const order: [string, number][] = [["scaleup-systems", 0], ["medastare", 0], ["gain-energy-upstrima", 0], ["gowabi", 0], ["born-to-rock", 0], ["daniela-diamonds", 0], ["scaleup-systems", 1], ["medastare", 1], ["gowabi", 1], ["gain-energy-upstrima", 1], ["born-to-rock", 1], ["daniela-diamonds", 1], ["scaleup-systems", 2], ["medastare", 2], ["gowabi", 2], ["gain-energy-upstrima", 2], ["born-to-rock", 2], ["daniela-diamonds", 2]];
  const byId = Object.fromEntries(CASES.map((c) => [c.slug, c]));
  const items = order.slice(0, n).map(([slug, i], j) => {
    const c = byId[slug], s = c.shots[i];
    const ang = (j * 137.5 * Math.PI) / 180, r = (33 + (j % 3) * 8) * spread;
    const x = r * Math.cos(ang), y = r * Math.sin(ang) * ysc * 1.6;
    const inner = isApp(c)
      ? `<div class="ta"${small ? ' style="--aw:6.5cqw"' : ""}><img src="${s.src}" alt="" width="720" height="1560" decoding="async"></div>`
      : `<div class="tw"${small ? ' style="--cw:18cqw"' : ""}><img src="${s.srcSmall}" alt="" width="800" height="500" decoding="async"></div>`;
    return `<div class="fly" style="--x:${x.toFixed(1)}cqw;--y:${y.toFixed(1)}cqh;--dl:${(-(j / n) * dur).toFixed(2)}s;--dur:${dur}s;--op:${op};transform:translate3d(${(x * 0.55).toFixed(1)}cqw,${(y * 0.55).toFixed(1)}cqh,-1400px);opacity:${(op * 0.5).toFixed(2)}"><div>${inner}</div></div>`;
  });
  return `<canvas class="stars" aria-hidden="true"></canvas><div class="tunnel" aria-hidden="true"><div class="tunnel-spin">${items.join("")}</div></div><div class="vign" aria-hidden="true"></div>`;
}
const pill = (t: string) => `<p class="pill" data-intro><i></i>${esc(t)}</p>`;
const shead = (id: string, title: string, side = "") => `<div class="shead"><h2 id="${id}" class="fd" data-reveal>${title}</h2>${side ? `<div data-reveal>${side}</div>` : ""}</div>`;
export const innerHero = (pillText: string, title: string, lede: string, extra = "", h = 640) =>
  `<section class="hero inner" style="--hero-h:${h}px" aria-labelledby="page-h">${tunnel(10, 0.5, 22, 1.15, 0.55, true)}<div class="hero-c">${pill(pillText)}<h1 id="page-h" class="fd" data-split>${words(title)}</h1><p class="lede" data-intro>${lede}</p>${extra}</div></section>`;

/* ---------- footer ---------- */
const NAV: [string, string][] = [["/about/", "About"], ["/portfolio/", "Work"], ["/process/", "Process"], ["/team/", "Team"]];
export function footer(withCta = true): string {
  const steps = ["We read your inquiry and reply to the email address you give.", "We talk through the product, the users, and what the first release has to do.", "If there is a fit, discovery and a written proposal follow."];
  const cta = withCta
    ? `<div class="wrap"><div class="cta"><span class="big-rings" aria-hidden="true">${logoMark("100%", false)}</span><h2 class="fd" data-split>${words("Have an idea? Let’s build it.")}</h2><p>Tell us what you’re working on. We’ll help you explore the right technical approach for your next product.</p><div class="hero-ctas"><a class="btn btn-glow" href="/contact/" data-magnetic>Start a project</a><a class="btn btn-glass" href="/process/">See our process</a></div><ol class="steps">${steps.map((s, i) => `<li><span class="num">${i + 1}</span>${esc(s)}</li>`).join("")}</ol></div></div>`
    : "";
  const col = (title: string, items: [string, string][]) => `<div><h3>${title}</h3><ul>${items.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></div>`;
  const word = "Vortex".split("").map((l) => `<span class="lt">${l}</span>`).join("");
  return `<footer class="ftr">${cta}<div class="wrap"><div class="ftr-grid"><div class="ftr-brand">${lockup(46)}<p>Software engineering for startups. Web and mobile applications, AI features and SaaS platforms, from idea to product, built together.</p><div class="ftr-actions"><a class="btn btn-glow" href="/contact/" data-magnetic>Start a project</a></div><p class="ftr-note">We read every inquiry and reply to the email address you give.</p></div><nav class="ftr-cols" aria-label="Footer">${col("Company", [...NAV, ["/contact/", "Contact"]])}${col("Work", CASES.map((c) => [`/portfolio/${c.slug}/`, c.cardTitle]))}${col("Legal", [["/privacy/", "Privacy policy"], ["/terms/", "Terms of service"]])}</nav></div><div class="ftr-word" aria-hidden="true"><div class="fw"><span class="base">${word}</span><span class="fill">Vortex</span></div><div class="ftr-mark">${logoMark(220)}</div></div><div class="ftr-bottom"><p>© ${new Date().getFullYear()} Vortex Digital</p><nav aria-label="Legal"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav><button class="totop" type="button" data-top>${logoMark(26)}<span>Back to top</span></button></div></div></footer>`;
}

/* ---------- pages ---------- */
export function pageHome(): string {
  const h = C.home;
  const star = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z" fill="#7C5CFF"/></svg>`;
  const marq = h.specs.map(([t]) => `<span>${esc(t)}${star}</span>`).join("");
  const stmt = esc(h.spec_lede).split(" ").map((w) => `<span class="sw">${w}</span>`).join(" ");
  const svcIcons = ["web", "mobile", "ai", "saas", "api", "cloud", "design", "qa"];
  const ppl = PEOPLE.map((p) => `<a class="person" href="/team/${p.slug}/" data-reveal><span class="portrait"><img src="${p.thumb}" alt="Portrait of ${esc(p.name)}" width="400" height="500" loading="lazy" decoding="async"></span><span class="person-n">${esc(p.name)}</span><span class="person-r">${esc(p.role)}</span></a>`).join("");
  return `<section class="hero" aria-labelledby="page-h">${tunnel()}<div class="hero-c">${pill(h.eyebrow)}<h1 id="page-h" class="fd" data-split>${words(h.title)}</h1><p class="lede" data-intro>${esc(h.lede)}</p><div class="hero-ctas" data-intro><a class="btn btn-glow" href="/contact/" data-magnetic>Start a project</a><a class="btn btn-glass" href="/portfolio/">See our work</a></div><div class="recent" data-intro><p>Recent products we helped build</p><ul>${CASES.map((c) => `<li><a href="/portfolio/${c.slug}/">${esc(c.cardTitle)}</a></li>`).join("")}</ul></div></div><span class="scroll-cue" aria-hidden="true"></span></section>
<div class="marq" aria-hidden="true"><div class="marq-t">${marq}${marq}</div></div>
<section class="sec stmt" aria-label="About us"><div class="wrap"><p data-scrub>${stmt}</p><p class="stmt-link"><a class="lnk" href="/about/">About Vortex Digital</a></p></div></section>
<section class="work-sec" aria-labelledby="work-h"><div class="wrap">${shead("work-h", "Products we’ve helped build", `<p>Six products across sales software, fashion, energy, wellness, jewelry and games.</p>`)}</div><div class="hwrap"><div class="htrack">${CASES.map((c) => tile(c, "htile")).join("")}<a class="hend" href="/portfolio/" data-cursor="Open"><span class="fd">See all work</span><span>Filter by websites, mobile apps and e-commerce.</span>${icon("arrow", 28)}</a></div><div class="hprog" aria-hidden="true"><i></i></div></div></section>
<section class="film" aria-labelledby="film-h"><div class="film-frame"><video playsinline muted loop preload="none" poster="/videos/vortex-team-poster.webp" aria-label="Illustrative team scenes: people collaborating on design and engineering. Not a recording of a Vortex Digital event."><source src="/videos/vortex-team-showcase.mp4" type="video/mp4"></video><div class="film-ctl"><button type="button" data-film="play">${icon("play", 18)}<span>Play</span></button><button type="button" data-film="sound" aria-pressed="false">${icon("mute", 18)}<span>Sound off</span></button></div></div><div class="wrap film-copy"><h2 id="film-h" class="fd" data-reveal>${esc(h.film[0])}</h2><div data-reveal><p class="tx2">${esc(h.film[1])}</p><p class="mu small">${esc(h.film[2])}</p><p><a class="lnk" href="/team/">Meet our team</a></p></div></div></section>
<section class="sec" aria-labelledby="svc-h"><div class="wrap">${shead("svc-h", esc(h.spec_head), `<p>Eight specialties for a startup product, from the first screen to the release pipeline.</p>`)}<div class="grid-auto">${h.specs.map(([t, d], i) => `<div class="card svc" data-reveal><span class="ibox">${icon(svcIcons[i])}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>
<section class="sec-b" aria-labelledby="proc-h"><div class="wrap">${shead("proc-h", "From concept to launch", `<a class="lnk" href="/process/">See the full process</a>`)}<div class="proc"><div class="proc-l"><p class="mu small">Stage <span data-stage-n>1</span> of 6</p><div class="proc-num" data-stage-big aria-hidden="true">01</div><p class="fd proc-t" data-stage-title>${esc(C.stages[0].title)}</p><div class="proc-bar"><i data-stage-bar></i></div><p class="tx2">Scope and timing are agreed with you before work begins.</p></div><div class="proc-r">${C.stages.map((s, i) => `<article class="card stage${i === 0 ? " on" : ""}" data-stage="${i}" data-title="${esc(s.title)}"><p class="mu small">Stage ${i + 1}</p><h3 class="fd">${esc(s.title)}</h3><p class="tx2">${esc(s.summary)}</p><ul>${s.details.slice(0, 3).map((d) => `<li><span class="ck">${icon("check", 18)}</span>${esc(d)}</li>`).join("")}</ul></article>`).join("")}</div></div></div></section>
<section class="sec-b" aria-labelledby="team-h"><div class="wrap">${shead("team-h", "The people behind the code", `<p>Leadership, engineering, design, delivery, and quality, working as one team on your product.</p>`)}<div class="ppl-grid">${ppl}<a class="allteam" href="/team/" data-reveal><span class="fd">Meet the whole team</span><span>Nine people across leadership, engineering, design, delivery and quality.</span></a></div></div></section>
<section class="sec-b" aria-labelledby="faq-h"><div class="wrap split"><div class="faq-head" data-reveal><h2 id="faq-h" class="fd">Before we begin</h2><p class="tx2">What founders usually ask first. If your question isn’t here, ask us directly.</p><a class="btn btn-glass" href="/contact/">Ask a question</a></div><div class="faq" data-reveal>${h.faq.map(([q, a], i) => `<div class="faq-i"><h3><button class="faq-q" type="button" aria-expanded="false" aria-controls="fa${i}">${esc(q)}<span class="plus" aria-hidden="true">+</span></button></h3><div class="faq-a" id="fa${i}" role="region"><div><p>${esc(a)}</p></div></div></div>`).join("")}</div></div></section>
${footer()}`;
}

export function pageAbout(): string {
  const X = C.about;
  const faces = PEOPLE.map((p) => `<img src="${p.thumb}" alt="${esc(p.name)}" width="44" height="55" loading="lazy">`).join("");
  const ci = ["ai", "mobile", "web", "cloud"];
  return `${innerHero("About Vortex Digital", "We build software for what’s next", esc(X.lede), `<p data-intro class="hero-tag">From idea to product. Built together.</p>`)}
<section class="sec-b" aria-label="Studio"><div class="wrap"><figure class="studio" data-reveal><img data-parallax src="/images/vortex-digital-hall.png" alt="The Vortex Digital reception" width="2400" height="1350" loading="lazy" decoding="async"><figcaption><span class="faces">${faces}</span>Nine people, one team</figcaption></figure></div></section>
<section class="sec-b" aria-labelledby="built-h"><div class="wrap split"><h2 id="built-h" class="fd" data-reveal>A development team built around products</h2><div data-reveal>${X.intro.map((p) => `<p class="tx2 big">${esc(p)}</p>`).join("")}</div></div></section>
<section class="sec-b" aria-labelledby="chal-h"><div class="wrap">${shead("chal-h", "Built for startup challenges", `<p>The situations we are set up to help with.</p>`)}<div class="g2">${X.challenges.map(([t, d], i) => `<div class="card pad" data-reveal><span class="ibox">${icon(ci[i % 4])}</span><h3 class="fd h3">${esc(t)}</h3><p class="tx2">${esc(d)}</p></div>`).join("")}</div></div></section>
<section class="sec-b" aria-label="Mission and vision"><div class="wrap g2"><div class="mission" data-reveal><h2>Our mission</h2><p class="fd">${esc(X.mission[0])}</p><p>${esc(X.mission[1])}</p></div><div class="card vision" data-reveal><h2>Our vision</h2><p class="fd">${esc(X.vision[0])}</p><p class="tx2">${esc(X.vision[1])}</p></div></div></section>
<section class="sec-b" aria-labelledby="prin-h"><div class="wrap">${shead("prin-h", "How we think about building software")}<div class="rows">${X.principles.map(([t, d]) => `<div class="rowline" data-reveal><h3 class="fd">${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>${footer()}`;
}

export function pageWork(): string {
  const tabs: [string, string][] = [["all", "All work"], ["web", "Websites"], ["mobile", "Mobile apps"], ["ecom", "E-commerce"]];
  const count = (k: string) => (k === "all" ? CASES.length : CASES.filter((c) => c.kinds.includes(k)).length);
  return `${innerHero("Portfolio", "Selected work", "Web and mobile products we’ve helped build across industries.", "", 560)}
<section class="sec-b" aria-label="Projects"><div class="wrap"><div class="work-bar"><div class="tabs" role="group" aria-label="Filter projects">${tabs.map(([k, t], i) => `<button class="tab" type="button" data-filter="${k}" aria-pressed="${i === 0}">${t}<small>${count(k)}</small></button>`).join("")}</div><p class="mu small" aria-live="polite" data-count>${CASES.length} projects</p></div><div class="work-grid">${CASES.map((c, i) => `<div class="proj-wrap${i % 3 === 0 ? " wide" : ""}" data-kinds="${c.kinds.join(" ")}" data-reveal>${tile(c, "", i < 2)}</div>`).join("")}</div></div></section>${footer()}`;
}

export function pageCase(c: Case): string {
  const i = CASES.indexOf(c), next = CASES[(i + 1) % CASES.length];
  const facts = [["Client", c.client], ["Industry", c.industry], ["Year", c.date.slice(0, 4)], ["Platform", c.technologies.join(", ")]];
  const detail = [["Our role", c.role], ["When", c.when], ["What we delivered", c.delivered], ["Built with", c.builtWith], ["Integrations", c.integrations], ["Testing and release", c.qa]].filter(([, v]) => v && v.trim());
  const heroVis = isApp(c) ? `<div class="case-apps" style="--ac:${c.accent}">${phones(c, true)}</div>` : `<div class="case-shot">${webImg(c.shots[0], "(min-width: 1312px) 1184px, 92vw", true)}</div>`;
  const fi = ["ai", "grid", "web", "design", "mobile", "qa"];
  const gallery = isApp(c)
    ? `<div class="gal-apps" style="--ac:${c.accent}">${c.shots.map((s, k) => `<figure data-reveal><button type="button" data-lb="${k}" data-src="${s.src}" data-w="${s.w}" data-h="${s.h}" data-alt="${esc(s.alt)}" data-cap="${esc(s.caption)}" aria-label="View larger: ${esc(s.alt)}">${appImg(s)}</button><figcaption>${esc(s.caption)}</figcaption></figure>`).join("")}</div>`
    : `<div class="gal">${c.shots.map((s, k) => `<figure class="${k === 0 ? "wide" : ""}" data-reveal><button type="button" data-lb="${k}" data-src="${s.src}" data-w="${s.w}" data-h="${s.h}" data-alt="${esc(s.alt)}" data-cap="${esc(s.caption)}" aria-label="View larger: ${esc(s.alt)}">${webImg(s, k === 0 ? "(min-width: 1312px) 1184px, 92vw" : "(min-width: 1024px) 580px, 92vw")}</button><figcaption>${esc(s.caption)}</figcaption></figure>`).join("")}</div>`;
  return `<section class="case-hero" aria-labelledby="page-h" style="--ac:${c.accent}"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb" data-intro><a href="/">Home</a><span aria-hidden="true">/</span><a href="/portfolio/">Work</a><span aria-hidden="true">/</span><span aria-current="page">${esc(c.cardTitle)}</span></nav><p class="case-cat" data-intro>${esc(c.category)}</p><h1 id="page-h" class="fd case-title"><span class="case-name" data-split>${words(c.cardTitle)}</span><span class="case-sub" data-intro>${esc(c.title.split(" — ")[1] || c.subtitle || c.industry)}</span></h1><div class="case-intro" data-intro><p class="tx2">${esc(c.description)}</p>${c.projectUrl ? `<a class="btn btn-glow" href="${esc(c.projectUrl)}" target="_blank" rel="noopener noreferrer" data-magnetic>${esc(c.projectUrlLabel)} ${icon("ext", 16)}<span class="sr">(opens in a new tab)</span></a>` : ""}</div><dl class="facts" data-intro>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div></section>
<section class="case-vis" aria-label="Product" style="--ac:${c.accent}"><div class="wrap" data-reveal>${heroVis}</div></section>
<section class="sec-b" aria-label="Overview"><div class="wrap ed">${c.overview ? `<div class="ed-row" data-reveal><h2 class="fd">Product overview</h2><p class="tx2 big">${esc(c.overview)}</p></div>` : ""}${c.challenge ? `<div class="ed-row" data-reveal><h2 class="fd">${esc(c.challengeHeading)}</h2><p class="tx2 big">${esc(c.challenge)}</p></div>` : ""}<div class="ed-row" data-reveal><h2 class="fd">Our part</h2><dl class="detail">${detail.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div></div></section>
${c.features.length ? `<section class="sec-b" aria-labelledby="f-h"><div class="wrap">${shead("f-h", esc(c.featuresHeading))}<div class="grid-auto feat">${c.features.map((f, k) => `<div class="card pad" data-reveal><span class="ibox">${icon(fi[k % fi.length])}</span><h3>${esc(f.title)}</h3><p class="tx2">${esc(f.text)}</p></div>`).join("")}</div></div></section>` : ""}
<section class="sec-b" aria-labelledby="g-h"><div class="wrap">${shead("g-h", esc(c.galleryHeading))}${gallery}</div></section>
${c.technology.length ? `<section class="sec-b" aria-labelledby="t-h"><div class="wrap ed"><div class="ed-row"><h2 id="t-h" class="fd" data-reveal>${esc(c.technologyHeading)}</h2><div class="rows">${c.technology.map((t) => `<div class="rowline" data-reveal><span>${chip(t.status, true)}</span><p>${esc(t.text)}</p></div>`).join("")}</div></div></div></section>` : ""}
<section class="next" aria-labelledby="n-h"><div class="wrap"><p id="n-h" class="mu small">Next project</p>${tile(next, "next-tile")}${c.evidence ? `<p class="fine">${esc(c.evidence)} Trademarks and page designs belong to their owners; a live link is not a client endorsement.</p>` : ""}</div></section>${footer()}`;
}

export function pageProcess(): string {
  return `${innerHero("Our process", "From concept to launch", "Six stages, with scope and timing agreed with you before work begins.", `<div class="jumps" data-intro>${C.stages.map((s, i) => `<button type="button" class="btn btn-glass btn-sm" data-jump="st${i}">${i + 1}. ${esc(s.title)}</button>`).join("")}</div>`, 660)}
<section class="sec-b" aria-label="Stages"><div class="wrap"><ol class="tl" data-tl><span class="tl-line" aria-hidden="true"><i></i></span>${C.stages.map((s, i) => `<li id="st${i}" data-reveal><span class="tl-dot" aria-hidden="true">${i + 1}</span><div class="card pad tl-card"><div><p class="mu small">Stage ${i + 1} of 6</p><h2 class="fd">${esc(s.title)}</h2><p class="tx2">${esc(s.summary)}</p></div><ul class="tick">${s.details.map((d) => `<li><span class="ck">${icon("check", 18)}</span>${esc(d)}</li>`).join("")}</ul></div></li>`).join("")}</ol></div></section>${footer()}`;
}

export function pageTeam(): string {
  return `${innerHero("Our team", "The people behind Vortex Digital", "Leadership, engineering, design, delivery, and quality working as one team on your product.", "", 600)}
<section class="sec-b" aria-label="People"><div class="wrap team-grid">${PEOPLE.map((p, i) => `<a class="member" href="/team/${p.slug}/" data-cursor="Profile" data-reveal><span class="portrait"><img src="${p.portrait}" alt="Portrait of ${esc(p.name)}" width="800" height="1000" ${i < 3 ? "" : 'loading="lazy" '}decoding="async"></span><span class="member-b"><span class="fd member-n">${esc(p.name)}</span><span class="member-r">${esc(p.role)}</span><span class="tx2 member-s">${esc(p.summary)}</span></span></a>`).join("")}</div></section>${footer()}`;
}

export function pageProfile(p: Person): string {
  const byName = Object.fromEntries(PEOPLE.map((q) => [q.name, q]));
  const secs = p.sections.map((s) => {
    if (/related/i.test(s.title)) {
      const items = s.groups.flatMap((g) => g.items);
      return `<section class="sec-b"><div class="wrap">${shead("rel-h", esc(s.title), s.paras[0] ? `<p>${esc(s.paras[0])}</p>` : "")}<ul class="related">${items.map((it) => { const q = byName[it[0]]; return `<li data-reveal>${q ? `<a class="card rel" href="/team/${q.slug}/"><img src="${q.thumb}" alt="" width="72" height="90" loading="lazy"><span><span class="rel-n">${esc(it[0])}</span><span class="rel-r">${esc(it[1] || "")}</span><span class="tx2 rel-t">${esc(it.slice(2).join(" "))}</span></span></a>` : `<div class="card pad">${esc(it.join(" "))}</div>`}</li>`; }).join("")}</ul></div></section>`;
    }
    const groups = s.groups.filter((g) => g.items.length);
    return `<section class="sec-b"><div class="wrap ed"><div class="ed-row"><h2 class="fd" data-reveal>${esc(s.title)}</h2><div>${s.paras.map((t) => `<p class="tx2 big" data-reveal>${esc(t)}</p>`).join("")}${groups.length ? `<div class="g2 tight">${groups.map((g) => `<div class="card pad" data-reveal>${g.title ? `<h3 class="fd h3">${esc(g.title)}</h3>` : ""}<ul class="tick">${g.items.map((it) => `<li><span class="ck">${icon("check", 18)}</span><span><strong>${esc(it[0])}</strong>${it.length > 1 ? `<span class="tx2">${esc(it.slice(1).join(" "))}</span>` : ""}</span></li>`).join("")}</ul></div>`).join("")}</div>` : ""}</div></div></div></section>`;
  }).join("");
  return `<section class="profile-hero" aria-labelledby="page-h"><div class="wrap"><p data-intro><a class="lnk" href="/team/">Back to the team</a></p><div class="profile-in"><div class="profile-photo" data-intro data-tilt><img src="${p.portrait}" alt="Portrait of ${esc(p.name)}" width="800" height="1000" fetchpriority="high"></div><div class="profile-text"><p data-intro>${chip(p.role, true)}</p><h1 id="page-h" class="fd" data-split>${words(p.name)}</h1>${p.intro.map((t, k) => `<p data-intro class="${k ? "profile-years" : "tx2 profile-lede"}">${esc(t)}</p>`).join("")}</div></div></div></section>${secs}${footer()}`;
}

export function pageContact(opts: { endpoint: string; configured: boolean; email: string; emailIsPlaceholder: boolean; projectTypes: readonly string[]; budgets: readonly string[]; timelines: readonly string[] }): string {
  const chev = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A90B4" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
  const fld = (id: string, label: string, req: boolean, ctrl: string) => `<div class="fl"><label for="${id}">${label}<span>${req ? "Required" : "Optional"}</span></label>${ctrl}<p class="err" id="${id}-err" hidden></p></div>`;
  const sel = (id: string, name: string, first: string, list: readonly string[]) => `<div class="sel"><select class="in" id="${id}" name="${name}"><option value="">${first}</option>${list.map((o) => `<option>${esc(o)}</option>`).join("")}</select>${chev}</div>`;
  const steps = ["We read your inquiry and reply to the email address you give.", "We start with a conversation about the product, the users, and what the first release has to do.", "If there is a fit, discovery and a written proposal follow. Scope, timing, and commercial terms are agreed there."];
  return `<section class="contact" aria-labelledby="page-h"><div class="wrap contact-in"><div class="contact-l">${pill("Contact")}<h1 id="page-h" class="fd" data-split>${words("Tell us about your project")}</h1><p class="tx2 big" data-intro>Tell us about your product, the kind of work you need, and where the project stands. Budget and timeline can wait.</p>${opts.emailIsPlaceholder ? "" : `<p data-intro class="contact-mail">Prefer email? <a class="lnk" href="mailto:${esc(opts.email)}">${esc(opts.email)}</a></p>`}<div class="card pad" data-intro><h2 class="small-h">What happens next</h2><ol class="tick">${steps.map((s, i) => `<li><span class="num">${i + 1}</span><span class="tx2">${esc(s)}</span></li>`).join("")}</ol></div></div>
<form class="form" data-intro novalidate action="${opts.configured ? esc(opts.endpoint) : "#"}" method="post" data-endpoint="${opts.configured ? esc(opts.endpoint) : ""}" aria-label="Project inquiry">${opts.configured ? "" : `<p class="doc-note" data-delivery="unconfigured">Online message delivery isn’t configured yet. You can draft your inquiry here and copy it, but this site won’t send it.</p>`}<div class="fg">${fld("full-name", "Full name", true, `<input class="in" id="full-name" name="name" autocomplete="name" required>`)}${fld("business-email", "Email", true, `<input class="in" id="business-email" name="email" type="email" autocomplete="email" inputmode="email" required>`)}${fld("company-name", "Company", true, `<input class="in" id="company-name" name="company" autocomplete="organization" required>`)}${fld("project-type", "Project type", true, sel("project-type", "service", "Select a project type", opts.projectTypes))}${fld("estimated-budget", "Estimated budget", false, sel("estimated-budget", "budget", "No budget yet", opts.budgets))}${fld("expected-timeline", "Expected timeline", false, sel("expected-timeline", "timeline", "No timeline yet", opts.timelines))}</div>${fld("project-description", "Project description", true, `<textarea class="in" id="project-description" name="message" aria-describedby="message-help" required></textarea>`)}<p id="message-help" class="mu small help">A short description is enough. Say what the product should do.</p><div class="hp" aria-hidden="true"><label for="gotcha">Leave this field empty</label><input id="gotcha" name="_gotcha" tabindex="-1" autocomplete="off"></div><label class="consent"><input type="checkbox" id="privacy-consent" name="consent" value="yes"><span>I agree to the processing of this inquiry as described in the <a class="lnk" href="/privacy/">Privacy Policy</a>.</span></label><p class="err" id="privacy-consent-err" hidden></p><button class="btn btn-glow" type="submit" data-magnetic>Send message</button><p class="mu small center">Sending an inquiry does not create a contract.</p><div data-done hidden></div></form></div></section>${footer(false)}`;
}

export function pageLegal(doc: LegalDoc, label: string): string {
  return `${innerHero(label, doc.title.replace(/\.$/, ""), doc.notes.map(esc).join(" "), "", 540)}
<section class="sec-b" aria-label="${esc(label)}"><div class="wrap doc"><nav class="toc" aria-label="On this page"><h2 class="mu">On this page</h2>${doc.sections.map((s, i) => `<button type="button" data-jump="ls${i}">${esc(s.title)}</button>`).join("")}</nav><div class="doc-body"><p class="doc-note">This text is a template and needs review by a qualified lawyer before publication.</p>${doc.sections.map((s, i) => `<section id="ls${i}"><h2 class="fd">${esc(s.title)}</h2>${s.blocks.map((b) => ("p" in b ? `<p>${esc(b.p)}</p>` : `<ul>${b.ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`)).join("")}</section>`).join("")}</div></div></section>${footer(false)}`;
}

export const page404 = () =>
  `<section class="hero" aria-labelledby="page-h">${tunnel(14, 0.7, 12, 1.1)}<div class="hero-c"><p class="fd n404" aria-hidden="true" data-intro>404</p><h1 id="page-h" class="fd h404" data-split>${words("This page is not on the map.")}</h1><p class="lede" data-intro>The link may be out of date, or the page has not been published. You can return home or tell us what you were looking for.</p><div class="hero-ctas" data-intro><a class="btn btn-glow" href="/">Back to home</a><a class="btn btn-glass" href="/contact/">Contact the team</a></div></div></section>${footer(false)}`;
