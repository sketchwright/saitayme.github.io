// Touch regression test for Cyber Defender (WebKit = iOS Safari engine, Chromium = Android Chrome).
// Needs the dev server (npm run dev) because it reads the dev-only window.__cyberGame hook.
// One-time setup: npx playwright install webkit
// Usage: npm run test:touch [-- http://localhost:3000/]
import { webkit, chromium, devices } from 'playwright';

const URL = process.argv[2] || 'http://localhost:3000/';
const CASES = [
  ['webkit', 'iPhone 13'],
  ['webkit', 'iPhone 13 landscape'],
  ['chromium', 'Pixel 7'],
  ['chromium', 'Pixel 7 landscape'],
];

const run = async (engine, deviceName) => {
  const type = engine === 'webkit' ? webkit : chromium;
  // Chromium: use the installed Chrome so no extra browser download is needed
  const browser = await type.launch(engine === 'chromium' ? { channel: 'chrome' } : {});
  const ctx = await browser.newContext({ ...devices[deviceName] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const fail = (msg) => { throw new Error(msg); };
  try {
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.touchscreen.tap(10, 10); // skip the intro
    await page.waitForTimeout(1200);

    const play = page.getByRole('main').getByRole('button', { name: /play cyber defender/i });
    await play.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const pb = await play.boundingBox();
    await page.touchscreen.tap(pb.x + pb.width / 2, pb.y + pb.height / 2);
    await page.waitForTimeout(2000);
    if (!(await page.locator('[role=dialog] canvas').count())) fail('tapping Play did not open the game');
    const scroll0 = await page.evaluate(() => ({ y: scrollY, s: visualViewport.scale }));

    const start = page.getByRole('button', { name: /initialize/i });
    await start.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const sb = await start.boundingBox();
    const vh = page.viewportSize().height;
    if (sb.y + sb.height / 2 > vh || sb.y < 0) fail(`start button off screen (y ${Math.round(sb.y)} of ${vh}) and the menu cannot be scrolled to it`);
    await page.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height / 2);
    await page.waitForTimeout(2500);
    const st = await page.evaluate(() => ({ phase: window.__cyberGame?.phase, touch: window.__cyberGame?.touchMode }));
    if (st.phase !== 'playing') fail(`game did not start (phase ${st.phase})`);
    if (!st.touch) fail('touch mode not enabled');

    // drag with touch pointer events on the left side: the ship must follow
    const moved = await page.evaluate(async () => {
      const g = window.__cyberGame;
      const c = document.querySelector('[role=dialog] canvas');
      const r = c.getBoundingClientRect();
      const x0 = r.left + r.width * 0.3, y = r.top + r.height * 0.75;
      const fire = (t, x) => c.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true }));
      const px0 = g.px;
      fire('pointerdown', x0);
      for (let k = 1; k <= 15; k++) { fire('pointermove', x0 + k * 4); await new Promise((res) => setTimeout(res, 40)); }
      await new Promise((res) => setTimeout(res, 400));
      fire('pointerup', x0 + 60);
      return g.px - px0;
    });
    if (!(moved > 20)) fail(`drag did not move the ship (dx ${moved})`);

    // 1:1 relative drag anywhere (right half too), plus gestures: second finger = EMP, double-tap = dash
    const g2 = await page.evaluate(async () => {
      const g = window.__cyberGame;
      g.owned.set('pulse', 1); g.owned.set('dash', 1); g.recomputeStats();
      g.empCharge = g.empCost; g.dashCdT = 0;
      const c = document.querySelector('[role=dialog] canvas');
      const r = c.getBoundingClientRect();
      const wait = (ms) => new Promise((res) => setTimeout(res, ms));
      const pe = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 11, clientX: x, clientY: y, bubbles: true, cancelable: true }));
      const x0 = r.left + r.width * 0.7, y0 = r.top + r.height * 0.6;
      const p0 = g.px;
      pe('pointerdown', 11, x0, y0);
      for (let k = 1; k <= 10; k++) { pe('pointermove', 11, x0 - k * 3, y0); await wait(30); }
      await wait(200);
      const ratio = ((p0 - g.px) * g.scale) / 30; // screen px moved by the ship per screen px of finger
      const emp0 = g.pulseSerial;
      pe('pointerdown', 12, r.left + r.width * 0.3, r.top + r.height * 0.4); // second finger
      pe('pointerup', 12, r.left + r.width * 0.3, r.top + r.height * 0.4);
      pe('pointerup', 11, x0 - 30, y0);
      const emp = g.pulseSerial > emp0;
      await wait(400);
      const tx = r.left + r.width * 0.5, ty = r.top + r.height * 0.7;
      pe('pointerdown', 11, tx, ty); await wait(60); pe('pointerup', 11, tx, ty); await wait(120);
      pe('pointerdown', 11, tx, ty); await wait(60); pe('pointerup', 11, tx, ty);
      await wait(50);
      return { ratio, emp, dash: g.dashCdT > 0 };
    });
    if (Math.abs(g2.ratio - 1) > 0.08) fail(`drag is not 1:1 (ratio ${g2.ratio.toFixed(2)})`);
    if (!g2.emp) fail('two-finger tap did not fire the EMP');
    if (!g2.dash) fail('double-tap did not dash');

    const scroll1 = await page.evaluate(() => ({ y: scrollY, s: visualViewport.scale }));
    if (scroll1.y !== scroll0.y || scroll1.s !== scroll0.s) fail('page scrolled or zoomed while playing');
    if (errors.length) fail('page errors: ' + errors.join(' | '));
    return 'ok (drag 1:1, EMP, dash, no scroll/zoom, no errors)';
  } finally {
    await browser.close();
  }
};

let failed = 0;
for (const [engine, dev] of CASES) {
  try {
    console.log(`${engine.padEnd(8)} ${dev.padEnd(22)} ${await run(engine, dev)}`);
  } catch (e) {
    failed++;
    console.log(`${engine.padEnd(8)} ${dev.padEnd(22)} FAIL ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
