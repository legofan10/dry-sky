/**
 * Phone-size walk-through of the built app, using a real browser.
 *
 *   npm run build && npx vite preview --port 4173 &
 *   NODE_USE_ENV_PROXY=1 node tests/e2e/walkthrough.mjs
 *
 * Requests to the outside services are passed through Node's fetch, so the test
 * sees real, live answers. The two US government services (weather.gov alerts and
 * NOAA river gauges) are tried live first; where the machine running the test cannot
 * reach them, the recorded real answers in tests/fixtures are served instead, and the
 * test says so. Playwright is expected to be installed globally or at
 * PLAYWRIGHT_PATH; it is not a dependency of the app.
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';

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

/** Recorded real answers for the US services, used only when they cannot be reached from here. */
const recorded = (url) => {
  const file = url.includes('api.weather.gov/alerts')
    ? 'nws-alerts-point.json'
    : /nwps\/v1\/gauges\?/.test(url)
      ? 'nwps-gauges-bbox.json'
      : /gauges\/(KRRT2|HNFT2)$/.test(url)
        ? `nwps-gauge-${url.match(/gauges\/(\w+)$/)[1]}.json`
        : /gauges\/HNFT2\/stageflow\/observed$/.test(url)
          ? 'nwps-stageflow-HNFT2.json'
          : null;
  return file ? readFileSync(new URL(`../fixtures/${file}`, import.meta.url)) : null;
};
let usedRecorded = false;

await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
  const usGov = /api\.weather\.gov|api\.water\.noaa\.gov/.test(url);
  // If the page has moved on by the time an answer is ready, there is nobody to hand it to. That is not an error.
  const answer = (options) => route.fulfill(options).catch(() => undefined);
  let r;
  try {
    // One retry for the open services: the test machine's connection drops a request now and then.
    r = usGov
      ? await fetch(url, { signal: AbortSignal.timeout(8000) })
      : await fetch(url).catch(() => new Promise((resolve) => setTimeout(resolve, 1500)).then(() => fetch(url)));
  } catch {
    const body = usGov ? recorded(url) : null;
    if (body) {
      usedRecorded = true;
      return answer({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body });
    }
    if (usGov) return answer({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' });
    console.log(`     (could not fetch ${url.slice(0, 120)})`);
    return route.abort().catch(() => undefined);
  }
  return answer({
    status: r.status,
    headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream', 'access-control-allow-origin': '*' },
    body: Buffer.from(await r.arrayBuffer()),
  });
});

// 1. First open
await page.goto(BASE);
await page.getByTestId('intro').waitFor({ timeout: 15000 });
check('a first visit starts with the intro', await page.getByRole('heading', { name: 'A flood can arrive under a dry sky.' }).isVisible());
await page.screenshot({ path: `${SHOTS}/0-intro.png`, fullPage: false });
await page.getByRole('button', { name: 'Choose a place myself' }).click();
await page.getByText('Drop a pin where you are').waitFor({ timeout: 15000 });
check('first screen shows the invitation', true);
await page.reload();
await page.getByText('Drop a pin where you are').waitFor({ timeout: 15000 });
check('the intro does not come back on the next visit', (await page.getByTestId('intro').count()) === 0);
await page.waitForTimeout(2500);
await page.screenshot({ path: `${SHOTS}/1-home.png` });

// 2. Valencia replay
await page.getByRole('button', { name: /See what happened in Valencia/ }).click();
await page.getByTestId('sentence').waitFor({ timeout: 15000 });
check('replay sentence', (await page.getByTestId('sentence').innerText()) === 'Most of the rain fell upstream of you, not on you.');
const trio = (await page.getByTestId('trio').innerText()).replace(/\s+/g, ' ');
check('replay numbers are 20, 85 and 256 mm', /20\s?mm/.test(trio) && /85\s?mm/.test(trio) && /256\s?mm/.test(trio), trio);
check('replay shows step 3 of 3 at 17:00', (await page.getByTestId('level').first().innerText()).trim() === 'Take this seriously');
check('replay clock starts at 17:00', (await page.getByTestId('replay-clock').innerText()) === '17:00');
await page.waitForTimeout(3500);
await page.screenshot({ path: `${SHOTS}/2-replay.png` });

// 3. Slider
await page.locator('#replay-time').fill('6');
check('early in the replay nothing stands out yet', (await page.getByTestId('level').first().innerText()).trim() === 'Nothing stands out');
await page.locator('#replay-time').fill('12');
check('slider moves the clock', (await page.getByTestId('replay-clock').innerText()) === '12:00');
await page.locator('#replay-time').fill('17');

// 4. Open the sheet
await page.getByRole('button', { name: 'Show more' }).click();
await page.getByText('What happened, and when').waitFor();
check('timeline shows the alert time', await page.getByText('Phone alert (ES-Alert) is sent').isVisible());
check('timeline counts the gap to the alert', await page.getByText('3 h 11 min after the time shown above').isVisible());
check('measured gauge figure is shown', await page.getByText(/771\.8 mm at Turís/).isVisible());
await page.waitForFunction(() => /of channel/.test(document.querySelector('[data-testid=route]')?.textContent ?? ''), null, { timeout: 30000 });
const routeText = (await page.getByTestId('route').innerText()).replace(/\s+/g, ' ');
const routeKm = Number(routeText.match(/about (\d+) km of channel/)?.[1]);
check('replay traces the route from the wettest spot: more channel than the 35 km straight line', routeKm > 40 && routeKm < 65, routeText.slice(0, 260));
check('route note gives no arrival time and says why', /No arrival time is shown/.test(routeText) && !/\barrive in\b|\bwill arrive at\b/.test(routeText));
await page.getByTestId('route').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOTS}/3b-route.png` });
await page.locator('.sheet-body').evaluate((el) => el.scrollTo(0, 0));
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

// 6b. How unusual is this? Real archive, fetched on request.
await page.getByRole('button', { name: 'Compare with the last two years' }).click();
await page.getByText(/days on record/).first().waitFor({ timeout: 150000 });
const unusual = (await page.getByTestId('unusual').innerText()).replace(/\s+/g, ' ');
check('rarity compares with about two years of days', /The wettest day on record here was \d+ \w+ 20\d\d/.test(unusual) && /7\d\d calendar days/.test(unusual), unusual.slice(0, 200));
check('rarity says it is a rank, not a chance of flooding', /This is a rank, not a chance of flooding/.test(unusual));
check('outside the US the app says official data is not connected', /United States only so far/.test(await page.getByTestId('official').innerText()));
await page.getByTestId('unusual').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOTS}/6b-unusual.png` });

// 7. Watch the place, then find it in the menu
await page.getByRole('button', { name: 'Watch this place' }).click();
await page.getByRole('button', { name: 'Menu' }).click();
check('watched place appears in the menu', await page.getByRole('button', { name: /^Pin 39\.430/ }).isVisible());
await page.screenshot({ path: `${SHOTS}/7-menu.png` });

// 7b. Appearance: the person can force dark or light
await page.getByRole('tab', { name: 'Dark', exact: true }).click();
check('dark can be chosen by hand', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
await page.getByRole('tab', { name: 'Match device' }).click();
check('and switched back to match the device', (await page.evaluate(() => document.documentElement.dataset.theme)) === undefined);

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

// 11. The watch list on the first screen re-checks the watched place
await page.goto(BASE);
await page.getByTestId('watchlist').waitFor({ timeout: 15000 });
await page.waitForFunction(() => /last 6 h|next 24 h|No rain data/.test(document.querySelector('[data-testid=watchlist]')?.textContent ?? ''), null, { timeout: 60000 });
const watch = (await page.getByTestId('watchlist').innerText()).replace(/\s+/g, ' ');
check('watch list shows the watched place with its three numbers', /Pin 39\.430/.test(watch) && /At the pin .* basin average .* wettest point/.test(watch), watch.slice(0, 200));
check('watch list says it cannot alert while closed', /cannot alert you while it is closed/.test(watch));
await page.waitForTimeout(1500);
await page.screenshot({ path: `${SHOTS}/9-watchlist.png` });

// 12. A pin in the United States: official warnings and measured river levels
await page.goto(`${BASE}#/pin/30.0525,-99.1635`);
await page.getByTestId('sentence').waitFor({ timeout: 45000 });
await page.getByRole('button', { name: 'Show more' }).click();
await page.getByRole('heading', { name: 'Official warnings' }).waitFor();
await page.waitForFunction(() => !/Asking the US|Looking for river gauges/.test(document.querySelector('[data-testid=official]')?.textContent ?? ''), null, { timeout: 30000 });
const official = (await page.getByTestId('official').innerText()).replace(/\s+/g, ' ');
check('US pin shows the official warnings section with its source', /Source: US National Weather Service/.test(official), official.slice(0, 200));
check('US pin shows measured river levels or says none are fresh', /on the gauge\.|No gauge with a fresh reading/.test(official), official.slice(0, 400));
console.log(usedRecorded ? '     (US services not reachable from here: recorded real answers were used)' : '     (US services answered live)');
console.log('     ' + official.slice(0, 700));
await page.getByTestId('official').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOTS}/10-official.png` });

// 13. With permission, the app uses the device's location, and remembers to on the next visit
await context.grantPermissions(['geolocation']);
await context.setGeolocation({ latitude: 39.4301, longitude: -0.4152 });
await page.goto(BASE);
await page.getByRole('button', { name: 'Use my location' }).first().click();
await page.waitForURL(/#\/pin\/39\.43,-0\.415$/, { timeout: 20000 });
await page.getByTestId('sentence').waitFor({ timeout: 45000 });
check('"Use my location" opens the result for where the device is, rounded to about 100 m', true);
await page.goto('about:blank');
await page.goto(BASE);
await page.waitForURL(/#\/pin\/39\.43,-0\.415$/, { timeout: 20000 });
check('the next visit opens on my location without asking again', true);
await page.getByRole('link', { name: /Dry Sky, back to the start/ }).click();
await page.waitForFunction(() => /My location/.test(document.querySelector('[data-testid=watchlist]')?.textContent ?? ''), null, { timeout: 30000 });
check('my location is first in the list of places', /^Your places\s*(Checking…|Check now)\s*My location/.test((await page.getByTestId('watchlist').innerText()).replace(/\s+/g, ' ')));

const real = errors.filter((e) => !/404/.test(e));
check('no errors in the browser console', real.length === 0, real.slice(0, 3).join(' | '));

await browser.close();
console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
