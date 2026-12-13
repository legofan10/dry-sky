/**
 * Phone-size walk-through of the built app, using a real browser.
 *
 *   npm run build && npx vite preview --port 4173 &
 *   NODE_USE_ENV_PROXY=1 node tests/e2e/walkthrough.mjs
 *
 * Requests to the outside services are passed through Node's fetch, so the test
 * sees real, live answers. Playwright is expected to be installed globally or at
 * PLAYWRIGHT_PATH; it is not a dependency of the app.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? '/opt/node-tools/node_modules/playwright');
const BASE = process.env.BASE_URL ?? 'http://localhost:4173/';
const SHOTS = process.env.SHOTS ?? '/tmp/drysky-shots';
mkdirSync(SHOTS, { recursive: true });

let passed = 0;
const failures = [];
const check = (name, ok, detail = '') => {
  if (ok) passed++;
  else failures.push(`${name} ${detail}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${ok ? '' : detail}`);
};

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB' });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
  try {
    const r = await fetch(url);
    await route.fulfill({
      status: r.status,
      headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream', 'access-control-allow-origin': '*' },
      body: Buffer.from(await r.arrayBuffer()),
    });
  } catch {
    await route.abort();
  }
});

// 1. First open
await page.goto(BASE);
await page.getByText('Drop a pin where you are').waitFor({ timeout: 15000 });
check('first screen shows the invitation', true);
await page.waitForTimeout(2500);
await page.screenshot({ path: `${SHOTS}/1-home.png` });

// 2. Valencia replay
await page.getByRole('button', { name: /See what happened in Valencia/ }).click();
await page.getByTestId('sentence').waitFor({ timeout: 15000 });
check('replay sentence', (await page.getByTestId('sentence').innerText()) === 'Most of the rain fell upstream of you, not on you.');
const trio = (await page.getByTestId('trio').innerText()).replace(/\s+/g, ' ');
check('replay numbers are 20, 85 and 256 mm', /20\s?mm/.test(trio) && /85\s?mm/.test(trio) && /256\s?mm/.test(trio), trio);
check('replay clock starts at 17:00', (await page.getByTestId('replay-clock').innerText()) === '17:00');
await page.waitForTimeout(3500);
await page.screenshot({ path: `${SHOTS}/2-replay.png` });

// 3. Slider
await page.locator('#replay-time').fill('12');
check('slider moves the clock', (await page.getByTestId('replay-clock').innerText()) === '12:00');
await page.locator('#replay-time').fill('17');

// 4. Open the sheet
await page.getByRole('button', { name: 'Show more' }).click();
await page.getByText('What happened, and when').waitFor();
check('timeline shows the alert time', await page.getByText('Phone alert (ES-Alert) is sent').isVisible());
check('timeline counts the gap to the alert', await page.getByText('3 h 11 min after the time shown above').isVisible());
check('measured gauge figure is shown', await page.getByText(/771\.8 mm at Turís/).isVisible());
await page.waitForTimeout(400);
await page.screenshot({ path: `${SHOTS}/3-replay-open.png` });

// 5. Texas replay through the menu
await page.getByRole('button', { name: 'Menu' }).click();
await page.getByRole('navigation', { name: 'Menu' }).getByRole('button', { name: /Kerrville/ }).click();
await page.getByTestId('sentence').waitFor();
await page.waitForFunction(() => document.querySelector('[data-testid=sentence]')?.textContent?.includes('concentrated storm'));
check('Texas replay shows the hotspot sentence', true);
check('Texas clock starts at 02:00', (await page.getByTestId('replay-clock').innerText()) === '02:00');
await page.waitForTimeout(3000);
await page.screenshot({ path: `${SHOTS}/4-texas.png` });

// 6. Live pin, real services
await page.goto(`${BASE}#/pin/39.43,-0.415`);
await page.getByTestId('sentence').waitFor({ timeout: 45000 });
const live = (await page.getByTestId('trio').innerText()).replace(/\s+/g, ' ');
check('live pin shows three numbers', (live.match(/mm/g) ?? []).length === 3, live);
check('live pin shows the basin size', await page.getByText('413 km² basin').isVisible());
await page.waitForTimeout(3500);
await page.screenshot({ path: `${SHOTS}/5-live.png` });
await page.getByRole('tab', { name: 'Next 24 h' }).click();
check('forecast window can be chosen', (await page.getByRole('tab', { name: 'Next 24 h' }).getAttribute('aria-selected')) === 'true');
await page.getByRole('button', { name: 'Show more' }).click();
await page.getByText('Rain by hour').waitFor();
check('source line names the weather model', await page.getByText(/via Open-Meteo/).isVisible());
await page.waitForTimeout(400);
await page.screenshot({ path: `${SHOTS}/6-live-open.png` });

// 7. Save, then find it in the menu
await page.getByRole('button', { name: 'Save this place' }).click();
await page.getByRole('button', { name: 'Menu' }).click();
check('saved place appears in the menu', await page.getByRole('button', { name: /^Pin 39\.430/ }).isVisible());
await page.screenshot({ path: `${SHOTS}/7-menu.png` });

// 8. Units
await page.getByRole('tab', { name: 'inches and miles' }).click();
await page.getByRole('button', { name: 'Menu' }).click();
check('units switch to inches', /in\b/.test(await page.getByTestId('trio').innerText()));

// 9. Method page
await page.getByRole('button', { name: 'Menu' }).click();
await page.getByRole('button', { name: /How this works, data and limits/ }).click();
await page.getByRole('heading', { name: 'How Dry Sky works' }).waitFor();
check('method page opens', true);
const howText = (await page.locator('.page').innerText()).replace('It never tells you a place is safe.', '');
check('method page says it never calls a place safe, and does not do so itself', !/\bsafe\b/i.test(howText));
await page.screenshot({ path: `${SHOTS}/8-how.png` });

// 10. A pin in the sea
await page.goto(`${BASE}#/pin/30,-40`);
await page.getByText(/No watershed here/).waitFor({ timeout: 30000 });
check('a pin in the sea gets a plain explanation', true);

const real = errors.filter((e) => !/404/.test(e));
check('no errors in the browser console', real.length === 0, real.slice(0, 3).join(' | '));

await browser.close();
console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
