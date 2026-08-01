/**
 * Captures desktop + mobile screenshots of key pages into /preview-shots/.
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  ['01-dashboard', '/', 1440, 1000],
  ['02-raise-voice-type', '/report/new/type', 1440, 1000],
  ['03-raise-voice-location', '/report/new/location', 1440, 1000],
  ['04-report-detail', '/reports/CF-1042', 1440, 1000],
  ['05-analytics', '/analytics', 1440, 1000],
  ['06-impact', '/impact', 1440, 1000],
  ['07-medical', '/medical', 1440, 1000],
  ['08-profile-badges', '/profile', 1440, 1000],
  ['09-help', '/help', 1440, 1000],
  ['10-login', '/login', 1440, 900],
  ['11-gov-overview', '/gov', 1440, 1000],
  ['12-gov-impact', '/gov/impact-approval', 1440, 1000],
  ['13-dashboard-mobile', '/', 390, 844],
];

async function main() {
  const server = spawn('npx', ['vite', 'preview', '--port', '4192', '--strictPort'], { stdio: 'ignore' });
  await sleep(2500);
  const browser = await chromium.launch();
  const out = '/home/user/civicflow/preview-shots';
  fs.mkdirSync(out, { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERR on', page.url(), String(e).slice(0, 120)));

  for (const [name, route, w, h] of SHOTS) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`http://localhost:4192${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1400);
    // open badges tab on profile
    if (route === '/profile') {
      await page.locator('.tab-btn:has-text("Badges")').click();
      await page.waitForTimeout(900);
    }
    if (route === '/gov' || route === '/gov/impact-approval') {
      // ensure official session
      await page.goto('http://localhost:4192/login', { waitUntil: 'networkidle' });
      await page.locator('button:has-text("government official")').click();
      await page.waitForURL('**/gov');
      await page.goto(`http://localhost:4192${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200);
    }
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    console.log('shot:', name);
  }
  await browser.close();
  server.kill();
  console.log('done →', out);
}
main().catch((e) => { console.error('CRASH', e.message); process.exit(1); });
