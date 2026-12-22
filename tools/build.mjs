import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  cpSync,
  rmSync,
} from "node:fs";
import { dirname } from "node:path";
import { projects, git } from "../src/projects.mjs";
import { notes, videos } from "../src/notes.mjs";

const origin = new URL(
  process.env.SITE_URL || "https://portfolio-linux3.vercel.app",
).origin;
if (!origin.startsWith("https://")) throw Error("SITE_URL must be HTTPS");
const source = (name) => readFileSync("src/" + name + ".html", "utf8");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function write(path, value) {
  mkdirSync(dirname("dist/" + path), { recursive: true });
  writeFileSync("dist/" + path, value);
}
rmSync("dist", { force: true, recursive: true });
cpSync("src/assets", "dist/assets", { recursive: true });
for (const f of ["styles.css", "site.js"]) cpSync("src/" + f, "dist/" + f);
const urls = [];
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Asim Ayaz",
  url: origin + "/",
  image: origin + "/assets/asim.webp",
  sameAs: [
    git,
    "https://linkedin.com/in/asim-ayaz0",
    "https://www.youtube.com/channel/UCloUPhd8dOV21u6pgVDEcCQ",
  ],
  knowsAbout: ["Linux", "Docker", "Kubernetes", "DevOps"],
};
const metadata = {
  projects: projects.map((p) => [p.id, p.name]),
  build: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "7.1.0",
  date: new Date().toISOString(),
  environment: process.env.VERCEL_ENV || "local",
};
const analytics =
  process.env.WEB_ANALYTICS === "1" && process.env.VERCEL_ENV === "production";
function page(path, title, description, content, kind = "website") {
  const missing = path === "/404.html";
  if (!missing) urls.push(origin + path);
  const ld =
    kind === "article"
      ? {
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: title,
          description,
          url: origin + path,
          author: person,
          image: origin + "/assets/social.jpg",
        }
      : person;
  write(
    path.slice(1) + (missing ? "" : "index.html"),
    `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0a0b0d">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${missing ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="' + origin + path + '">'}
<meta property="og:type" content="${kind}"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin + path}">
<meta property="og:image" content="${origin}/assets/social.jpg"><meta property="og:image:alt" content="Asim Ayaz • DevOps and Cloud Engineering">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
<link rel="preload" as="font" href="/assets/fonts/bold.woff" type="font/woff" crossorigin>
${path === "/" ? '<link rel="preload" as="image" href="/assets/asim.webp">' : ""}
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/site.js" defer></script>
${analytics ? '<script defer src="/_vercel/insights/script.js"></script>' : ""}
</head><body id="home" data-site="${esc(JSON.stringify(metadata))}">
${source("header")}
<main id="main">${content}
${source("footer")}${source("terminal")}</body></html>`,
  );
}
const link = ([label, url], i) =>
  `<a class="button ${i === 0 ? "primary" : ""}" href="${esc(url)}" ${url.startsWith("https:") ? 'target="_blank" rel="noopener"' : ""}>${esc(label)} ${url.startsWith("https:") ? "↗" : "→"}</a>`;
const art = (p, lazy = true) =>
  `<div class="art"><img src="/assets/work/${p.id}.${p.id === "math" ? "webp" : "svg"}" width="720" height="440" alt="" ${lazy ? 'loading="lazy"' : ""}></div>`;
const cards = projects
  .map((p, index) => {
    const actions = index < 3 ? p.links : p.links.slice(0, 1);
    const quickLinks = actions
      .map(
        ([title, url]) =>
          `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(title)} for ${esc(p.name)}">${esc(title)} ↗</a>`,
      )
      .join("");
    return `<article class="project" id="project-${p.id}" data-categories="${p.cats.join(" ")}">
<a href="/projects/${p.id}/" aria-label="Read the ${esc(p.name)} case study">${art(p)}<div class="project-label"><div><p class="kind">${esc(p.kind)}</p><h3>${esc(p.name)}</h3></div><span class="detail" aria-hidden="true">→</span></div></a>
<p class="tools">${esc(p.tech)}</p><div class="quick">${quickLinks}<a href="/projects/${p.id}/" aria-label="${esc(p.name)} case study">Case study →</a></div></article>`;
  })
  .join("\n");
const work = `<section class="section work" id="projects" aria-labelledby="work-title"><div class="wrap">
<div class="section-heading"><h2 id="work-title"><b>Selected projects</b><span>.</span></h2>
<button class="text-button" id="all" aria-expanded="false" aria-controls="project-grid" hidden>View all (${projects.length})</button></div>
<div class="filters" hidden role="group" aria-label="Filter projects">${["All", "DevOps", "Cloud", "Security", "Systems", "Web"].map((cat) => `<button data-cat="${cat}" aria-pressed="false">${cat === "Web" ? "Web Development" : cat}</button>`).join("")}</div>
<div class="projects-grid" id="project-grid">${cards}</div></div></section>`;
const noteList = `<section class="section" id="notes"><div class="wrap"><h2>Engineering notes<span>.</span></h2>
<div class="reading">${notes.map((n) => `<a href="/notes/${n.id}/"><span class="micro">${n.tag}</span><strong>${esc(n.title)}</strong><span aria-hidden="true">↗</span></a>`).join("")}</div></div></section>`;
function video([id, title, description]) {
  return `<article class="video"><div class="player"><a class="play" href="https://www.youtube.com/watch?v=${id}" data-video="${id}" aria-label="Play ${esc(title)}"><img src="/assets/${id}.webp" width="920" height="518" loading="lazy" alt=""><span aria-hidden="true">▶</span></a></div>
 <h3>${esc(title)}</h3><p>${esc(description)}</p><a class="watch" href="https://www.youtube.com/watch?v=${id}">Watch on YouTube ↗</a></article>`;
}
page(
  "/",
  "Asim Ayaz — DevOps & Cloud Engineering",
  "CS student at UET Mardan building Linux tools and containerized applications. Explore Docker, Kubernetes, CI and security projects.",
  source("intro") + work + source("status") + source("about") + noteList,
);
const code = (value) => (value ? `<pre><code>${esc(value)}</code></pre>` : "");
function results() {
  if (!existsSync("src/quotevault-results.json")) return "";
  const data = JSON.parse(readFileSync("src/quotevault-results.json"));
  const labels = {
    imageMiB: "Image (MiB)",
    memory: "Container memory",
    tests: "Tests passed",
    pipelineSeconds: "CI duration (s)",
    readySeconds: "Start to ready (s)",
  };
  return `<h2>Lab measurements</h2><p>Local snapshot · ${esc(data.date)}</p><dl class="skills">${Object.entries(
    labels,
  )
    .filter(([k]) => data[k] != null)
    .map(
      ([k, v]) => "<div><dt>" + v + "</dt><dd>" + esc(data[k]) + "</dd></div>",
    )
    .join("")}</dl>`;
}
for (const [i, p] of projects.entries()) {
  const next = projects[(i + 1) % projects.length];
  page(
    "/projects/" + p.id + "/",
    p.name + " — Asim Ayaz",
    p.intro,
    `<article class="wrap story">
 <a class="back" href="/#projects">← Projects</a>
 <div class="story-top"><div><p class="micro">${esc(p.kind)}</p><h1>${esc(p.name)}<span>.</span></h1><p class="lead">${esc(p.intro)}</p>
 <p class="technologies">${esc(p.tech)}</p><div class="links">${p.links.map(link).join("")}<a class="button" href="#architecture">Architecture ↓</a></div>${p.id === "phishguard" ? '<p class="project-note">The deployment may ask you to sign in to Vercel. The public GitHub repository includes examples and instructions for running PhishGuard locally.</p>' : ""}</div>${art(p, false)}</div>
 <div class="flow" id="architecture"><h2>How it works<span>.</span></h2><ol>${p.flow.map((x) => "<li>" + esc(x) + "</li>").join("")}</ol></div>
 <div class="copy"><h2>The problem</h2><p>${esc(p.problem)}</p><h2>What I built</h2><p>${esc(p.decision)}</p>
 <h2>Result</h2><p>${esc(p.result)}</p>${p.id === "quotevault" ? results() : ""}<h2>Try it</h2><p>${esc(p.verify)}</p>${code(p.code)}
 <a class="next" href="/projects/${next.id}/">Next project · ${esc(next.name)} →</a></div></article>`,
    "article",
  );
}
for (const [i, n] of notes.entries()) {
  const p = projects.find((x) => x.id === n.project);
  const next = notes[(i + 1) % notes.length];
  page(
    "/notes/" + n.id + "/",
    n.title + " — Asim Ayaz",
    n.intro,
    `<article class="wrap story"><div class="copy">
 <a class="back" href="/#notes">← Engineering notes</a><p class="micro">${n.tag} · Asim Ayaz</p><h1>${esc(n.title)}<span>.</span></h1>
 <p class="lead">${esc(n.intro)}</p>
 ${n.sections.map(([heading, body, sample]) => `<h2>${esc(heading)}</h2><p>${esc(body)}</p>${code(sample)}`).join("")}
 ${p ? link(["Explore " + p.name, "/projects/" + p.id + "/"], 0) : video(videos[n.video])}
 <a class="next" href="/notes/${next.id}/">Read next · ${esc(next.title)} →</a></div></article>`,
    "article",
  );
}
page(
  "/404.html",
  "Page not found — Asim Ayaz",
  "Find a project or return home.",
  `<div class="wrap story"><p class="micro">404 / Page not found</p><h1>Lost the path<span>?</span></h1><div class="links">${[
    ["Home", "/"],
    ["All projects", "/#projects"],
  ]
    .map(link)
    .join("")}</div></div>`,
);
write(
  "robots.txt",
  "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " +
    origin +
    "/sitemap.xml\n",
);
write(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + u + "</loc></url>").join("\n") +
    "</urlset>",
);
console.log("Generated " + urls.length + " public routes and 404.html");
