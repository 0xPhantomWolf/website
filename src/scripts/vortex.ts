/** Behaviour for the Vortex design: hero motion, scroll animation, video, filters, image viewer, inquiry form, menu. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { composeInquiry, inquiryProblems, planDelivery, submitToProvider, type InquiryValues } from "../utils/inquiry";

const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const svg = (d: string, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
};

function chrome() {
  const hdr = $(".hdr");
  const onScroll = () => hdr?.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const mnu = $(".mnu"), open = $<HTMLButtonElement>("[data-menu-open]"), close = $<HTMLButtonElement>("[data-menu-close]");
  if (mnu && open && close) {
    // While the menu is open, the page behind it is inert, so Tab stays inside the menu (it is aria-modal).
    const behind = [$(".skip"), hdr, $("main")].filter((el): el is HTMLElement => !!el);
    const isOpen = () => mnu.classList.contains("open");
    const setMenu = (o: boolean, refocus = true) => {
      mnu.classList.toggle("open", o);
      mnu.setAttribute("aria-hidden", String(!o));
      mnu.toggleAttribute("inert", !o);
      behind.forEach((el) => el.toggleAttribute("inert", o));
      document.body.style.overflow = o ? "hidden" : "";
      open.setAttribute("aria-expanded", String(o));
      if (o) setTimeout(() => close.focus(), 60); else if (refocus) open.focus();
    };
    mnu.setAttribute("inert", "");
    open.addEventListener("click", () => setMenu(true));
    close.addEventListener("click", () => setMenu(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) setMenu(false); });
    // The menu exists only below the 920px breakpoint; widening the window closes it so the page is not left inert.
    matchMedia("(min-width: 921px)").addEventListener("change", (e) => { if (e.matches && isOpen()) setMenu(false, false); });
  }
  const loader = $(".loader");
  if (loader && document.documentElement.classList.contains("first")) setTimeout(() => loader.classList.add("done"), REDUCE ? 0 : 1250);
  $$("[data-top]").forEach((b) => b.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: REDUCE ? "auto" : "smooth" });
    $("#page-h")?.setAttribute("tabindex", "-1");
    $<HTMLElement>("#page-h")?.focus({ preventScroll: true });
  }));
  if (FINE && !REDUCE) {
    const cur = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring");
    if (!cur || !dot || !ring) return;
    let x = 0, y = 0, rx = 0, ry = 0, raf = 0;
    const loop = () => { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; raf = requestAnimationFrame(loop); };
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (!cur.classList.contains("on")) { cur.classList.add("on"); rx = e.clientX; ry = e.clientY; raf = requestAnimationFrame(loop); }
      x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`;
      const t = (e.target as Element).closest?.("[data-cursor], a, button") as HTMLElement | null;
      const label = t?.dataset.cursor || "";
      ring.classList.toggle("big", !!label); ring.classList.toggle("hov", !!t && !label); ring.textContent = label;
    }, { passive: true });
    document.addEventListener("mouseleave", () => { cur.classList.remove("on"); cancelAnimationFrame(raf); });
  }
}

function heroMotion() {
  $$(".hero").forEach((hero) => {
    const cv = $<HTMLCanvasElement>(".stars", hero);
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, on = true, boost = 0, px = 0, py = 0, tx = 0, ty = 0;
    const stars = Array.from({ length: 220 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), pz: 1 }));
    const size = () => { w = hero.clientWidth; h = hero.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const draw = () => {
      raf = 0;
      if (!on) return;
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      hero.style.setProperty("--px", (px * 60).toFixed(1) + "px");
      hero.style.setProperty("--py", (py * 40).toFixed(1) + "px");
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2 + px * 60, cy = h / 2 + py * 40, sp = 0.0026 + boost * 0.02, k = w * 0.25;
      for (const s of stars) {
        s.pz = s.z; s.z -= sp;
        if (s.z <= 0.02) { s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; s.z = 1; s.pz = 1; }
        const a = Math.min(1, (1 - s.z) * 1.3);
        ctx.strokeStyle = s.x > 0 ? `rgba(61,224,255,${a * 0.8})` : `rgba(169,155,255,${a * 0.8})`;
        ctx.lineWidth = Math.max(0.6, (1 - s.z) * 2.2);
        ctx.beginPath(); ctx.moveTo(cx + (s.x / s.pz) * k, cy + (s.y / s.pz) * k); ctx.lineTo(cx + (s.x / s.z) * k, cy + (s.y / s.z) * k); ctx.stroke();
      }
      if (!REDUCE) raf = requestAnimationFrame(draw);
    };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(hero);
    if (FINE && !REDUCE) window.addEventListener("pointermove", (e) => { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; }, { passive: true });
    window.addEventListener("scroll", () => { boost = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)); }, { passive: true });
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", () => { on = !document.hidden; if (on && !raf) raf = requestAnimationFrame(draw); });
    raf = requestAnimationFrame(draw);
  });
}

function film() {
  const v = $<HTMLVideoElement>(".film video"), play = $("[data-film=play]"), snd = $("[data-film=sound]");
  if (!v || !play || !snd) return;
  let held = false, onScreen = false;
  const ui = () => {
    play.innerHTML = v.paused ? `${svg(I.play)}<span>Play</span>` : `${svg(I.pause)}<span>Pause</span>`;
    snd.innerHTML = v.muted ? `${svg(I.mute)}<span>Sound off</span>` : `${svg(I.sound)}<span>Sound on</span>`;
    snd.setAttribute("aria-pressed", String(!v.muted));
  };
  const sync = () => { const want = onScreen && !held && !REDUCE; if (want && v.paused) v.play().catch(() => {}); else if (!want && !v.paused && !held) v.pause(); };
  ["play", "pause", "volumechange"].forEach((ev) => v.addEventListener(ev, ui));
  play.addEventListener("click", () => { if (v.paused) { held = false; v.play().catch(() => {}); } else { held = true; v.pause(); } });
  snd.addEventListener("click", () => { v.muted = !v.muted; });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0.35 }).observe(v);
  ui();
}

function faq() { $$(".faq-q").forEach((b) => b.addEventListener("click", () => b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true")))); }

function filters() {
  const tabs = $$<HTMLButtonElement>("[data-filter]");
  if (!tabs.length) return;
  const cards = $$(".proj-wrap"), count = $("[data-count]");
  tabs.forEach((t) => t.addEventListener("click", () => {
    const k = t.dataset.filter || "all";
    tabs.forEach((x) => x.setAttribute("aria-pressed", String(x === t)));
    let n = 0;
    cards.forEach((c) => {
      const show = k === "all" || (c.dataset.kinds || "").split(" ").includes(k);
      c.hidden = !show;
      c.classList.toggle("wide", show && n % 3 === 0 && k === "all");
      if (show) { n++; if (!REDUCE) c.animate([{ opacity: 0, transform: "translateY(18px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "cubic-bezier(.2,.7,.2,1)", delay: n * 50, fill: "backwards" }); }
    });
    if (count) count.textContent = `${n} ${n === 1 ? "project" : "projects"}`;
    ScrollTrigger.refresh();
  }));
}

function lightbox() {
  const btns = $$<HTMLButtonElement>("[data-lb]"), dlg = $<HTMLDialogElement>("#lb");
  if (!btns.length || !dlg) return;
  const img = $<HTMLImageElement>(".lb-img", dlg)!, cap = $(".lb-bar p", dlg)!;
  let k = 0;
  const show = () => { const b = btns[k].dataset; img.src = b.src || ""; img.alt = b.alt || ""; img.width = Number(b.w); img.height = Number(b.h); cap.textContent = `${k + 1} of ${btns.length}: ${b.cap || ""}`; };
  const nav = (d: number) => { k = (k + d + btns.length) % btns.length; show(); };
  btns.forEach((b, i) => b.addEventListener("click", () => { k = i; show(); dlg.showModal(); }));
  $("[data-lb-prev]", dlg)?.addEventListener("click", () => nav(-1));
  $("[data-lb-next]", dlg)?.addEventListener("click", () => nav(1));
  $("[data-lb-close]", dlg)?.addEventListener("click", () => dlg.close());
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") nav(1); if (e.key === "ArrowLeft") nav(-1); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
}

function jumps() { $$("[data-jump]").forEach((b) => b.addEventListener("click", () => document.getElementById(b.dataset.jump || "")?.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "start" }))); }

function contactForm() {
  const f = $<HTMLFormElement>("form.form");
  if (!f) return;
  const started = performance.now();
  const val = (id: string) => ($<HTMLInputElement>("#" + id)?.value || "").trim();
  const ids = ["full-name", "business-email", "company-name", "project-type", "estimated-budget", "expected-timeline", "project-description", "privacy-consent"];
  const setErr = (id: string, msg: string) => {
    const el = document.getElementById(id), er = document.getElementById(id + "-err");
    if (el?.classList.contains("in")) el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (er) { er.textContent = msg; er.hidden = !msg; }
    if (el && el.id !== "project-description") { if (msg) el.setAttribute("aria-describedby", id + "-err"); else el.removeAttribute("aria-describedby"); }
  };
  const done = $("[data-done]", f)!, btn = $<HTMLButtonElement>("button[type=submit]", f)!;
  const fallback = (lead: string, text: string, note = "Copy your inquiry and email it to the team, or try again later.") => {
    done.hidden = false;
    done.innerHTML = `<div class="ok" role="status"><p class="fd">${esc(lead)}</p><p class="tx2">${esc(note)}</p><textarea class="in" readonly rows="7">${esc(text)}</textarea><p><button type="button" class="btn btn-glass btn-sm" data-copy>Copy inquiry</button></p></div>`;
    $("[data-copy]", done)?.addEventListener("click", async (ev) => {
      const b = ev.currentTarget as HTMLButtonElement;
      try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { $<HTMLTextAreaElement>("textarea", done)?.select(); b.textContent = "Select and copy the text"; }
    });
  };
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v: InquiryValues = { name: val("full-name"), email: val("business-email"), company: val("company-name"), service: val("project-type"), budget: val("estimated-budget"), timeline: val("expected-timeline"), message: val("project-description"), consent: !!$<HTMLInputElement>("#privacy-consent")?.checked };
    const problems = inquiryProblems(v);
    ids.forEach((id) => setErr(id, ""));
    problems.forEach((p) => setErr(p.id, p.message));
    if (problems.length) { document.getElementById(problems[0].id)?.focus(); return; }
    const text = composeInquiry(v);
    const plan = planDelivery(f.dataset.endpoint || "", $<HTMLInputElement>("#gotcha")?.value || "", performance.now() - started);
    if (plan.mode === "blocked") { done.hidden = false; done.innerHTML = `<p class="err" role="alert">${esc(plan.reason)}</p>`; return; }
    if (plan.mode === "unconfigured") { fallback("No message has been sent", text, "Online message delivery isn’t configured yet. You can copy your inquiry below."); return; }
    btn.disabled = true; btn.textContent = "Sending…";
    const res = await submitToProvider(plan.endpoint, new FormData(f));
    btn.disabled = false; btn.textContent = "Send message";
    if (res.outcome === "confirmed-success") {
      done.hidden = false;
      done.innerHTML = `<div class="ok" role="status"><p class="fd">Thank you, your inquiry was sent</p><p class="tx2">We will reply to ${esc(v.email)}.</p></div>`;
      f.reset();
    } else fallback(res.detail ? `The message was not sent: ${res.detail}` : "The message was not sent", text);
    done.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" });
  });
}

function stageSpy() {
  const st = $$("[data-stage]");
  if (!st.length) return;
  const n = $("[data-stage-n]"), big = $("[data-stage-big]"), title = $("[data-stage-title]"), bar = $("[data-stage-bar]");
  const set = (i: number) => {
    st.forEach((s, k) => s.classList.toggle("on", k === i));
    if (n) n.textContent = String(i + 1);
    if (big) big.textContent = String(i + 1).padStart(2, "0");
    if (title) title.textContent = st[i].dataset.title || "";
    if (bar) bar.style.transform = `scaleX(${(i + 1) / st.length})`;
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) set(Number((e.target as HTMLElement).dataset.stage)); }), { rootMargin: "-45% 0px -45% 0px" });
  st.forEach((s) => io.observe(s));
}

function pointerFx() {
  if (!FINE || REDUCE) return;
  $$(".card").forEach((c) => c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`); }));
  $$("[data-tilt], .tile").forEach((c) => {
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(1200px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`; });
    c.addEventListener("pointerleave", () => { c.style.transform = ""; });
  });
  $$("[data-magnetic]").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
  $$(".ftr-word").forEach((zone) => { const fw = $(".fw", zone)!; zone.addEventListener("pointermove", (e) => { const r = fw.getBoundingClientRect(); fw.style.setProperty("--mx", `${e.clientX - r.left}px`); fw.style.setProperty("--my", `${e.clientY - r.top}px`); }); });
}

function animations() {
  if (REDUCE) return;
  gsap.registerPlugin(ScrollTrigger);
  const first = document.documentElement.classList.contains("first");
  const delay = first ? 1.05 : 0.1;
  gsap.from("main [data-split] .w", { opacity: 0, y: 24, filter: "blur(12px)", duration: 0.9, ease: "power3.out", stagger: 0.05, delay, clearProps: "filter" });
  gsap.from("main [data-intro]", { opacity: 0, y: 18, filter: "blur(6px)", duration: 0.8, ease: "power3.out", stagger: 0.06, delay: delay + 0.25, clearProps: "filter" });
  $$("[data-reveal]").forEach((el) => gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
  const hero = $(".hero:not(.inner)");
  if (hero) {
    gsap.to(".hero .hero-c", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero .tunnel", { scale: 1.5, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }
  const stmt = $("[data-scrub]");
  if (stmt) gsap.fromTo(".stmt .sw", { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: stmt, start: "top 80%", end: "bottom 40%", scrub: true } });
  const frame = $(".film-frame");
  if (frame) gsap.fromTo(frame, { clipPath: "inset(6% 9% round 40px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: frame, start: "top 85%", end: "top 15%", scrub: true } });
  const par = $("[data-parallax]");
  if (par) gsap.fromTo(par, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: par, start: "top bottom", end: "bottom top", scrub: true } });
  if ($("[data-tl]")) gsap.to(".tl-line i", { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-tl]", start: "top 70%", end: "bottom 60%", scrub: true } });
  if ($(".cta")) gsap.from(".cta .big-rings", { scale: 0.6, opacity: 0, ease: "none", scrollTrigger: { trigger: ".cta", start: "top bottom", end: "center center", scrub: true } });
  if ($(".ftr-word")) {
    gsap.from(".fw .base .lt", { yPercent: 110, opacity: 0, duration: 1.1, ease: "power4.out", stagger: 0.06, scrollTrigger: { trigger: ".ftr-word", start: "top 95%", once: true } });
    gsap.from(".fw .fill", { opacity: 0, duration: 1.2, delay: 0.6, scrollTrigger: { trigger: ".ftr-word", start: "top 95%", once: true } });
    gsap.from(".ftr-mark", { scale: 0.7, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".ftr-word", start: "top 95%", once: true } });
    gsap.fromTo(".ftr-mark .vd-stroke", { strokeDasharray: "0 100" }, { strokeDasharray: "100 0", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".ftr-word", start: "top 95%", once: true } });
  }
  gsap.matchMedia().add("(min-width: 1024px)", () => {
    const wrap = $(".hwrap"), track = $(".htrack");
    if (!wrap || !track) return;
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: wrap, start: "top 12%", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, onUpdate: (s) => { const b = $(".hprog i"); if (b) b.style.transform = `scaleX(${s.progress})`; } } });
  });
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

chrome(); heroMotion(); film(); faq(); filters(); lightbox(); jumps(); contactForm(); stageSpy(); pointerFx(); animations();
