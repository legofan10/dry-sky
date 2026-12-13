/**
 * Records the silent two-minute demo video of the built app, using a real browser.
 *
 *   npm run build && npx vite preview --port 4173 &
 *   NODE_USE_ENV_PROXY=1 node tests/e2e/demo-video.mjs
 *
 * Nothing in the video is staged: the app talks to the real services while it is
 * being recorded (requests are passed through Node's fetch, as in walkthrough.mjs),
 * and loading times are left in. The only thing added to the page is a mouse
 * pointer, because a browser without a screen does not draw one. The pointer is
 * moved along slightly curved paths with small overshoots so that it is easy to
 * follow. Needs ffmpeg and Playwright on the machine; neither is a dependency of
 * the app.
 */
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? '/opt/node-tools/node_modules/playwright');
const BASE = process.env.BASE_URL ?? 'http://localhost:4173/';
const OUT = process.env.OUT ?? '/tmp/drysky-demo';
const PLACE = process.env.PLACE ?? 'Petropolis';
const W = 1280;
const H = 720;
const FRAMES = `${OUT}/frames`;
rmSync(FRAMES, { recursive: true, force: true });
mkdirSync(FRAMES, { recursive: true });

/** The voice-over, sentence by sentence: [second it starts, second it ends, the words]. Also printed in docs/SUBMISSION.md. */
const WORDS = [
  [0.5, 2.6, 'This is Dry Sky.'],
  [2.6, 6.6, 'A flash flood can arrive where it is not raining.'],
  [6.6, 10.1, 'Weather apps show the rain falling on you.'],
  [10.1, 14.8, 'Dry Sky shows the rain on the land that drains to you.'],
  [15.5, 20.8, 'On the 29th of October 2024, floods killed 241 people in Spain.'],
  [20.8, 24.0, 'Forty-five of them were in one town, Paiporta.'],
  [24.0, 31.7, 'That evening, observers wrote: it is not raining in Paiporta, but the water is reaching them from further up.'],
  [32.2, 38.2, "This outline is Paiporta's watershed: all the land whose rain runs down to the town."],
  [38.2, 42.2, 'The dashed line is the route that water takes.'],
  [42.2, 49.5, 'By 5 pm the weather model showed 20 millimetres on the town, but 256 at the wettest spot upstream.'],
  [49.5, 52.8, 'The label says: take this seriously.'],
  [53.2, 58.5, 'Go back in time: at noon, the label was already at its top step.'],
  [58.5, 62.3, 'Water reached the streets at 6:55 pm.'],
  [62.3, 65.8, 'The phone alert came at 8:11.'],
  [66.2, 73.6, 'We show the limits too: a real gauge measured 771 millimetres, far more than the model.'],
  [74.2, 76.5, 'It works live, anywhere.'],
  [76.5, 82.0, 'This is Petrópolis in Brazil, right now.'],
  [82.0, 87.5, 'Its watershed, the last six hours of rain, and the forecast.'],
  [87.5, 95.8, 'I can keep a list of places, like a weather app, and it rechecks them every half hour while it is open.'],
  [96.2, 104.0, 'Dry Sky shows rain, not floods, and never says you are safe.'],
  [104.5, 107.0, 'Who else works on this?'],
  [107.0, 112.5, "The WMO's flash flood guidance is for forecasters. Google Flood Hub forecasts rivers."],
  [112.5, 117.9, 'We found no public tool that shows the rain upstream of you.'],
];

// A fixed seed, so two recordings move the pointer the same way.
let seed = 20261212;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const between = (a, b) => a + (b - a) * rand();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The page is laid out at 1280 x 720 and drawn one and a half times as fine, which gives a sharp 1920 x 1080 picture.
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-device-scale-factor=1.5'],
});
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, locale: 'en-GB' });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
  const answer = (options) => route.fulfill(options).catch(() => undefined);
  try {
    const r = await fetch(url).catch(() => sleep(1500).then(() => fetch(url)));
    return answer({
      status: r.status,
      headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream', 'access-control-allow-origin': '*' },
      body: Buffer.from(await r.arrayBuffer()),
    });
  } catch {
    console.log(`     (could not fetch ${url.slice(0, 120)})`);
    return route.abort().catch(() => undefined);
  }
});

// The pointer, and a soft ring where it clicks.
await page.addInitScript(() => {
  const start = () => {
    if (document.getElementById('demo-pointer')) return;
    const p = document.createElement('div');
    p.id = 'demo-pointer';
    p.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(900px,330px);will-change:transform;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))';
    p.innerHTML =
      '<svg width="24" height="32" viewBox="0 0 22 30"><path d="M2 2 L2 23 L7.5 18 L11.5 27 L15 25.5 L11 16.5 L18.5 16.5 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(p);
    addEventListener('mousemove', (e) => { p.style.transform = `translate(${e.clientX - 2}px,${e.clientY - 2}px)`; }, true);
    addEventListener('mousedown', (e) => {
      const ring = document.createElement('div');
      ring.style.cssText = `position:fixed;left:${e.clientX - 16}px;top:${e.clientY - 16}px;width:32px;height:32px;border-radius:50%;border:3px solid rgba(168,90,0,.85);z-index:2147483646;pointer-events:none;transition:transform .45s ease-out,opacity .45s ease-out;opacity:1;transform:scale(.3)`;
      document.documentElement.appendChild(ring);
      requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.transform = 'scale(1.5)'; ring.style.opacity = '0'; }));
      setTimeout(() => ring.remove(), 600);
    }, true);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
  else start();
});

// ---- the pointer ----
let at = { x: 900, y: 330 };
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** One movement along a gentle curve, with a slight tremor that dies out as it lands. */
async function stroke(x, y, ms) {
  const from = { ...at };
  const dx = x - from.x;
  const dy = y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.5) return;
  const nx = -dy / dist;
  const ny = dx / dist;
  const bend1 = dist * between(-0.12, 0.12);
  const bend2 = dist * between(-0.06, 0.06);
  const c1 = { x: from.x + dx * 0.3 + nx * bend1, y: from.y + dy * 0.3 + ny * bend1 };
  const c2 = { x: from.x + dx * 0.72 + nx * bend2, y: from.y + dy * 0.72 + ny * bend2 };
  const phase = between(0, 6.28);
  const wobble = Math.min(1.6, dist / 120);
  const began = Date.now();
  for (;;) {
    const t = Math.min(1, (Date.now() - began) / ms);
    const s = ease(Math.pow(t, 0.9));
    const u = 1 - s;
    const fade = 1 - t;
    const px = u * u * u * from.x + 3 * u * u * s * c1.x + 3 * u * s * s * c2.x + s * s * s * x + Math.sin(phase + t * 19) * wobble * fade;
    const py = u * u * u * from.y + 3 * u * u * s * c1.y + 3 * u * s * s * c2.y + s * s * s * y + Math.cos(phase * 1.7 + t * 23) * wobble * fade;
    await page.mouse.move(px, py);
    if (t >= 1) break;
    await sleep(11);
  }
  at = { x, y };
}

/** Move like a hand does: quick for near things, slower for far ones, sometimes a little past the target and back. */
async function moveTo(x, y, { slow = 1 } = {}) {
  const dist = Math.hypot(x - at.x, y - at.y);
  if (dist < 1) return;
  const ms = (190 + 135 * Math.log2(1 + dist / 28)) * between(0.92, 1.22) * slow;
  if (dist > 220 && rand() < 0.6) {
    const past = between(5, 14);
    const ox = x + ((x - at.x) / dist) * past + between(-4, 4);
    const oy = y + ((y - at.y) / dist) * past + between(-4, 4);
    await stroke(ox, oy, ms);
    await sleep(between(70, 150));
    await stroke(x, y, between(140, 230));
  } else {
    await stroke(x, y, ms);
  }
}

/** A slow pass through several points, for following a line on the map. */
async function follow(points, msEach) {
  for (const [x, y] of points) await stroke(x + between(-3, 3), y + between(-3, 3), msEach * between(0.85, 1.2));
}

async function press() {
  await page.mouse.down();
  await sleep(between(70, 120));
  await page.mouse.up();
}

const boxOf = async (locator) => {
  await locator.first().waitFor({ state: 'visible', timeout: 30000 });
  const b = await locator.first().boundingBox();
  if (!b) throw new Error('Nothing on screen to point at');
  return b;
};

/** Point at something, a little off-centre, as a person would. */
async function pointAt(locator, { fx = 0.5, fy = 0.5, slow = 1 } = {}) {
  const b = await boxOf(locator);
  await moveTo(b.x + b.width * (fx + between(-0.08, 0.08)), b.y + b.height * (fy + between(-0.12, 0.12)), { slow });
}

async function click(locator, options) {
  await pointAt(locator, options);
  await sleep(between(180, 340));
  await press();
}

/** Scroll with the wheel in small steps, speeding up and slowing down. */
async function scrollBy(total, ms) {
  const began = Date.now();
  let done = 0;
  for (;;) {
    const t = Math.min(1, (Date.now() - began) / ms);
    const want = total * ease(t);
    const step = want - done;
    if (Math.abs(step) >= 1 || t >= 1) {
      await page.mouse.wheel(0, step);
      done = want;
    }
    if (t >= 1) break;
    await sleep(14);
  }
}

/** Scroll until the thing sits `top` pixels from the top of the screen. */
async function scrollTo(locator, top, ms) {
  const y = await locator.first().evaluate((el) => el.getBoundingClientRect().top);
  await scrollBy(y - top, ms);
  await sleep(250);
}

// ---- the recording ----
const frames = [];
let cdp;
let began = 0;
async function startRecording() {
  cdp = await context.newCDPSession(page);
  cdp.on('Page.screencastFrame', (f) => {
    const name = `f${String(frames.length).padStart(6, '0')}.jpg`;
    writeFileSync(`${FRAMES}/${name}`, Buffer.from(f.data, 'base64'));
    frames.push({ name, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  began = Date.now();
}
const clock = () => (Date.now() - began) / 1000;
const stamp = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const scenes = [];
/** Wait until the recording is `s` seconds old, then start the next scene. */
async function scene(s, name) {
  const late = clock() - s;
  if (late > 0.3) console.log(`     (${name} starts ${late.toFixed(1)} s late)`);
  while (clock() < s) await sleep(20);
  scenes.push({ at: clock(), name });
  console.log(`${stamp(clock())}  ${name}`);
}

await page.goto(BASE);
await page.getByTestId('intro').waitFor();
await page.evaluate(() => document.fonts.ready);
await page.mouse.move(at.x, at.y);
await sleep(800);
await startRecording();

// 1. The idea.
await scene(0, 'Intro: the idea');
await sleep(2600);
await pointAt(page.locator('.intro-picture'), { fx: 0.46, fy: 0.25, slow: 1.3 });
await sleep(2600);
await pointAt(page.locator('.intro-picture'), { fx: 0.75, fy: 0.84, slow: 1.5 });
await sleep(3800);
await pointAt(page.getByRole('button', { name: /Show me a real flood/ }), { slow: 1.2 });
while (clock() < 14.2) await sleep(20);
await press();

// 2. Valencia.
await scene(15, 'Valencia, 29 October 2024');
await page.getByTestId('level').waitFor();
const pin = page.locator('.maplibregl-marker');
await sleep(4200);
await pointAt(pin, { slow: 1.4 });

// 3. The watershed, the route, the numbers, the label.
await scene(32, 'Watershed, route, three numbers, label');
// Round the outline once, then up the dashed route to the wettest spot.
await follow([[1120, 330], [900, 235], [640, 225], [470, 215]], 620);
await sleep(900);
await follow([[1236, 453]], 1100);
await sleep(500);
await follow([[1100, 428], [1040, 372], [940, 357], [850, 292], [720, 345], [640, 432], [570, 398], [527, 411]], 520);
await sleep(1500);
const stats = page.locator('[data-testid="trio"] > *');
await pointAt(stats.nth(0), { fy: 0.35 });
await sleep(1500);
await pointAt(stats.nth(2), { fy: 0.3 });
await sleep(2400);
await pointAt(page.getByTestId('level'), { fx: 0.6 });

// 4. Back in time.
await scene(53, 'Back to noon; the timeline');
const slider = page.locator('#replay-time');
const range = await slider.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y + r.height / 2, w: r.width, min: Number(el.min), max: Number(el.max), value: Number(el.value) };
});
const thumbX = (v) => range.x + 10 + (range.w - 20) * ((v - range.min) / (range.max - range.min));
await moveTo(thumbX(range.value), range.y);
await sleep(300);
await page.mouse.down();
await sleep(150);
await stroke(thumbX(range.value - 5), range.y + between(-2, 2), 3200);
await sleep(200);
await page.mouse.up();
console.log(`       clock now ${await page.getByTestId('replay-clock').textContent()}, label ${await page.getByTestId('level').textContent()}`);
await sleep(2600);
await scrollTo(page.getByRole('heading', { name: 'What happened, and when' }), 96, 1500);

// 5. What was measured.
await scene(66, 'What was actually measured');
await scrollTo(page.getByRole('heading', { name: 'What was actually measured' }), 96, 1600);

// 6. Live.
await scene(74, `Live: ${PLACE}, today`);
await click(page.getByRole('button', { name: 'Search for a place' }));
await sleep(500);
for (const letter of PLACE) {
  await page.keyboard.type(letter);
  await sleep(between(80, 170));
}
const hit = page.locator('.panel .list .item').first();
await click(hit);
await page.getByTestId('sentence').waitFor({ timeout: 40000 });
await sleep(3200);
await click(page.getByRole('tab', { name: 'Next 24 h' }));
await sleep(600);
await page.getByTestId('sentence').waitFor({ timeout: 40000 });
await sleep(2200);
await scrollTo(page.getByRole('button', { name: 'Watch this place' }), 430, 1100);
await click(page.getByRole('button', { name: 'Watch this place' }));
await sleep(900);
await click(page.getByRole('button', { name: 'All my places' }));
await page.getByTestId('watchlist').waitFor();

// 7. Limits, and who else works on this.
await scene(96, 'What it cannot do; who else works on this');
await click(page.getByRole('button', { name: 'Menu' }));
await sleep(500);
await pointAt(page.locator('.panel'), { fy: 0.45 });
await scrollTo(page.getByRole('button', { name: /How this works, data and limits/ }), 440, 900);
await click(page.getByRole('button', { name: /How this works, data and limits/ }));
await page.getByRole('heading', { name: 'How Dry Sky works' }).waitFor();
await moveTo(980 + between(-20, 20), 420 + between(-20, 20));
await scrollTo(page.getByRole('heading', { name: 'What it cannot do' }), 70, 1700);
while (clock() < 104.3) await sleep(20);
await scrollTo(page.getByRole('heading', { name: 'Who else works on this problem' }), 70, 2200);
await scene(118, 'End');
await sleep(400);

await cdp.send('Page.stopScreencast');
const total = clock();
await browser.close();

// ---- frames to a film ----
const lines = [];
frames.forEach((f, i) => {
  const next = frames[i + 1]?.t ?? frames[0].t + total;
  lines.push(`file '${FRAMES}/${f.name}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
});
lines.push(`file '${FRAMES}/${frames.at(-1).name}'`);
writeFileSync(`${OUT}/frames.txt`, lines.join('\n'));
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${OUT}/frames.txt`,
  '-vf', 'fps=30,scale=1920:1080:flags=lanczos,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', `${OUT}/dry-sky-demo.mp4`,
]);

// ---- the read-along version: the same film at nine tenths size, with the words to say underneath ----
const FONT = process.env.FONT ?? '/usr/share/fonts/opentype/inter/Inter-Medium.otf';
const wrap = (text, width = 78) => {
  const out = [''];
  for (const word of text.split(' ')) {
    if ((out.at(-1) + ' ' + word).trim().length > width) out.push(word);
    else out[out.length - 1] = (out.at(-1) + ' ' + word).trim();
  }
  return out;
};
const draws = [];
WORDS.forEach(([from, to, text], i) => {
  const rows = wrap(text);
  rows.forEach((row, j) => {
    const file = `${OUT}/caption-${i}-${j}.txt`;
    writeFileSync(file, row);
    const y = 972 + (108 - rows.length * 46) / 2 + j * 46 + 4;
    draws.push(`drawtext=fontfile=${FONT}:textfile=${file}:fontsize=36:fontcolor=white:x=(w-text_w)/2:y=${y}:enable='between(t,${from},${to})'`);
  });
});
writeFileSync(
  `${OUT}/captions.filter`,
  `color=c=0x16222B:s=1920x1080:r=30[bg];[0:v]scale=1728:972:flags=lanczos[film];[bg][film]overlay=96:0:shortest=1,${draws.join(',')},format=yuv420p[out]`,
);
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-i', `${OUT}/dry-sky-demo.mp4`, '-filter_complex_script', `${OUT}/captions.filter`, '-map', '[out]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', `${OUT}/dry-sky-demo-read-along.mp4`,
]);
writeFileSync(`${OUT}/scenes.json`, JSON.stringify({ seconds: total, frames: frames.length, scenes, errors }, null, 2));
console.log(`\n${frames.length} frames, ${total.toFixed(1)} s, ${errors.length} console errors`);
errors.forEach((e) => console.log(`  ${e}`));
console.log(`${OUT}/dry-sky-demo.mp4`);
