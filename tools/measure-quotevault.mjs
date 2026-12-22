// Optional. Run against your already-running local QuoteVault development container.
// Reads Docker metadata and process metrics. It never starts or changes the container.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const docker = (...args) =>
  execFileSync("docker", args, { encoding: "utf8", timeout: 20000 }).trim();
const name = "quotevault-app";
const id = docker("inspect", "--format", "{{.Image}}", name);
const bytes = Number(docker("image", "inspect", "--format", "{{.Size}}", id));
const memory = docker("stats", "--no-stream", "--format", "{{.MemUsage}}", name)
  .split("/")[0]
  .trim();
const [tests, seconds, startup] = process.argv.slice(2).map(Number);
if (!bytes || !memory) throw Error("Measure a running QuoteVault container.");
const metrics = {
  date: new Date().toISOString().slice(0, 10),
  imageMiB: Number((bytes / 1048576).toFixed(1)),
  memory,
};
if (Number.isInteger(tests) && tests >= 0) metrics.tests = tests;
if (seconds > 0) metrics.pipelineSeconds = seconds;
if (startup > 0) metrics.readySeconds = startup;
writeFileSync(
  "src/quotevault-results.json",
  JSON.stringify(metrics, null, 2) + "\n",
);
console.log("Review these measurements before committing:", metrics);
