// Network checks are separate from the deterministic offline suite.
import { readdirSync, readFileSync } from "node:fs";
const links = new Set();
for (const f of readdirSync("dist", { recursive: true }).filter((x) =>
  x.endsWith(".html"),
)) {
  const page = readFileSync("dist/" + f, "utf8");
  for (const [, url] of page.matchAll(/<a\b[^>]*href="(https:\/\/[^"]+)"/g))
    links.add(url.replaceAll("&amp;", "&"));
}
const queue = [...links];
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    let status;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          headers: { "user-agent": "AsimPortfolio-LinkCheck/7" },
          signal: AbortSignal.timeout(16000),
        });
        status = res.status;
        await res.body?.cancel();
        if (res.ok) break;
      } catch {
        status = "timeout or network error";
      }
      if (!attempt) await new Promise((r) => setTimeout(r, 1200));
    }
    console.log(status, url);
    if ([404, 410].includes(status)) process.exitCode = 1;
    else if (!(status >= 200 && status < 400))
      console.warn("::warning::Check manually " + url + " (" + status + ")");
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
