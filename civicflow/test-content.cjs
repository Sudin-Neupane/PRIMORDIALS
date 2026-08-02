/**
 * Content smoke test — asserts real text renders (no undefined leaks), the
 * EN↔NP toggle flips the UI, and key pages contain their headings.
 */
const { JSDOM, VirtualConsole } = require('jsdom');
const { spawn } = require('child_process');

const PORT = 4188;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function domErrorCapture() {
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('error', (m) => errors.push(String(m)));
  return { vc, errors };
}

async function load(route) {
  const { vc, errors } = domErrorCapture();
  const dom = await JSDOM.fromURL(`http://localhost:${PORT}${route}`, {
    resources: 'usable', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  });
  dom.window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  dom.window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
  dom.window.cancelAnimationFrame = (id) => clearTimeout(id);
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  dom.window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  await sleep(4200);
  return { dom, errors };
}

async function main() {
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  await sleep(2500);
  const results = [];
  try {
    // ── Dashboard content ──
    {
      const { dom, errors } = await load('/');
      const text = dom.window.document.body.textContent || '';
      results.push(['dashboard shows brand', text.includes('CivicFlow'), text.includes('CivicFlow')]);
      results.push(['dashboard hero present', text.includes('Report it. Track it. Fix it together.'), 'hero copy']);
      results.push(['dashboard report card title', text.includes('Kalanki'), text.includes('Kalanki')]);
      results.push(['dashboard description renders', text.includes('pothole') || text.includes('damaging vehicles'), 'desc']);
      results.push(['news seed present', text.includes('The Kathmandu Post'), 'news']);
      results.push(['no undefined leaks', !text.includes('undefined') && !text.includes('NaN'), 'clean']);
      results.push(['no console errors', errors.length === 0, errors.slice(0, 2)]);
      dom.window.close();
    }
    // ── NP toggle ──
    {
      const { dom, errors } = await load('/');
      const btn = Array.from(dom.window.document.querySelectorAll('.lang-switch button')).find((b) => b.textContent.includes('ने'));
      if (btn) btn.click();
      await sleep(1200);
      const text = dom.window.document.body.textContent || '';
      results.push(['NP mode renders Devanagari', /[\u0900-\u097F]/.test(text), 'devanagari glyphs']);
      results.push(['NP tagline', text.includes('राम्रो'), 'np tagline']);
      dom.window.close();
    }
    // ── Wizard step 1 → 2 navigation ──
    {
      const { dom, errors } = await load('/report/new/type');
      const cards = Array.from(dom.window.document.querySelectorAll('.type-card'));
      results.push(['wizard has 6 category cards', cards.length === 6, `found ${cards.length}`]);
      if (cards.length === 6) {
        cards[0].click();
        await sleep(1400);
        const href = dom.window.location.href;
        results.push(['category click navigates to describe', href.includes('/report/new/describe'), href]);
      }
      dom.window.close();
    }
    // ── Gov pages content ──
    {
      const { dom, errors } = await load('/gov');
      const text = dom.window.document.body.textContent || '';
      results.push(['gov shell renders', text.includes('Government') || text.includes('Official'), 'gov']);
      dom.window.close();
    }
    // ── Auth pages ──
    {
      const { dom, errors } = await load('/login');
      const text = dom.window.document.body.textContent || '';
      results.push(['login page renders', text.includes('Welcome back'), 'login']);
      const demoBtn = Array.from(dom.window.document.querySelectorAll('button')).find((b) => b.textContent.includes('demo citizen'));
      if (demoBtn) {
        demoBtn.click();
        await sleep(1400);
        results.push(['demo citizen login navigates home', dom.window.location.pathname === '/', dom.window.location.pathname]);
      }
      dom.window.close();
    }
    // ── Profile badges tab ──
    {
      const { dom, errors } = await load('/profile');
      const text = dom.window.document.body.textContent || '';
      const tab = Array.from(dom.window.document.querySelectorAll('.tab-btn')).find((b) => b.textContent.includes('Badges'));
      if (tab) { tab.click(); await sleep(800); }
      const text2 = dom.window.document.body.textContent || '';
      results.push(['profile badges tab shows NCRS', text2.includes('National Civic Reputation Score'), 'ncrs']);
      results.push(['profile badges show gallery', text2.includes('Nation Builder'), 'badge']);
      dom.window.close();
    }
  } finally {
    server.kill();
  }

  let pass = 0;
  for (const [name, ok, extra] of results) {
    console.log(`${ok ? '✅' : '❌'} ${name}${ok ? '' : ' → ' + JSON.stringify(extra)}`);
    if (ok) pass++;
  }
  console.log(`\n${pass}/${results.length} content checks passed`);
  process.exit(pass === results.length ? 0 : 1);
}

main().catch((e) => { console.error('CRASH', e); process.exit(1); });
