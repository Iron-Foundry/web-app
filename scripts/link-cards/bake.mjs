// Draws the loops of the link cards into src/embed/loops. Run: bun run bake-link-cards [<loop> ...]
// It needs ffmpeg and a graphics card. Without names it draws only the loops that are not there yet.
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { chromium } from "playwright-core";

const run = promisify(execFile);
const PACKERS = 6;

const HERE = import.meta.dirname;
const APP = join(HERE, "../..");
const LOOPS = join(APP, "src/embed/loops");
const MODELS = join(tmpdir(), "link-card-models");
const API = process.env.LINK_CARD_API ?? "https://api.ironfoundry.cc";
const SITE = "http://localhost:4598";
const FRAMES_A_SECOND = 20;
/* The colours left out are free for the text that the server puts on a loop. */
const LOOP_COLOURS = 208;
const PAGE = `<!doctype html><html class="dark"><style>@font-face{font-family:"RuneScape Bold";src:url(/font.otf);font-weight:bold}body{margin:0;background:#0a0b0e}</style><body></body><script type="module" src="/art.js"></script></html>`;

const work = mkdtempSync(join(tmpdir(), "link-cards-"));
mkdirSync(LOOPS, { recursive: true });
mkdirSync(MODELS, { recursive: true });

async function fetchJson(path) {
  const answer = await fetch(`${API}${path}`);
  if (!answer.ok) throw new Error(`${answer.status} ${path}`);
  return answer.json();
}

/** Each model is fetched once and kept, so a second bake asks OSRSClans for nothing. */
async function model(url) {
  const file = join(MODELS, `${createHash("sha256").update(url).digest("hex").slice(0, 16)}.glb`);
  if (!existsSync(file)) {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`${answer.status} ${url}`);
    writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  }
  return file;
}

async function answer(route) {
  const url = new URL(route.request().url());
  if (url.hostname === "osrsclans.cc") return route.fulfill({ path: await model(url.href), contentType: "model/gltf-binary", headers: { "Access-Control-Allow-Origin": "*" } });
  if (url.pathname === "/") return route.fulfill({ body: PAGE, contentType: "text/html" });
  if (url.pathname === "/art.js") return route.fulfill({ path: join(work, "art.js"), contentType: "text/javascript" });
  if (url.pathname === "/font.otf") return route.fulfill({ path: join(APP, "src/assets/fonts/RuneScape-Bold-12.otf") });
  return route.fulfill({ status: 404 });
}

/* The page runs on a clock the script moves, so a loop has even steps on any machine. */
function handClock() {
  let now = 1000;
  let queue = [];
  performance.now = () => now;
  window.requestAnimationFrame = (call) => queue.push(call);
  window.tickClock = (ms) => { now += ms; const due = queue; queue = []; due.forEach((call) => call(now)); };
  const open = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, options) { return open.call(this, kind, /webgl/.test(kind) ? { ...options, preserveDrawingBuffer: true } : options); };
}

async function openPage(context) {
  const page = await context.newPage();
  page.on("pageerror", (error) => console.error("page error:", error.message));
  await page.goto(SITE);
  await page.waitForFunction(() => window.linkCards, null, { polling: 100 });
  return page;
}

async function bake(context, name, facts) {
  const started = Date.now();
  const page = await openPage(context);
  const frames = await page.evaluate(([loop, from]) => window.linkCards.draw(loop, from), [name, facts]);
  await page.close();
  const folder = mkdtempSync(join(work, "frames-"));
  frames.forEach((frame, i) => writeFileSync(join(folder, `${String(i).padStart(3, "0")}.png`), Buffer.from(frame.split(",")[1], "base64")));
  const drawn = join(work, `${name}.gif`);
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FRAMES_A_SECOND), "-i", join(folder, "%03d.png"),
    "-filter_complex", `split[a][b];[a]palettegen=max_colors=${LOOP_COLOURS}:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, "-loop", "0", drawn,
  ]);
  rmSync(folder, { recursive: true });
  console.log(`${name}: drawn in ${Math.round((Date.now() - started) / 1000)} s`);
  return drawn;
}

/** Packs on one core while the next loop is drawn. */
async function pack(name, drawn) {
  const packed = join(work, `${name}.loop`);
  await run("bun", [join(HERE, "pack.ts"), drawn, packed], { cwd: APP });
  copyFileSync(packed, join(LOOPS, `${name}.loop`));
  console.log(`${name}: ${Math.round(statSync(packed).size / 1024)} KB`);
}

const failed = [];
try {
  execFileSync("bun", [join(HERE, "build.ts"), join(work, "art.js")], { cwd: APP, stdio: ["ignore", "ignore", "inherit"] });
  const [models, { players }] = await Promise.all([fetchJson("/reference/leaderboard-models"), fetchJson("/ranking/results?limit=5000")]);
  const facts = { models, players };
  const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1200, height: 740 } });
  await context.addInitScript(handClock);
  await context.route("**/*", answer);
  const first = await openPage(context);
  const all = await first.evaluate((from) => window.linkCards.names(from), facts);
  await first.close();
  const asked = process.argv.slice(2);
  const unknown = asked.filter((name) => !all.includes(name));
  if (unknown.length) throw new Error(`Unknown loops: ${unknown.join(", ")}. The loops are: ${all.join(", ")}`);
  const waiting = asked.length ? asked : all.filter((name) => !existsSync(join(LOOPS, `${name}.loop`)));
  const fail = (name) => (error) => {
    failed.push(name);
    console.error(`${name} failed:`, error.message.slice(0, 300));
  };
  /* One loop is drawn at a time: three at once used up 14 GB of memory. */
  const packing = new Set();
  for (const name of waiting) {
    const drawn = await bake(context, name, facts).catch(fail(name));
    if (!drawn) continue;
    const job = pack(name, drawn).catch(fail(name)).finally(() => packing.delete(job));
    packing.add(job);
    if (packing.size === PACKERS) await Promise.race(packing);
  }
  await browser.close();
  await Promise.all(packing);
} finally {
  rmSync(work, { recursive: true });
}
if (failed.length) {
  console.error(`Not drawn: ${failed.join(", ")}`);
  process.exitCode = 1;
}
