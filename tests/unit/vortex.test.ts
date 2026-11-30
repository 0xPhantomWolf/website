import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const content = JSON.parse(fs.readFileSync(path.join(root, "src/vortex/content.json"), "utf8"));
const render = fs.readFileSync(path.join(root, "src/vortex/render.ts"), "utf8");
const exists = (src: string) => fs.existsSync(path.join(root, "public", src.replace(/^\//, "")));

test("every public case study is in the Vortex content, with the same title", () => {
  const dir = path.join(root, "src/content/case-studies");
  const published = fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("sample-")).map((f) => f.replace(/\.md$/, ""));
  assert.deepEqual([...content.cases.map((c: { slug: string }) => c.slug)].sort(), published.sort());
  for (const c of content.cases) {
    const md = fs.readFileSync(path.join(dir, `${c.slug}.md`), "utf8");
    const title = /^title:\s*["']?(.+?)["']?\s*$/m.exec(md)?.[1] ?? "";
    assert.equal(c.title.replace(/’/g, "'"), title.replace(/’/g, "'"), c.slug);
  }
});

test("every image the design uses exists in public/", () => {
  const missing: string[] = [];
  for (const c of content.cases) for (const s of c.shots) for (const src of [s.src, s.srcSmall].filter(Boolean)) if (!exists(src)) missing.push(src);
  for (const p of content.people) for (const src of [p.portrait, p.thumb]) if (!exists(src)) missing.push(src);
  for (const src of ["/videos/vortex-team-showcase.mp4", "/videos/vortex-team-poster.webp", "/images/vortex-digital-hall.png", "/favicon.svg", "/apple-touch-icon.png", "/og-vortex.png"]) if (!exists(src)) missing.push(src);
  assert.deepEqual(missing, []);
});

test("nine team profiles, each with a role and a portrait", () => {
  assert.equal(content.people.length, 9);
  for (const p of content.people) assert.ok(p.name && p.role && p.portrait, p.slug);
});

test("the contact form uses the field ids the inquiry validator reports", () => {
  const inquiry = fs.readFileSync(path.join(root, "src/utils/inquiry.ts"), "utf8");
  const ids = [...inquiry.matchAll(/problems\.push\(\{ id: "([a-z-]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 8);
  for (const id of ids) assert.ok(render.includes(`id="${id}"`) || render.includes(`"${id}"`), id);
  assert.ok(render.includes('name="_gotcha"'), "Formspree honeypot field");
});

test("project screenshots are real images, never drawn browser frames or image sheets", () => {
  assert.ok(!/browser-bar|background-position/.test(render));
  assert.ok(/srcset=/.test(render));
});
