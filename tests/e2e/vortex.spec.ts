import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const routes = ["/", "/about/", "/portfolio/", "/portfolio/gowabi/", "/portfolio/medastare/", "/process/", "/team/", "/team/founder-ceo/", "/contact/", "/privacy/", "/terms/"];

for (const route of routes) {
  test(`${route} renders one heading and fits a phone screen`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("menu opens and closes on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("#mnu")).toHaveClass(/open/);
  await page.getByRole("button", { name: "Close menu" }).click();
  await expect(page.locator("#mnu")).not.toHaveClass(/open/);
});

test("work filter shows the two mobile apps", async ({ page }) => {
  await page.goto("/portfolio/");
  await page.getByRole("button", { name: /Mobile apps/ }).click();
  await expect(page.locator(".proj-wrap:not([hidden])")).toHaveCount(2);
  await expect(page.locator("[data-count]")).toHaveText("2 projects");
});

test("contact form reports every missing required field", async ({ page }) => {
  await page.goto("/contact/");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".err:not([hidden])")).toHaveCount(6);
  await expect(page.locator("#full-name")).toBeFocused();
});

test("case study gallery opens the image viewer", async ({ page }) => {
  await page.goto("/portfolio/gowabi/");
  await page.locator("[data-lb]").first().click();
  await expect(page.locator("#lb")).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(page.locator("#lb")).not.toHaveAttribute("open", "");
});

test("pages load under the Content-Security-Policy in public/_headers", async ({ page }) => {
  const csp = readFileSync(new URL("../../public/_headers", import.meta.url), "utf8").match(/Content-Security-Policy:\s*(.+)/)?.[1].trim();
  expect(csp).toBeTruthy();
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), "content-security-policy": csp! } });
  });
  await page.addInitScript(() => {
    const w = window as unknown as { cspViolations: string[] };
    w.cspViolations = [];
    document.addEventListener("securitypolicyviolation", (e) => w.cspViolations.push(`${e.violatedDirective} ${e.blockedURI.slice(0, 40)}`));
  });
  for (const route of ["/", "/portfolio/gowabi/", "/contact/"]) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations), route).toEqual([]);
  }
});

test("without a form endpoint, the contact form says nothing is sent", async ({ page }) => {
  await page.goto("/contact/");
  test.skip((await page.locator("form.form").getAttribute("data-endpoint")) !== "", "a form endpoint is configured in this build");
  await expect(page.locator("[data-delivery=unconfigured]")).toContainText("this site won’t send it");
  await page.fill("#full-name", "Test Person");
  await page.fill("#business-email", "test@example.com");
  await page.fill("#company-name", "Example Co");
  await page.selectOption("#project-type", { index: 1 });
  await page.fill("#project-description", "A test inquiry long enough to pass validation.");
  await page.check("#privacy-consent");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("[data-done]")).toContainText("No message has been sent");
  await expect(page.locator("[data-done] textarea")).toHaveValue(/Test Person/);
});

test("the open phone menu keeps keyboard focus, and Escape closes it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !document.activeElement?.closest("header, main, .skip"))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("#mnu")).not.toHaveClass(/open/);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("a FAQ question opens its answer", async ({ page }) => {
  await page.goto("/");
  const question = page.locator(".faq-q").first();
  const answer = page.locator(".faq-a").first();
  await question.scrollIntoViewIfNeeded();
  await expect.poll(() => answer.evaluate((a) => a.getBoundingClientRect().height)).toBe(0);
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => answer.evaluate((a) => a.getBoundingClientRect().height)).toBeGreaterThan(20);
});

for (const width of [320, 360]) {
  test(`every /process/ hero button is fully visible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/process/");
    const buttons = page.locator(".hero [data-jump]");
    await expect(buttons).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      const button = buttons.nth(i);
      // Scroll the page only: scrollIntoView() would also scroll the hero itself (overflow: hidden is
      // still scrollable by script) and reveal a button a visitor could never see.
      await button.evaluate((b) => {
        const r = b.getBoundingClientRect();
        window.scrollBy(0, r.top + r.height / 2 - innerHeight / 2);
      });
      // Inside the hero (which clips its overflow) and the viewport, and nothing else on top of it.
      await expect
        .poll(() =>
          button.evaluate((b) => {
            const hero = b.closest(".hero")!, r = b.getBoundingClientRect(), h = hero.getBoundingClientRect();
            const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            const inside = r.top >= h.top - 1 && r.bottom <= h.bottom + 1 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1;
            return hero.scrollTop === 0 && inside && !!top && b.contains(top);
          }),
        )
        .toBe(true);
    }
  });
}

test("on phones the hero tunnel is faint behind the text and the scroll cue is hidden; desktop is unchanged", async ({ page }) => {
  const hero = async () =>
    page.evaluate(() => {
      const q = (s: string) => document.querySelector(s) as HTMLElement;
      return { tunnel: getComputedStyle(q(".hero .tunnel")).opacity, textAbove: getComputedStyle(q(".hero .hero-c")).zIndex, cue: q(".scroll-cue").checkVisibility() };
    });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(await hero()).toEqual({ tunnel: "0.55", textAbove: "2", cue: false });
  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await hero()).toEqual({ tunnel: "1", textAbove: "2", cue: true });
  const [cue, recent] = await Promise.all([page.locator(".scroll-cue").boundingBox(), page.locator(".hero .recent").boundingBox()]);
  expect(cue!.y).toBeGreaterThanOrEqual(recent!.y + recent!.height);
});
