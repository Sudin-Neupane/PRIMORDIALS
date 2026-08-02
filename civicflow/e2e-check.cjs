/**
 * CivicFlow — Playwright E2E check (real Chromium headless).
 * Verifies rendering on all routes, console cleanliness, bilingual toggle,
 * and the full Raise Your Voice submission flow (map click → review → submit),
 * plus demo-login and a gov status update.
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');

const PORT = 4189;
const BASE = `http://localhost:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ROUTES = [
  '/', '/reports', '/reports/CF-1042', '/report/new/type', '/report/new/describe',
  '/report/new/location', '/report/new/review', '/my-reports', '/analytics', '/impact',
  '/help', '/medical', '/profile', '/news', '/about', '/login', '/signup',
  '/verify-pending', '/gov', '/gov/queue', '/gov/impact-approval', '/gov/news',
];

async function main() {
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  await sleep(2500);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const issues = [];
  page.on('console', (m) => { if (m.type() === 'error') issues.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => issues.push(`pageerror: ${String(e).slice(0, 250)}`));

  const results = [];
  const check = (name, ok, extra = '') => results.push([name, !!ok, extra]);

  try {
    // ── 1. route render + console cleanliness ──
    for (const route of ROUTES) {
      const before = issues.length;
      await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(600);
      const text = await page.locator('body').innerText();
      const isGov = route.startsWith('/gov');
      const ok = (text.includes('CivicFlow') || (isGov && text.includes('official access only'))) && issues.length === before;
      check(`route ${route}`, ok, issues.slice(before).join(' | '));
    }

    // ── 2. bilingual toggle ──
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.locator('.lang-switch button:has-text("ने")').click();
    await page.waitForTimeout(500);
    const npText = await page.locator('body').innerText();
    check('Nepali toggle renders Devanagari', /[\u0900-\u097F]/.test(npText));
    await page.locator('.lang-switch button:has-text("EN")').click();
    await page.waitForTimeout(400);

    // ── 3. full report submission flow ──
    await page.goto(`${BASE}/report/new/type`, { waitUntil: 'networkidle' });
    await page.locator('.type-card').first().click(); // Road & Infrastructure
    await page.waitForURL('**/report/new/describe');
    await page.locator('#rv-title').fill('Broken streetlight near Kalanki Chowk');
    await page.locator('#rv-desc').fill('The streetlight pole near the Kalanki bus stop has been non-functional for two weeks, leaving the crossing dark at night.');
    await page.locator('#rv-priority').selectOption('high');
    await page.locator('#rv-datetime').fill('2026-07-31T19:30');
    await page.locator('input[type="file"]').first().setInputFiles({
      name: 'demo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64'),
    });
    await page.waitForTimeout(400);
    check('describe step validates & uploads file', await page.locator('.upload-preview').count() === 1);
    await page.locator('.wizard-foot .btn--primary').click();
    await page.waitForURL('**/report/new/location');

    // wait for the map to initialize, then click the center to drop the marker
    await page.waitForSelector('.leaflet-tile', { timeout: 15000 });
    await page.waitForTimeout(600);
    const mapBox = await page.locator('.leaflet-container').boundingBox();
    await page.mouse.click(mapBox.x + mapBox.width / 2, mapBox.y + mapBox.height / 2);
    await page.waitForTimeout(900);
    const locText = await page.locator('body').innerText();
    check('map click captures a Nepal location', /28\.\d+, 8[3-5]\.\d+/.test(locText), 'coords missing');
    await page.locator('.wizard-foot .btn--primary').click();
    await page.waitForURL('**/report/new/review');

    const reviewText = await page.locator('body').innerText();
    check('review shows live report card preview', reviewText.includes('Broken streetlight near Kalanki Chowk'));
    check('privacy toggle present', await page.locator('input[name="privacy"]').count() === 2);
    // consent + submit
    await page.locator('.checkbox-row input[type="checkbox"]').check();
    await page.locator('.btn--primary:has-text("Submit")').click();
    await page.waitForTimeout(2500);
    const successText = await page.locator('body').innerText();
    check('submission success screen with report ID', /CF-1\d{3}/.test(successText), successText.slice(0, 120));

    // ── 4. new report appears in My Reports ──
    await page.goto(`${BASE}/my-reports`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const myText = await page.locator('body').innerText();
    check('new report visible in My Reports', myText.includes('Broken streetlight near Kalanki Chowk'));

    // ── 5. demo official login + gov status update ──
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    await page.locator('button:has-text("government official")').click();
    await page.waitForURL('**/gov');
    await page.goto(`${BASE}/gov/queue`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.locator('tbody tr').first().locator('button:has-text("Update Status")').click();
    await page.waitForTimeout(400);
    await page.locator('#upd-status').selectOption('in-progress');
    await page.locator('#upd-note').fill('Crew dispatched from Ward office.');
    await page.locator('.modal .btn--government').click();
    await page.waitForTimeout(1500);
    const firstRowPill = await page.locator('tbody tr').first().locator('.pill').first().innerText().catch(() => '');
    check('gov status update applied (pill → In Progress)', firstRowPill.includes('In Progress'), firstRowPill);

    // ── 6. gov impact approval ──
    await page.goto(`${BASE}/gov/impact-approval`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const beforeApprove = await page.locator('.card:has-text("Approved") .table tbody tr').count();
    await page.locator('button:has-text("Approve & publish")').first().click();
    await page.waitForTimeout(900);
    const afterApprove = await page.locator('.card:has-text("Approved") .table tbody tr').count();
    check('impact approval moves story to approved table', afterApprove > beforeApprove, `${beforeApprove}→${afterApprove}`);

    // ── 7. responsive: mobile viewport renders bottom dock ──
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    check('mobile bottom dock visible', await page.locator('.bottom-dock').isVisible());
  } catch (e) {
    check('E2E run completed without crash', false, String(e).slice(0, 300));
  } finally {
    await browser.close();
    server.kill();
  }

  let pass = 0;
  for (const [name, ok, extra] of results) {
    console.log(`${ok ? '✅' : '❌'} ${name}${ok ? '' : ' → ' + String(extra).slice(0, 260)}`);
    if (ok) pass++;
  }
  console.log(`\n${pass}/${results.length} E2E checks passed`);
  process.exit(pass === results.length ? 0 : 1);
}

main().catch((e) => { console.error('CRASH', e); process.exit(1); });
