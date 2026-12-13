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
const PLACE = process.env.PLACE ?? 'Skokomish';
// A far-away place where it was raining upstream when the video was made.
const FAR = { search: 'Ubud', spoken: 'Ubud, in Bali' };
// A machine without a screen has no location, so the browser is told where it is: the centre of Sammamish,
// Washington, the town Sai asked to be shown as "my location". The clock is set to that town's time as well.
const HERE = { name: 'Sammamish, Washington', latitude: 47.6163, longitude: -122.0356, timezone: 'America/Los_Angeles' };
const W = 1280;
const H = 720;
const FRAMES = `${OUT}/frames`;
rmSync(FRAMES, { recursive: true, force: true });
mkdirSync(FRAMES, { recursive: true });

/** The voice-over, sentence by sentence: [second it starts, second it ends, the words]. Each sentence starts on the thing it describes. */
const WORDS = [
  [0.6, 1.8, 'This is Dry Sky.'],
  [1.8, 6.6, 'A flash flood can arrive where it is not raining, because the rain fell upstream.'],
  [6.6, 10.7, 'Dry Sky shows the rain falling on the land that drains to you.'],
  [10.9, 15.6, 'In October 2024, floods in Spain killed 241 people.'],
  [15.6, 23.2, 'That evening, observers wrote that it was not raining in Paiporta, but water was arriving from further up.'],
  [23.2, 27.6, "This outline is Paiporta's watershed, the land that drains to the town."],
  [27.6, 30.7, 'The dashed line is the route the water takes.'],
  [31.0, 34.9, 'By 5 pm, the town had 20 millimetres of rain.'],
  [34.9, 37.3, 'Upstream, there were 256.'],
  [37.3, 40.4, 'The label says to take this seriously.'],
  [40.4, 42.9, 'The label already said so at noon.'],
  [42.9, 47.3, 'The phone alert came at 8:11 that night, eight hours later.'],
  [47.3, 48.9, 'Dry Sky also works live.'],
  [48.9, 54.8, `I tap Use my location, and it draws the watershed for my town, ${HERE.name}.`],
  [54.8, 60.8, 'It is dry now, but the forecast shows 21 millimetres here and 43 upstream.'],
  [60.8, 63.6, 'I can search for any place on Earth.'],
  [65.4, 67.3, `This is ${FAR.spoken}.`],
  [67.3, 70.7, 'The forecast shows more rain upstream than at the pin.'],
  [70.7, 73.3, 'Dry Sky ranks that against the last two years.'],
  [73.3, 76.7, 'The last day here was wetter than nine days out of ten.'],
  [76.7, 79.6, 'I can save places, like in a weather app.'],
  [79.6, 84.2, 'The Skokomish River, here in Washington, has a real flood watch today.'],
  [84.2, 86.6, 'I tap Watch to add it to my list.'],
  [86.6, 91.7, 'For US places, it also shows official warnings and river gauges.'],
  [91.7, 93.6, 'The app sends me an alert.'],
  [93.6, 97.6, 'It rechecks my places every half hour while it is open.'],
  [97.6, 101.4, 'There is a light and a dark look, which is only style.'],
  [102.0, 106.0, 'Dry Sky shows rain, not floods, and it never says you are safe.'],
  [106.0, 110.1, 'WMO flash flood guidance is built for forecasters.'],
  [110.1, 112.7, 'Google Flood Hub mainly covers rivers.'],
  [112.7, 117.8, 'We searched app stores, GitHub and Product Hunt, and found no public tool for upstream rain.'],
  [117.8, 119.4, 'Now anyone can look.'],
];

// A fixed seed, so two recordings move the pointer the same way.
let seed = 20261212;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const between = (a, b) => a + (b - a) * rand();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// CAPTIONS_ONLY=1 keeps the last take and only redraws the words under it.
if (!process.env.CAPTIONS_ONLY) {
// The page is laid out at 1280 x 720 and drawn one and a half times as fine, which gives a sharp 1920 x 1080 picture.
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-device-scale-factor=1.5'],
});
const context = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1.5,
  locale: 'en-GB',
  timezoneId: HERE.timezone,
  geolocation: { latitude: HERE.latitude, longitude: HERE.longitude },
});
const page = await context.newPage();
// Allow location only, as a person would by tapping Allow. Everything else stays as a first-time visitor has it.
const whole = await browser.newBrowserCDPSession();
const tab = (await whole.send('Target.getTargets')).targetInfos.find((t) => t.type === 'page');
await whole.send('Browser.setPermission', { permission: { name: 'geolocation' }, setting: 'granted', origin: new URL(BASE).origin, browserContextId: tab.browserContextId });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
  const answer = (options) => route.fulfill(options).catch(() => undefined);
  try {
    // The recording machine's connection drops a request now and then; ask again rather than spoil the take.
    const r = await fetch(url).catch(() => sleep(500).then(() => fetch(url))).catch(() => sleep(1200).then(() => fetch(url)));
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
const marks = {};
/** Note the second at which something happens on screen, so the voice can be placed on it. */
const mark = (name) => { marks[name] = Number(clock().toFixed(2)); };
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
await sleep(2000);
await pointAt(page.locator('.intro-picture'), { fx: 0.46, fy: 0.25, slow: 1.3 });
await sleep(1700);
await pointAt(page.locator('.intro-picture'), { fx: 0.75, fy: 0.84, slow: 1.5 });
await sleep(1900);
await pointAt(page.getByRole('button', { name: /Show me a real flood/ }), { slow: 1.2 });
while (clock() < 9.8) await sleep(20);
await press();

// 2. Valencia.
await scene(10.5, 'Valencia, 29 October 2024');
await page.getByTestId('level').waitFor();
const pin = page.locator('.maplibregl-marker');
await sleep(3500);
await pointAt(pin, { slow: 1.4 });

// 3. The watershed, the route, the numbers, the label.
await scene(23, 'Watershed, route, three numbers, label');
await follow([[1120, 330], [900, 235], [640, 225], [470, 215]], 560);
await sleep(500);
await follow([[1236, 453]], 900);
await sleep(300);
await follow([[1100, 428], [1040, 372], [940, 357], [850, 292], [720, 345], [640, 432], [570, 398], [527, 411]], 420);
await sleep(900);
const stats = page.locator('[data-testid="trio"] > *');
await pointAt(stats.nth(0), { fy: 0.35 });
mark('numbers');
await sleep(1100);
await pointAt(stats.nth(2), { fy: 0.3 });
await sleep(1900);
await pointAt(page.getByTestId('level'), { fx: 0.6 });
mark('label');

// 4. Back in time.
await scene(39, 'Back to noon; the timeline');
const slider = page.locator('#replay-time');
const range = await slider.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y + r.height / 2, w: r.width, min: Number(el.min), max: Number(el.max), value: Number(el.value) };
});
const thumbX = (v) => range.x + 10 + (range.w - 20) * ((v - range.min) / (range.max - range.min));
await moveTo(thumbX(range.value), range.y);
await sleep(200);
await page.mouse.down();
await sleep(150);
await stroke(thumbX(range.value - 5), range.y + between(-2, 2), 1900);
await sleep(200);
await page.mouse.up();
mark('noon');
console.log(`       clock now ${await page.getByTestId('replay-clock').textContent()}, label ${await page.getByTestId('level').textContent()}`);
await sleep(1000);
await scrollTo(page.getByRole('heading', { name: 'What happened, and when' }), 96, 1300);

// 5. Live, where you are.
const line = async () => `${await page.getByTestId('level').textContent()} | ${await page.getByTestId('sentence').textContent()} | ${(await page.getByTestId('trio').innerText()).replace(/\n/g, ' ')}`;
const search = async (text) => {
  await click(page.getByRole('button', { name: 'Search for a place' }));
  await sleep(400);
  for (const letter of text) {
    await page.keyboard.type(letter);
    await sleep(between(80, 160));
  }
  await click(page.locator('.panel .list .item').first());
  const asked = clock();
  // The last place's answer stays on screen for a moment; wait for it to go before waiting for the new one.
  await page.getByTestId('level').waitFor({ state: 'detached', timeout: 4000 }).catch(() => undefined);
  await page.getByTestId('sentence').waitFor({ timeout: 40000 });
  await page.getByTestId('level').waitFor({ timeout: 40000 });
  console.log(`       ${text}: asked at ${asked.toFixed(1)} s, answered after ${(clock() - asked).toFixed(1)} s`);
};
await scene(46.5, `Use my location (${HERE.name}); the forecast`);
await click(page.getByRole('link', { name: 'Dry Sky, back to the start' }));
await click(page.locator('.sheet').getByRole('button', { name: 'Use my location' }));
mark('useMyLocation');
await page.getByTestId('sentence').waitFor({ timeout: 40000 });
await page.getByTestId('level').waitFor({ timeout: 40000 });
mark('hereAnswer');
await sleep(600);
await pointAt(page.getByTestId('level'), { fx: 0.6 });
console.log(`       ${await line()}`);
await sleep(700);
// The forecast: the same three numbers for the next 24 hours, and the rain hour by hour.
await click(page.getByRole('tab', { name: 'Next 24 h' }));
mark('forecast');
await sleep(500);
await pointAt(page.locator('[data-testid="trio"] > *').nth(2), { fy: 0.3 });
console.log(`       next 24 h: ${await line()}`);
await sleep(900);
await scrollTo(page.getByRole('heading', { name: 'Rain by hour' }), 330, 1000);
mark('rainByHour');

// 6. Anywhere else: rain upstream, and how unusual it is.
await scene(59.8, `Search: ${FAR.spoken}; how unusual is this?`);
await search(FAR.search);
mark('farAnswer');
await pointAt(page.locator('[data-testid="trio"] > *').nth(2), { fy: 0.3 });
console.log(`       ${await line()}`);
await sleep(500);
await scrollTo(page.getByRole('heading', { name: 'How unusual is this?' }), 110, 1200);
await click(page.getByRole('button', { name: 'Compare with the last two years' }));
mark('compare');
const compared = clock();
await page.getByTestId('unusual').getByText(/days on record/).first().waitFor({ timeout: 60000 });
mark('compared');
console.log(`       two-year comparison: asked at ${compared.toFixed(1)} s, answered after ${(clock() - compared).toFixed(1)} s`);
console.log(`       ${(await page.getByTestId('unusual').innerText()).replace(/\n/g, ' ').slice(0, 300)}`);

// 7. A place with a real official watch; watch it, and the app raises the alert.
await scene(73.6, `Add a place: ${PLACE}; the alert; the places list`);
await search(PLACE);
mark('placeAnswer');
await pointAt(page.getByTestId('level'), { fx: 0.6 });
console.log(`       ${await line()}`);
await sleep(300);
await scrollTo(page.getByRole('button', { name: 'Watch this place' }), 430, 1100);
await click(page.getByRole('button', { name: 'Watch this place' }));
mark('watch');
await sleep(400);
await scrollTo(page.getByTestId('official'), 100, 1200);
await pointAt(page.getByTestId('official'), { fx: 0.4, fy: 0.12 });
mark('official');
console.log(`       ${(await page.getByTestId('official').innerText()).replace(/\n/g, ' ').slice(0, 420)}`);
const band = page.getByTestId('news');
await band.waitFor({ timeout: 25000 });
mark('alert');
console.log(`       band at ${stamp(clock())}: ${(await band.innerText()).replace(/\n/g, ' ')}`);
await sleep(300);
await pointAt(band, { fx: 0.35 });
await sleep(800);
await click(page.getByRole('link', { name: 'Dry Sky, back to the start' }));
await page.getByTestId('watchlist').waitFor();
mark('places');
console.log(`       ${(await page.getByTestId('watchlist').innerText()).replace(/\n/g, ' ').slice(0, 300)}`);
// The panel keeps its place when the screen changes; roll it back to the top of the list.
await pointAt(page.getByTestId('watchlist'), { fx: 0.3, fy: 0.3 });
await scrollBy(-500, 600);

// 8. Limits, and who else works on this.
await scene(95.2, 'The menu: a light or a dark look');
await click(page.getByRole('button', { name: 'Menu' }));
await sleep(300);
await pointAt(page.locator('.panel'), { fy: 0.45 });
await scrollTo(page.getByRole('tab', { name: 'Dark' }), 330, 600);
await click(page.getByRole('tab', { name: 'Dark' }));
mark('dark');
await sleep(1000);
await click(page.getByRole('tab', { name: 'Light', exact: true }));
mark('light');
await sleep(200);

await scene(101.6, 'What it cannot do; who else works on this');
await click(page.getByRole('button', { name: /How this works, data and limits/ }));
await page.getByRole('heading', { name: 'How Dry Sky works' }).waitFor();
await moveTo(980 + between(-20, 20), 420 + between(-20, 20));
await scrollTo(page.getByRole('heading', { name: 'What it cannot do' }), 70, 1100);
mark('limits');
while (clock() < 105.6) await sleep(20);
await scrollTo(page.getByRole('heading', { name: 'Who else works on this problem' }), 70, 1700);
mark('whoElse');
await scene(119.4, 'End');
await sleep(100);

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
writeFileSync(`${OUT}/scenes.json`, JSON.stringify({ seconds: total, frames: frames.length, scenes, marks, errors }, null, 2));
console.log(`\n${frames.length} frames, ${total.toFixed(1)} s, ${errors.length} console errors`);
console.log(JSON.stringify(marks));
errors.forEach((e) => console.log(`  ${e}`));
}

if (process.env.CAPTIONS_ONLY || process.env.READ_ALONG) {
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
console.log(`${OUT}/dry-sky-demo-read-along.mp4`);
}
console.log(`${OUT}/dry-sky-demo.mp4`);
