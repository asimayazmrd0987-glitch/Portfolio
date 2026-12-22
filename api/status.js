// Read-only, fixed targets. Query strings and client headers cannot select a URL.
const repo =
  "https://api.github.com/repos/asimayazmrd0987-glitch/DevOps-Projects";
export const targets = {
  "Web Linux": "https://web-linux-delta.vercel.app/",
  MathVerse: "https://mathverse-linux3.vercel.app/",
  "API Sisyphus": "https://api-sisyphus.vercel.app/",
};
async function read(url) {
  if (!url) return null;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8200),
      redirect: "error",
      headers: { "User-Agent": "Asim-Portfolio/7" },
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
export async function probes() {
  return Promise.all(
    Object.entries(targets).map(async ([name, url]) => {
      const start = performance.now();
      try {
        const response = await fetch(url, {
          method: "HEAD",
          redirect: "manual",
          signal: AbortSignal.timeout(8200),
        });
        return {
          name,
          code: response.status,
          ms: Math.round(performance.now() - start),
        };
      } catch {
        return { name, code: null, ms: null };
      }
    }),
  );
}
export async function snapshot() {
  const source =
    process.env.MONITOR_REPO ||
    [process.env.VERCEL_GIT_REPO_OWNER, process.env.VERCEL_GIT_REPO_SLUG].join(
      "/",
    );
  const historyURL = /^[\w.-]+\/[\w.-]+$/.test(source)
    ? "https://raw.githubusercontent.com/" +
      source +
      "/portfolio-metrics/metrics.json"
    : null;
  const [services, runs, changes, history] = await Promise.all([
    probes(),
    read(repo + "/actions/runs?per_page=1"),
    read(repo + "/commits?per_page=3"),
    read(historyURL),
  ]);
  const run = runs?.workflow_runs?.[0];
  // GitHub's updated_at can change long after the original run finished.
  const elapsed =
    (Date.parse(run?.updated_at) - Date.parse(run?.run_started_at)) / 1000;
  const commits = Array.isArray(changes)
    ? changes
        .slice(0, 3)
        .filter((c) => c?.commit?.message && c.sha)
        .map((c) => ({
          sha: c.sha,
          title: c.commit.message.split("\n")[0].slice(0, 100),
          date: c.commit.committer?.date,
        }))
    : [];
  const samples = Array.isArray(history?.samples)
    ? history.samples
        .filter((s) => s?.at && Date.parse(s.at) > Date.now() - 30 * 86400000)
        .slice(-720)
    : [];
  const stats = services.map((s) => {
    const checks = samples
      .map((row) => row.codes?.[s.name])
      .filter((c) => c !== undefined);
    return {
      ...s,
      count: checks.length,
      passed: checks.filter((c) => c >= 200 && c < 300).length,
    };
  });
  return {
    checked: new Date().toISOString(),
    services: stats,
    commits,
    run: run
      ? {
          id: run.id,
          name: run.name,
          state: run.conclusion || run.status,
          seconds:
            run.status === "completed" && elapsed >= 0 && elapsed < 86400
              ? Math.round(elapsed)
              : null,
        }
      : null,
    image: history?.image || null,
    lastSample: samples.at(-1)?.at,
  };
}
let cached;
export default async function status(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  if (!cached || Date.now() - cached.start > 60000) {
    cached = { start: Date.now(), value: snapshot() };
  }
  res.setHeader(
    "Cache-Control",
    "public, max-age=30, s-maxage=300, stale-while-revalidate=600",
  );
  res.status(200).json(await cached.value);
}
