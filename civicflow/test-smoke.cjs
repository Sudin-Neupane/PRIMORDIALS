/**
 * Headless smoke test — loads the built app in jsdom and navigates key routes,
 * reporting any uncaught errors. Run after `npm run build` + `npm run preview`.
 */
const { JSDOM, VirtualConsole } = require('jsdom');
const { spawn } = require('child_process');

const PREVIEW_PORT = 4187;
const routes = ['/', '/reports', '/reports/CF-1042', '/report/new/type', '/report/new/describe', '/report/new/location', '/report/new/review', '/my-reports', '/analytics', '/impact', '/help', '/medical', '/profile', '/news', '/about', '/login', '/signup', '/verify-pending', '/gov', '/gov/queue', '/gov/impact-approval'];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const server = spawn('npx', ['vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort'], { stdio: 'ignore' });
  await sleep(2500);

  const failures = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('error', (msg) => failures.push('console.error: ' + String(msg).slice(0, 300)));

  try {
    for (const route of routes) {
      failures.length = 0;
      const dom = await JSDOM.fromURL(`http://localhost:${PREVIEW_PORT}${route}`, {
        resources: 'usable',
        runScripts: 'dangerously',
        pretendToBeVisual: true,
        virtualConsole,
      });
      // polyfills jsdom lacks
      dom.window.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
      dom.window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
      dom.window.cancelAnimationFrame = (id) => clearTimeout(id);
      dom.window.HTMLElement.prototype.scrollIntoView = () => {};
      dom.window.HTMLElement.prototype.scrollTo = () => {};
      dom.window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });

      await sleep(4500);

      // Click through a couple of interactions on the home page
      if (route === '/') {
        const links = Array.from(dom.window.document.querySelectorAll('a'));
        const targets = ['Raise Your Voice', 'My Reports'];
        for (const t of targets) {
          const a = links.find((l) => l.textContent.includes(t));
          if (a) {
            a.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }));
            await sleep(1500);
          }
        }
      }

      const errors = failures.filter(Boolean);
      const status = errors.length ? '❌ ERRORS' : '✅ ok';
      console.log(`${status.padEnd(9)} ${route}${errors.length ? ' -> ' + errors.slice(0, 2).join(' | ') : ''}`);
      dom.window.close();
    }
  } finally {
    server.kill();
  }
}

main().catch((e) => {
  console.error('SMOKE TEST CRASHED:', e.message);
  process.exit(1);
});
