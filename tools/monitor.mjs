// Called only by the opt-in scheduled job. Store numeric results separately from site code.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { probes } from "../api/status.js";
const path = "metrics.json";
const data = existsSync(path)
  ? JSON.parse(readFileSync(path))
  : { samples: [] };
const at = new Date().toISOString();
const results = await probes();
data.samples.push({
  at,
  codes: Object.fromEntries(results.map((s) => [s.name, s.code])),
});
data.samples = data.samples
  .filter((s) => Date.parse(s.at) > Date.now() - 30 * 86400000)
  .slice(-720);
if (Number(process.env.IMAGE_BYTES) > 0) {
  data.image = {
    at,
    bytes: Number(process.env.IMAGE_BYTES),
    version: process.env.GITHUB_SHA.slice(0, 7),
  };
}
writeFileSync(path, JSON.stringify(data) + "\n");
