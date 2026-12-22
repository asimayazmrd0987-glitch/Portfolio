import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { projects } from "../src/projects.mjs";
import { notes } from "../src/notes.mjs";
import { snapshot } from "../api/status.js";
const read = (f) => readFileSync("dist/" + f, "utf8");
const files = readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
);
const home = read("index.html");
test("ten case studies and seven articles have unique addresses", () => {
  assert.equal(projects.length, 10);
  assert.equal(notes.length, 7);
  assert.equal(files.length, 19);
  for (const p of projects)
    assert.ok(
      read("projects/" + p.id + "/index.html").includes('id="architecture"'),
    );
  for (const n of notes) assert.ok(home.includes("/notes/" + n.id + "/"));
  assert.equal((read("sitemap.xml").match(/<loc>/g) || []).length, 18);
  assert.doesNotMatch(read("sitemap.xml"), /404.html/);
});
test("all local links, assets and in-page fragments resolve", () => {
  for (const f of files) {
    const html = read(f);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, "duplicate id " + f);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1);
    for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|mailto:)/.test(target)) continue;
      const url = new URL(target, "https://example.org/" + f);
      const file =
        url.pathname.slice(1) +
        (url.pathname.endsWith("/") ? "index.html" : "");
      assert.ok(existsSync("dist/" + file), f + " → " + target);
      if (url.hash)
        assert.ok(
          read(file).includes('id="' + url.hash.slice(1) + '"'),
          target,
        );
    }
  }
  for (const [, path] of read("styles.css").matchAll(/url\("([^"]+)"\)/g))
    assert.ok(existsSync("dist/" + path));
});
test("structured data, résumé and share preview", () => {
  for (const f of files) {
    const ld = JSON.parse(read(f).match(/application\/ld\+json">([^<]+)/)[1]);
    assert.ok(ld["@type"]);
  }
  assert.ok(read("assets/Asim-Ayaz-Resume.pdf").startsWith("%PDF"));
  assert.ok(existsSync("dist/assets/social.jpg"));
  assert.doesNotMatch(
    home,
    /dev-ops-dojo|Kuwait-Diagnostic-Laboratory-Website/,
  );
});
test("homepage omits tutorials and keeps the project catalog", () => {
  assert.doesNotMatch(
    home,
    /id="tutorials"|data-video=|Video tutorials|youtube-nocookie/,
  );
  assert.match(read("notes/ollama/index.html"), /data-video=/);
  assert.match(home, /youtube.com\/channel/);
  assert.equal((home.match(/class="project"/g) || []).length, 10);
  assert.ok(home.includes("mailto:"));
});
test("dashboard copes with an offline API", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw Error("offline");
  });
  const result = await snapshot();
  assert.equal(result.run, null);
  assert.equal(result.commits.length, 0);
  assert.equal(result.services.length, 3);
  assert.ok(result.services.every((s) => s.code === null && !s.count));
});
test("history, HTTP checks and real run states are distinguished", async (t) => {
  const key = process.env.MONITOR_REPO;
  process.env.MONITOR_REPO = "test/portfolio";
  t.after(() => {
    if (key === undefined) delete process.env.MONITOR_REPO;
    else process.env.MONITOR_REPO = key;
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (options.method === "HEAD") return new Response(null, { status: 200 });
    if (url.includes("metrics.json"))
      return Response.json({
        samples: [
          { at: new Date().toISOString(), codes: { MathVerse: 503 } },
          { at: new Date(0).toISOString(), codes: { MathVerse: 200 } },
        ],
      });
    if (url.includes("actions/runs"))
      return Response.json({
        workflow_runs: [{ id: 32, status: "completed", conclusion: "failure" }],
      });
    return Response.json([
      { sha: "abc", commit: { message: "First line\nextra" } },
    ]);
  });
  const result = await snapshot();
  assert.equal(result.run.state, "failure");
  assert.equal(result.commits[0].title, "First line");
  const math = result.services.find((s) => s.name === "MathVerse");
  assert.equal(math.code, 200);
  assert.equal(math.count, 1);
  assert.equal(math.passed, 0);
});

test("featured projects and final three follow the requested order", () => {
  const names = [
    ...home.matchAll(/<article class="project" id="project-([^"]+)"/g),
  ].map((m) => m[1]);
  assert.deepEqual(names.slice(0, 3), ["linux", "math", "phishguard"]);
  assert.deepEqual(names.slice(-3), ["quotevault", "cafe", "shell"]);
  assert.deepEqual(
    names,
    projects.map((p) => p.id),
  );
  for (const p of projects.slice(0, 3)) {
    assert.ok(p.links.some(([, url]) => url.includes(".vercel.app/")));
    assert.ok(p.links.some(([, url]) => url.startsWith("https://github.com/")));
  }
});
