import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

test("a CONTENT_SOURCE=cms build with no active release fails instead of publishing local content", () => {
  // Build into temporary folders so dist/ and cms/releases/ are never touched.
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "vd-cms-build-"));
  const releaseRoot = fs.mkdtempSync(path.join(os.tmpdir(), "vd-empty-releases-"));
  try {
    const result = spawnSync(process.execPath, [path.join(root, "node_modules/astro/bin/astro.mjs"), "build", "--outDir", outDir], {
      cwd: root,
      env: { ...process.env, CONTENT_SOURCE: "cms", CMS_RELEASE_ROOT: releaseRoot, ASTRO_TELEMETRY_DISABLED: "1" },
      encoding: "utf8",
      timeout: 240_000,
    });
    const log = `${result.stdout}\n${result.stderr}`;
    assert.notEqual(result.status, 0, "the build should exit with an error");
    assert.match(log, /CONTENT_SOURCE=cms refused: no active immutable release/);
    assert.equal(fs.existsSync(path.join(outDir, "index.html")), false, "no page should be written");
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.rmSync(releaseRoot, { recursive: true, force: true });
  }
});
