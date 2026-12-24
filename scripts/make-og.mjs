#!/usr/bin/env node
// Render the Open Graph image (public/og.png, 1200x630) from the site's own pieces:
// monochrome Amont Labs wordmark, Ravine headline, and the static monochrome mountain on #090909.
// Uses headless Chrome over CDP (no Playwright needed), rendered at 2x then downsampled via sips.
//   node scripts/make-og.mjs [--out public/og.png]
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outArgIdx = process.argv.indexOf("--out");
const out = path.resolve(root, outArgIdx !== -1 ? process.argv[outArgIdx + 1] : "public/og.png");
const f = (p) => `file://${path.join(root, p)}`;

const logo = readFileSync(path.join(root, "src/assets/logo/amont-superscript.svg"), "utf8")
  .replace(/<title>.*?<\/title>/, "")
  .replace(/width="\d+" height="\d+"/, 'height="38"')
  .replaceAll("#101418", "#f3f3f2")
  .replaceAll("#0F9AC3", "#f3f3f2");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; font-weight: 400; src: url(${f("src/assets/fonts/geist-400.woff2")}); }
@font-face { font-family: Geist; font-weight: 500; src: url(${f("src/assets/fonts/geist-500.woff2")}); }
@font-face { font-family: "Geist Mono"; font-weight: 400; src: url(${f("src/assets/fonts/geist-mono-400.woff2")}); }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; background: #090909; color: #f3f3f2; font-family: Geist, sans-serif; -webkit-font-smoothing: antialiased; }
.mtn { position: absolute; right: -80px; bottom: -100px; width: 980px; pointer-events: none; }
.mtn img { width: 100%; height: auto; display: block; filter: grayscale(1) brightness(1.03) contrast(1.12) invert(1); mix-blend-mode: screen; opacity: 0.5; -webkit-mask-image: radial-gradient(ellipse 76% 78% at 70% 62%, #000 18%, rgba(0,0,0,0.45) 56%, transparent 86%); }
.logo { position: absolute; left: 84px; top: 76px; }
.logo svg { display: block; }
h1 { position: absolute; left: 84px; top: 180px; width: 920px; font-weight: 400; font-size: 38px; line-height: 1.25; letter-spacing: -0.025em; color: #f3f3f2; text-wrap: balance; }
.sub { position: absolute; left: 84px; top: 374px; width: 680px; font-weight: 400; font-size: 21px; line-height: 1.5; color: #9a9a9a; }
.foot { position: absolute; left: 84px; right: 84px; bottom: 56px; display: flex; justify-content: space-between; align-items: baseline; padding-top: 22px; border-top: 1px solid #242424; font-family: "Geist Mono", monospace; font-size: 16px; color: #767676; }
</style></head><body>
<div class="mtn"><img src="${f("src/assets/signature/poster-light.png")}"></div>
<div class="logo">${logo}</div>
<h1>Building Ravine: isolated computers for agents. Outside the machine, it enforces deterministic controls and records every disk write and network call.</h1>
<p class="sub">Open-source software by Antton Lepretre (polarzero), based in Paris.</p>
<div class="foot"><span>Ravine · LCU</span><span>amontlabs.com</span></div>
</body></html>`;

mkdirSync(path.join(root, ".proof"), { recursive: true });
const tmp = path.join(root, ".proof/og.html");
writeFileSync(tmp, html);

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9412 + Math.floor(Math.random() * 400);
const userDir = `/tmp/cdp-og-${port}`;
const proc = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDir}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
try {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" });
      if (r.ok) {
        target = await r.json();
        break;
      }
    } catch {}
    await sleep(150);
  }
  if (!target) throw new Error("Chrome CDP did not start");

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = {};
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending[d.id]) {
      pending[d.id](d);
      delete pending[d.id];
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const i = ++id;
      pending[i] = resolve;
      ws.send(JSON.stringify({ id: i, method, params }));
    });

  await send("Emulation.setDeviceMetricsOverride", {
    width: 1200,
    height: 630,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await send("Page.enable");
  await send("Page.navigate", { url: `file://${tmp}` });
  await sleep(600);
  await send("Runtime.evaluate", { expression: "document.fonts.ready", awaitPromise: true });
  await sleep(150);

  const shot = await send("Page.captureScreenshot", { format: "png" });
  const big = out.replace(/\.png$/, "@2x.png");
  writeFileSync(big, Buffer.from(shot.result.data, "base64"));
  ws.close();

  execFileSync("sips", ["-z", "630", "1200", big, "--out", out], { stdio: "ignore" });
  rmSync(big, { force: true });
  console.log(out);
} finally {
  proc.kill("SIGTERM");
  await sleep(150);
  try {
    rmSync(userDir, { recursive: true, force: true, maxRetries: 3 });
  } catch {}
}
