// Screenshot capture: a throwaway static server for game/, headless Chrome driven over the
// DevTools protocol, one JPEG per ?shot= scene once the page sets its title to shot-ready.
//   node tools/capture.mjs <chrome.exe> <outdir> file.jpg:scene ...

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [browser, outDir, ...jobs] = process.argv.slice(2);
const gameDir = fileURLToPath(new URL('../game/', import.meta.url));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, 'http://local').pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(gameDir, rel);
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});
await new Promise((ok) => server.listen(0, ok));
const port = server.address().port;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'thistle-cap-'));
const chrome = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const browserWs = await new Promise((ok) => {
  let log = '';
  chrome.stderr.on('data', (chunk) => { log += chunk; const m = /ws:\/\/\S+/.exec(log); if (m) ok(m[0]); });
});
const pages = await (await fetch(browserWs.replace(/^ws/, 'http').replace(/\/devtools\/.*/, '/json/list'))).json();
const sock = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
await new Promise((ok) => sock.addEventListener('open', ok));

let seq = 0;
const pending = new Map();
sock.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (pending.has(m.id)) { pending.get(m.id)(m.result || {}); pending.delete(m.id); }
});
function cdp(method, params = {}) {
  return new Promise((ok) => { const id = ++seq; pending.set(id, ok); sock.send(JSON.stringify({ id, method, params })); });
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
fs.mkdirSync(outDir, { recursive: true });
for (const job of jobs) {
  const colon = job.indexOf(':');
  const file = job.slice(0, colon), scene = job.slice(colon + 1);
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?shot=${scene}&t=${seq}` });
  let ready = false;
  for (let i = 0; i < 120 && !ready; i++) {
    const r = await cdp('Runtime.evaluate', { expression: 'document.title', returnByValue: true });
    ready = r.result?.value === 'shot-ready';
    if (!ready) await sleep(150);
  }
  const img = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 } });
  const buf = Buffer.from(img.data, 'base64');
  fs.writeFileSync(path.join(outDir, file), buf);
  console.log(`${file} <- ${scene}: ${buf.length} bytes${ready ? '' : ' (NOT READY)'}`);
}
sock.close();
chrome.kill();
server.close();
