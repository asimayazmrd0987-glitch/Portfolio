import http from "node:http";
import { readFileSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import status from "../api/status.js";
const root = resolve("dist");
const headers = JSON.parse(readFileSync("vercel.json")).headers[0].headers;
const types = {
  ".html": "text/html; charset=utf-8",
  ".pdf": "application/pdf",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".css": "text/css",
  ".js": "text/javascript",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
const port = Number(process.env.PORT || 4173);
http
  .createServer(async (req, res) => {
    headers.forEach((h) => res.setHeader(h.key, h.value));
    try {
      const url = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      if (url === "/api/status") {
        res.status = (n) => {
          res.statusCode = n;
          return res;
        };
        res.json = (data) => {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        };
        await status(req, res);
        return;
      }
      let path = resolve(root, "." + url);
      if (path !== root && !path.startsWith(root + sep)) throw Error();
      if (statSync(path).isDirectory()) path += "/index.html";
      const body = readFileSync(path);
      res.setHeader(
        "Content-Type",
        types[extname(path)] || "application/octet-stream",
      );
      res.end(body);
    } catch {
      res.writeHead(404, { "Content-Type": types[".html"] });
      res.end(readFileSync(root + "/404.html"));
    }
  })
  .listen(port, process.env.HOST || "127.0.0.1", () =>
    console.log("Listening on port " + port),
  );
