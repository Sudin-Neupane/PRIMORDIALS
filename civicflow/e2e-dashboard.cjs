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
  await page.evaluate(() => localStorage.clear());
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // 1. Top row: ad card (no numbered badge) + 3 highlight cards; no district counters
  check('ad card present (Metro Mart)', (await page.locator('.dash-card--ad').innerText()).includes('Metro Mart'));
  check('ad card has no numbered badge', (await page.evaluate(() => document.querySelectorAll('.dash-card--ad .location-card__badge').length)) === 0);
  check('no district-counter cards', (await page.locator('.location-card').count()) === 0);
  const hlCount = await page.locator('.hl-card').count();
  check('three highlight cards rendered', hlCount === 3, `n=${hlCount}`);
  const hlBadges = await page.locator('.hl-card__badge').allInnerTexts();
  check('cards: Notices / Solved / Alerts', hlBadges.join(',').includes('Notices') && hlBadges.join(',').includes('Solved') && hlBadges.join(',').includes('Alerts'), hlBadges.join(','));
  const hlText = await page.locator('.hl-top').innerText();
  check('cards show live counts', hlText.includes('New Notices') && hlText.includes('Problems Solved') && hlText.includes('Active Alerts'), hlText.slice(0, 160));
  check('no separate View All buttons (whole card is the target)', (await page.locator('.hl-card__viewall').count()) === 0);
  check('each card shows a go affordance', (await page.locator('.hl-card__go').count()) === 3);
  check('each card shows photo background', (await page.locator('.hl-card__bg img').count()) >= 3);
  // demo fallback content is present for Notices & Alerts (labeled Demo asset)
  check('Notices card shows Demo asset pill (fallback content)', (await page.locator('.hl-card--notices .hl-card__demo').count()) === 1);
  check('Alerts card shows Demo asset pill (fallback content)', (await page.locator('.hl-card--alerts .hl-card__demo').count()) === 1);

  // Rotation: Notices rotates after ~10s (independent stagger)
  const noticeTitle1 = await page.locator('.hl-card--notices .hl-card__title').innerText();
  await page.waitForTimeout(10500);
  const noticeTitle2 = await page.locator('.hl-card--notices .hl-card__title').innerText();
  check('Notices card rotates to a different post after 10s', noticeTitle1 !== noticeTitle2, `${noticeTitle1.slice(0,30)} -> ${noticeTitle2.slice(0,30)}`);

  // Hover pause: hover Solved, wait 5s, its title stays put
  const solvedTitle1 = await page.locator('.hl-card--solved .hl-card__title').innerText();
  await page.locator('.hl-card--solved').hover();
  await page.waitForTimeout(5000);
  const solvedTitle2 = await page.locator('.hl-card--solved .hl-card__title').innerText();
  check('hovering Solved pauses only Solved (title unchanged)', solvedTitle1 === solvedTitle2, `${solvedTitle1.slice(0,30)} vs ${solvedTitle2.slice(0,30)}`);
  await page.mouse.move(10, 10); // leave

  // Tap card → navigates to Reports pre-filtered (no bottom sheet anymore)
  await page.evaluate(() => document.querySelector('.hl-card--alerts').click());
  await page.waitForTimeout(1400);
  check('tapping Alerts card navigates to Reports', page.url().includes('/reports?hl=alerts'), page.url());
  check('no bottom sheet on tap (navigation replaces it)', (await page.locator('.hs-sheet').count()) === 0);
  const alertsChip = await page.locator('.chip--hl[aria-pressed="true"]').innerText().catch(() => '');
  check('Alerts chip pre-selected on Reports', alertsChip.includes('Alerts'), alertsChip);
  const alertsStatusRow = await page.locator('.chip-row').filter({ hasText: 'Under Review' }).count();
  check('Status row hidden for Alerts', alertsStatusRow === 0);
  const alertsCards = await page.locator('.report-card, .feed-card').count();
  check('Alerts filter shows alert posts', alertsCards >= 2, `n=${alertsCards}`);
  // Solved → auto-applies Resolved
  await page.goto('http://localhost:4193/reports?hl=solved', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const solvedCards = await page.locator('.feed-card, .report-card').count();
  const solvedPills = await page.locator('.feed-card__head .pill, .report-card .pill').allInnerTexts();
  check('Solved filter shows resolved posts', solvedCards >= 2 && solvedPills.some((p) => p.includes('Resolved')), `n=${solvedCards}`);
  // Notices → status row hidden too
  await page.goto('http://localhost:4193/reports?hl=notices', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const noticesStatusRow = await page.locator('.chip-row').filter({ hasText: 'Under Review' }).count();
  check('Status row hidden for Notices', noticesStatusRow === 0);
  const noticesText = await page.locator('.main-content').innerText();
  check('Notices filter shows official notices', noticesText.includes('Kathmandu Metropolitan City') || noticesText.includes('maintenance'), noticesText.slice(0, 120));
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);

  // Ad card → popup modal (Advertisement label, external CTA in new tab, close preserves scroll)
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(300);
  const scrollAd = await page.evaluate(() => window.scrollY);
  await page.evaluate(() => document.querySelector('.dash-card--ad').click());
  await page.waitForTimeout(600);
  const adModal = await page.locator('.ad-modal').count();
  check('ad card opens modal', adModal === 1);
  const adModalText = await page.locator('.ad-modal').innerText();
  check('modal is labeled Advertisement', /advertisement/i.test(adModalText), adModalText.slice(0, 60));
  check('poster creative shown (no duplicate coded text)', (await page.locator('.ad-modal__poster img').count()) === 1 && !adModalText.includes('Offer valid for 4 days only'), adModalText.slice(0, 140));
  const ctaTarget = await page.locator('.ad-modal__poster').getAttribute('target');
  check('poster (whole creative) opens in a new tab', ctaTarget === '_blank');
  const posterRatio = await page.evaluate(() => {
    const img = document.querySelector('.ad-modal__poster img');
    return Math.abs(img.naturalWidth / img.naturalHeight - 1024 / 1536) < 0.05;
  });
  check('poster keeps its aspect ratio (no crop/squish)', posterRatio);
  const scrollDuringAd = await page.evaluate(() => window.scrollY);
  check('scroll preserved while ad modal open', Math.abs(scrollDuringAd - scrollAd) < 30, `${scrollAd} -> ${scrollDuringAd}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check('Escape closes ad modal', (await page.locator('.ad-modal').count()) === 0);
  const scrollAfterAd = await page.evaluate(() => window.scrollY);
  check('scroll restored after ad modal close', Math.abs(scrollAfterAd - scrollAd) < 30, `${scrollAd} -> ${scrollAfterAd}`);

  check('no console/page errors', issues.length === 0, issues.join(' | '));

  // 2. Search & stats
  // single nav-bar search only (Home search bar removed)
  check('Home has no second search bar', (await page.locator('.main-content .dash-search').count()) === 0);
  check('nav global search present', (await page.locator('.top-header .global-search input').count()) === 1);

  // Google-style search: type → grouped dropdown (reports + people)
  await page.locator('#global-search').fill('kalanki');
  await page.waitForTimeout(500);
  const gsText = await page.locator('.gs-panel').innerText().catch(() => '');
  check('nav search shows live dropdown results', gsText.includes('Kalanki'), gsText.slice(0, 120));
  check('dropdown highlights the match', (await page.locator('.gs-panel .search-hl').count()) >= 1);
  // click a report result → report detail
  await page.locator('.gs-item').first().click();
  await page.waitForTimeout(1200);
  check('clicking a search result opens the report detail', page.url().includes('/reports/'), page.url());
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  // person search
  await page.locator('#global-search').fill('Sita');
  await page.waitForTimeout(500);
  const gsPeople = await page.locator('.gs-panel').innerText().catch(() => '');
  check('search finds people (Sita Gurung)', gsPeople.includes('Sita Gurung'), gsPeople.slice(0, 120));
  // Enter → see all results on Reports page
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  check('Enter navigates to filtered reports', page.url().includes('/reports?q='), page.url());
  const repBody = await page.locator('.main-content').innerText();
  check('reports page shows results for query', repBody.includes('Sita'), repBody.slice(0, 120));
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const statsText = await page.locator('.dash-stats').innerText();
  check('stats: reports in last 30 days', /^\d+ reports in last 30 days$/.test(statsText.split('\n')[0].replace(/^(\d+).*/, '$1 reports in last 30 days')) || statsText.includes('reports in last 30 days'), statsText);
  check('stats: resolved this month', /\d+/.test(statsText.split('\n')[1] || '') && statsText.includes('resolved this month'), statsText);
  check('stats: 3 verified impact stories', statsText.includes('3') && statsText.includes('impact stories'));

  // 3. Main content retained
  const body = await page.locator('body').innerText();
  check('Trending Sectors panel', body.includes('Trending Sectors'));
  // Home cleanup: How It Works + Impact preview moved off Home
  check('Home no longer shows How It Works panel', !body.includes('How It Works'));
  check('Home main content has no Impact Stories preview cards', (await page.locator('.main-content .impact-card').count()) === 0);
  check('Home has no hero banner (Report it. Track it.)', !body.includes('Report it. Track it. Fix it together.'));
  check('floating CTA present', (await page.locator('.fab-raise').count()) === 1);
  const inlineRaise = await page.locator('.main-content a:has-text("Raise Your Voice"), .main-content button:has-text("Raise Your Voice")').count();
  check('no inline Raise Your Voice in main content (floating CTA only)', inlineRaise === 0, `inline=${inlineRaise}`);

  // How It Works relocated to About (identical 5 steps)
  await page.goto('http://localhost:4193/about', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const aboutText = await page.locator('body').innerText();
  check('About page shows How It Works', aboutText.includes('How It Works'));
  const howSteps = await page.locator('.how-step').count();
  check('How It Works keeps all 5 steps', howSteps === 5, `steps=${howSteps}`);
  const stepWords = ['Report', 'Verify', 'Route', 'Resolve', 'Impact'];
  check('How It Works steps in order', stepWords.every((w) => aboutText.includes(w)), stepWords.join(','));
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const mainText = await page.locator('.main-content').innerText();
  check('Home no longer shows News & Updates panel', !mainText.includes('News & Updates') && (await page.locator('.main-content .news-card').count()) === 0, mainText.slice(0, 120));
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

  // ── Home photos + single-component check ──
  check('every Home card shows a photo (img or map-thumb)', (await page.locator('.post-feed .feed-card__media img, .post-feed .feed-card__media .map-thumb').count()) >= 3);
  check('Home cards show category tag', (await page.locator('.post-feed .feed-card__cat .pill').count()) >= 3);
  check('Home cards show small map chip', (await page.locator('.post-feed .feed-card__mapchip').count()) >= 3);
  check('Home cards use the same .feed-card component as Reports', await page.evaluate(() => {
    const h = document.querySelector('.post-feed .feed-card')?.className || '';
    return h.includes('report-card') && h.includes('feed-card');
  }));

  // ── Infinite scroll: no Load More, grows as you scroll the container ──
  const initialCards = await page.locator('.post-feed .feed-card').count();
  check('feed starts with 3 cards (infinite scroll initial batch)', initialCards === 3, `n=${initialCards}`);
  check('no Load More button in feed', (await page.locator('.post-feed button:has-text("Load more"), .post-feed button:has-text("थप लोड")').count()) === 0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  const grown = await page.locator('.post-feed .feed-card').count();
  check('infinite scroll grows feed past first batch (page scroll)', grown > initialCards, `${initialCards} -> ${grown}`);
  // scroll all the way to the bottom repeatedly → all 21 posts reachable
  for (let i = 0; i < 6; i++) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
  }
  const allReachable = await page.locator('.post-feed .feed-card').count();
  check('all posts reachable by scrolling (facebook-style)', allReachable >= 18, `n=${allReachable}`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);


  // ── ⋯ menu: guest → login prompt ──
  await page.goto('http://localhost:4193/login', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.removeItem('civicflow.session.v1'));
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.locator('.post-feed .feed-card__head .card-menu button').first().click();
  await page.waitForTimeout(400);
  const guestMenu = await page.locator('.card-menu__pop').innerText().catch(() => '');
  check('guest ⋯ menu prompts login', guestMenu.includes('Log in'), guestMenu.slice(0, 80));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // demo citizen login
  await page.goto('http://localhost:4193/login', { waitUntil: 'networkidle' });
  await page.locator('button:has-text("demo citizen")').click();
  await page.waitForURL('http://localhost:4193/');
  await page.waitForTimeout(900);

  // own post (Sisdole = own + status new → Edit ENABLED) and other post (ward-15 streetlight → Report only)
  await page.locator('.post-feed .feed-card', { hasText: 'Sisdole' }).first().locator('.card-menu button').click();
  await page.waitForTimeout(400);
  const ownMenu = await page.locator('.card-menu__pop').innerText().catch(() => '');
  check('own post menu shows Edit + Add update + Delete', ownMenu.includes('Edit') && ownMenu.includes('Delete') && ownMenu.includes('Add comment'), ownMenu.slice(0, 100));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  await page.locator('.post-feed .feed-card', { hasText: 'health post' }).first().locator('.card-menu button').click();
  await page.waitForTimeout(400);
  const otherMenu = await page.locator('.card-menu__pop').innerText().catch(() => '');
  check('other user post menu shows Report only', otherMenu.includes('Report') && !otherMenu.includes('Delete'), otherMenu.slice(0, 80));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // ── Edit own NEW post (Sisdole) → reclassify + edited label ──
  await page.locator('.post-feed .feed-card', { hasText: 'Sisdole' }).first().locator('.card-menu button').click();
  await page.waitForTimeout(300);
  await page.locator('.card-menu__pop button:has-text("Edit")').click();
  await page.waitForTimeout(400);
  await page.locator('#edit-title-CF-1036').fill('Landfill overflow at Sisdole — updated by citizen after rain');
  await page.locator('.modal .btn--primary').click();
  await page.waitForSelector('.feed-card__title:has-text("updated by citizen after rain")', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  const editedBody = await page.locator('.post-feed').innerText();
  check('edited card shows "edited" label', editedBody.includes('edited'), editedBody.slice(0, 200));
  check('edited card shows new title', editedBody.includes('updated by citizen after rain'), editedBody.slice(0, 200));

  // ── Report (flag) another post → routes into existing gov queue ──
  await page.locator('.post-feed .feed-card', { hasText: 'health post' }).first().locator('.card-menu button').click();
  await page.waitForTimeout(300);
  await page.locator('.card-menu__pop button:has-text("Report")').click();
  await page.waitForTimeout(400);
  await page.locator('#report-reason-CF-1062').selectOption('misinformation');
  await page.locator('.modal .btn--danger').click();
  await page.waitForTimeout(1200);
  await page.goto('http://localhost:4193/login', { waitUntil: 'networkidle' });
  await page.locator('button:has-text("government official")').click();
  await page.waitForURL('http://localhost:4193/gov');
  await page.goto('http://localhost:4193/gov/queue', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const queueText = await page.locator('tbody').innerText().catch(() => '');
  check('flag routes into existing gov queue', queueText.includes('flagged') || queueText.includes('CF-1062'), queueText.slice(0, 120));

  // ── Delete own post → confirm modal → hidden from feed, kept in gov queue (soft delete) ──
  await page.goto('http://localhost:4193/login', { waitUntil: 'networkidle' });
  await page.locator('button:has-text("demo citizen")').click();
  await page.waitForURL('http://localhost:4193/');
  await page.waitForTimeout(800);
  await page.locator('.post-feed .feed-card', { hasText: 'Sisdole' }).first().locator('.card-menu button').click();
  await page.waitForTimeout(300);
  await page.locator('.card-menu__pop button:has-text("Delete")').click();
  await page.waitForTimeout(400);
  const delModal = await page.locator('.modal:has-text("Delete this report?")').count();
  check('delete shows confirmation modal', delModal === 1);
  await page.locator('.modal .btn--danger').click();
  await page.waitForTimeout(1200);
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const feedAfterDelete = await page.locator('.post-feed').innerText();
  check('deleted report hidden from public feed', !feedAfterDelete.includes('updated by citizen after rain'), feedAfterDelete.slice(0, 200));
  await page.goto('http://localhost:4193/login', { waitUntil: 'networkidle' });
  await page.locator('button:has-text("government official")').click();
  await page.waitForURL('http://localhost:4193/gov');
  await page.goto('http://localhost:4193/gov/queue', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const queueText2 = await page.locator('tbody').innerText().catch(() => '');
  check('soft-deleted report retained in gov queue (audit)', queueText2.includes('Deleted'), 'soft delete retained');
  await page.goto('http://localhost:4193/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);

  // ── Pull-to-refresh + New Reports toast ──
  check('pull indicator element present', (await page.locator('.feed-pull').count()) === 1);
  check('no "Demo asset" label on feed cards', !(await page.locator('.post-feed').innerText()).includes('Demo asset'));
  // scroll feed down, then demo-publish a new report → toast appears
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__civicFlowDemo.publishReport());
  await page.waitForTimeout(1800);
  const toastShown = await page.locator('.new-reports-toast').count();
  check('New Reports toast appears when scrolled', toastShown === 1);
  await page.locator('.new-reports-toast').click();
  await page.waitForTimeout(1600);
  const scrollTopAfterToast = await page.evaluate(() => window.scrollY);
  check('toast tap scrolls page to top', scrollTopAfterToast < 160, `scrollY=${scrollTopAfterToast}`);
  const firstTitle = await page.locator('.post-feed .feed-card__title').first().innerText().catch(() => '');
  check('newest published report is first after toast', /Baneshwor|tanker|flickering/i.test(firstTitle), firstTitle);
  // pull-to-refresh drag at the top of the page
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const y0 = await page.evaluate(() => document.querySelector('.post-feed').getBoundingClientRect().top);
  await page.mouse.move(400, Math.max(10, y0));
  await page.mouse.down();
  await page.mouse.move(400, Math.max(10, y0) + 130, { steps: 6 });
  await page.waitForTimeout(200);
  const pulling = await page.evaluate(() => {
    const el = document.querySelector('.feed-pull');
    return !!el && (el.getAttribute('style') || '').includes('translateY');
  });
  check('pull indicator moves on drag', pulling);
  await page.mouse.up();
  await page.waitForTimeout(1600);
  check('refresh completes (spinner cleared)', (await page.locator('.feed-pull.is-refreshing').count()) === 0);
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
  const colsTablet = await page.evaluate(() => getComputedStyle(document.querySelector('.hl-top')).gridTemplateColumns.split(' ').length);
  check('tablet: top row 2 columns (2x2)', colsTablet === 2, `cols=${colsTablet}`);

  // 6. Responsive — mobile 1 col
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(500);
  const colsMobile = await page.evaluate(() => getComputedStyle(document.querySelector('.hl-top')).gridTemplateColumns.split(' ').length);
  check('mobile: top row 1 column', colsMobile === 1, `cols=${colsMobile}`);

  // 7. Desktop 4 columns
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(500);
  const colsDesktop = await page.evaluate(() => getComputedStyle(document.querySelector('.hl-top')).gridTemplateColumns.split(' ').length);
  check('desktop: top row 4 columns (ad + 3 highlights)', colsDesktop === 4, `cols=${colsDesktop}`);

  // 8. Ad CTA opens the modal
  await page.locator('.ad-card__cta').click();
  await page.waitForTimeout(500);
  check('ad CTA opens the ad modal', (await page.locator('.ad-modal').count()) === 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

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
