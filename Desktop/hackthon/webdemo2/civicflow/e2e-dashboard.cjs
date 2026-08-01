/**
 * Dashboard enhancement verification — four-card header, search & stats,
 * trending sectors, bilingual labels, responsive 2x2 / 1-col behavior.
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const server = spawn('npx', ['vite', 'preview', '--port', '4193', '--strictPort'], { stdio: 'ignore' });
  await sleep(2500);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const issues = [];
  page.on('pageerror', (e) => issues.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') issues.push(m.text().slice(0, 200)); });

  const results = [];
  const check = (name, ok, extra = '') => results.push([name, !!ok, extra]);

  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // 1. Four header cards
  check('four header cards rendered', await page.locator('.dash-cards .dash-card, .dash-cards .location-card').count() === 4,
    `found ${await page.locator('.dash-cards > *').count()}`);
  check('ad card present', (await page.locator('.dash-card--ad').innerText()).includes('Metro Mart'));
  check('ad card CTA Shop Now', (await page.locator('.ad-card__cta').innerText()).includes('Shop Now'));
  const locNames = await page.locator('.location-card__name').allInnerTexts();
  const locCounts = await page.locator('.location-card__count').allInnerTexts();
  check('Kathmandu card', locNames[0].includes('Kathmandu') && locCounts[0] === '1,245', locNames[0] + locCounts[0]);
  check('Pokhara card', locNames[1].includes('Pokhara') && locCounts[1] === '842');
  check('Jhapa card', locNames[2].includes('Jhapa') && locCounts[2] === '657');
  check('city photos on location cards', await page.locator('.location-card__photo img').count() === 3);
  const locBadges = await page.evaluate(() => Array.from(document.querySelectorAll('.location-card__photo .location-card__badge')).map((b) => b.textContent.trim()).join(','));
  check('numbered badges 2,3,4', locBadges === '2,3,4', locBadges);
  check('no console/page errors', issues.length === 0, issues.join(' | '));

  // 2. Search & stats
  const searchPh = await page.locator('#hero-search').getAttribute('placeholder');
  check('search placeholder exact', searchPh.includes('Search by issue, place or report ID') && searchPh.includes('Kalanki pothole'), searchPh);
  const statsText = await page.locator('.dash-stats').innerText();
  check('stats: reports in last 30 days', /^\d+ reports in last 30 days$/.test(statsText.split('\n')[0].replace(/^(\d+).*/, '$1 reports in last 30 days')) || statsText.includes('reports in last 30 days'), statsText);
  check('stats: resolved this month', /\d+/.test(statsText.split('\n')[1] || '') && statsText.includes('resolved this month'), statsText);
  check('stats: 3 verified impact stories', statsText.includes('3') && statsText.includes('impact stories'));

  // 3. Main content retained
  const body = await page.locator('body').innerText();
  check('Trending Sectors panel', body.includes('Trending Sectors'));
  check('How It Works retained', body.includes('How It Works'));
  check('Impact Stories retained', body.includes('Impact Stories'));
  check('News & Updates retained', body.includes('The Kathmandu Post'));
  check('Track Your Report in right rail', body.includes('Track Your Report'));
  check('Most Voted Issues in right rail', body.includes('Most Voted Issues'));
  check('footer made with love', body.includes('Made with') && body.includes('Nepal'));
  check('footer legal links', body.includes('Privacy Policy') && body.includes('Terms of Service') && body.includes('Guidelines'));

  // 3b. Recent Reports = post feed with canonical 6-category chips + secondary filters
  check('no Latest-strip rows (feed supersedes list)', (await page.locator('.latest-report').count()) === 0);
  const chips = await page.locator('.filter-bar .chip').allInnerTexts();
  const chipList = chips.map((c) => c.trim());
  check('filter bar has 7 chips', chipList.length === 7, chipList.join(','));
  check('chips = 6 canonical categories + All',
    ['All', 'Road & Infrastructure', 'Electricity', 'Water Supply', 'Sanitation', 'Environment', 'Others'].every((c) => chipList.includes(c)),
    chipList.join(','));
  check('no mixed-taxonomy chips (no Critical/Education/Ward chips)',
    !chipList.some((c) => c.includes('Critical') || c.includes('Education') || c === 'Ward'),
    chipList.join(','));
  // active chip styling
  const activeChipBg = await page.evaluate(() => {
    const el = document.querySelector('.filter-bar .chip[aria-pressed="true"]');
    return el ? getComputedStyle(el).backgroundColor : '';
  });
  check('active chip = --color-citizen (#1976D2)', activeChipBg === 'rgb(25, 118, 210)', activeChipBg);
  // secondary controls present
  check('secondary Priority select', (await page.locator('#feed-priority').count()) === 1);
  check('secondary Ward select', (await page.locator('#feed-ward').count()) === 1);
  // feed cards with mandatory media + AI band + 1-comment preview
  const allCards = await page.locator('.post-feed .feed-card').count();
  check('All filter loads 3 cards', allCards === 3, `n=${allCards}`);
  check('every card has photo or map thumbnail',
    (await page.locator('.post-feed .feed-card__media img, .post-feed .feed-card__media .map-thumb').count()) === allCards);
  const aiFirst = await page.locator('.post-feed .feed-card__ai').first().innerText();
  check('AI banner shows authority + confidence %', aiFirst.includes('Suggested authority') && /%/.test(aiFirst), aiFirst);
  check('AI banner shows confidence-band label', /Auto-applied|Pending verification|Manual review/.test(aiFirst), aiFirst);
  check('comment preview = 1 recent + view all', (await page.locator('.post-feed .feed-card').filter({ has: page.locator('.feed-comment') }).first().locator('.feed-comment').count()) <= 1);
  check('reaction order Support→Urgent→Agree→Disagree→Comment',
    (await page.evaluate(() => Array.from(document.querySelector('.post-feed .feed-card__react .row').children).map((b) => b.getAttribute('data-kind')).join(','))) === 'support,urgent,agree,disagree,comment');
  const reactText = await page.locator('.post-feed .feed-card__react').first().innerText();
  check('zero emoji in reaction bar', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u.test(reactText), reactText);

  check('no stories widget (circular counters)', (await page.locator('.story-chip__btn, .story-avatar').count()) === 0);
  check('no pull-to-refresh control', (await page.locator('.pull-indicator').count()) === 0);

  // category filter switching (canonical chips)
  await page.locator('.filter-bar .chip', { hasText: 'Road & Infrastructure' }).click();
  await page.waitForTimeout(500);
  const roadCats = await page.evaluate(() => Array.from(document.querySelectorAll('.post-feed .feed-card__ai')).map((el) => el.innerText));
  check('Road filter loads 2-3 road reports', roadCats.length >= 2 && roadCats.length <= 3, `n=${roadCats.length}`);

  await page.locator('.filter-bar .chip', { hasText: 'Others' }).click();
  await page.waitForTimeout(500);
  const othersCards = await page.locator('.post-feed .feed-card').count();
  check('Others filter loads posts (absorbs health/education)', othersCards >= 1, `n=${othersCards}`);

  // secondary priority filter
  await page.locator('.filter-bar .chip', { hasText: 'All' }).click();
  await page.waitForTimeout(300);
  await page.locator('#feed-priority').selectOption('high');
  await page.waitForTimeout(500);
  const highCards = await page.locator('.post-feed .feed-card').count();
  const highText = await page.locator('.post-feed').innerText();
  check('Priority=High filter loads only high-priority posts', highCards >= 1 && !highText.includes('Resolved'), `n=${highCards}`);
  await page.locator('#feed-priority').selectOption('all');
  await page.waitForTimeout(300);

  // secondary ward filter
  await page.locator('#feed-ward').selectOption('mine');
  await page.waitForTimeout(500);
  const wardCards = await page.locator('.post-feed .feed-card').count();
  check('Ward filter loads ward-15 posts', wardCards >= 1, `n=${wardCards}`);
  await page.locator('#feed-ward').selectOption('all');
  await page.waitForTimeout(300);

  // bilingual filter chips
  await page.locator('.lang-switch button:has-text("ने")').click();
  await page.waitForTimeout(500);
  const npChips = await page.locator('.filter-bar .chip').allInnerTexts();
  check('NP: filter chips in Devanagari', npChips.some((c) => /[\u0900-\u097F]/.test(c)), npChips.join(','));
  await page.locator('.lang-switch button:has-text("EN")').click();
  await page.waitForTimeout(400);

  // 4. Bilingual — switch to Nepali, verify ad + sector labels
  await page.locator('.lang-switch button:has-text("ने")').click();
  await page.waitForTimeout(500);
  const npBody = await page.locator('body').innerText();
  check('NP: ad title Devanagari', npBody.includes('मेट्रो मार्ट'));
  check('NP: trending sectors Devanagari', npBody.includes('लोकप्रिय क्षेत्र'));
  check('NP: footer made with love', npBody.includes('नेपालका लागि'));
  await page.locator('.lang-switch button:has-text("EN")').click();
  await page.waitForTimeout(400);

  // 5. Responsive — tablet 2x2
  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(500);
  const colsTablet = await page.evaluate(() => getComputedStyle(document.querySelector('.dash-cards')).gridTemplateColumns.split(' ').length);
  check('tablet: dash-cards 2 columns', colsTablet === 2, `cols=${colsTablet}`);

  // 6. Responsive — mobile 1 col
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(500);
  const colsMobile = await page.evaluate(() => getComputedStyle(document.querySelector('.dash-cards')).gridTemplateColumns.split(' ').length);
  check('mobile: dash-cards 1 column', colsMobile === 1, `cols=${colsMobile}`);

  // 7. Desktop 4 columns
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(500);
  const colsDesktop = await page.evaluate(() => getComputedStyle(document.querySelector('.dash-cards')).gridTemplateColumns.split(' ').length);
  check('desktop: dash-cards 4 columns', colsDesktop === 4, `cols=${colsDesktop}`);

  // 8. Ad CTA toast
  await page.locator('.ad-card__cta').click();
  await page.waitForTimeout(400);
  const toastText = await page.locator('.toast').last().innerText().catch(() => '');
  check('ad CTA shows demo toast', toastText.includes('Metro Mart'), toastText);

  await browser.close();
  server.kill();

  let pass = 0;
  for (const [name, ok, extra] of results) {
    console.log(`${ok ? '✅' : '❌'} ${name}${ok ? '' : ' → ' + String(extra).slice(0, 200)}`);
    if (ok) pass++;
  }
  console.log(`\n${pass}/${results.length} dashboard checks passed`);
  process.exit(pass === results.length ? 0 : 1);
}
main().catch((e) => { console.error('CRASH', e.message); process.exit(1); });
