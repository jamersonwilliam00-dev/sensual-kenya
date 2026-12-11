/**
 * Notices when a newer version of the site has been published while a tab was
 * open. App then loads the next page fresh instead of switching inside the old
 * version, so nobody keeps using an old copy. The cart is kept (it lives in
 * the browser's storage).
 */

const CHECK_EVERY_MS = 5 * 60 * 1000;
const SCRIPT = /\/assets\/index-[\w-]+\.js/;

let lastCheck = Date.now();
let newVersionReady = false;

function runningScript(): string | null {
  const tag = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]');
  return tag ? new URL(tag.src).pathname : null;
}

async function checkForUpdate() {
  const current = runningScript();
  if (!current || newVersionReady) return;
  lastCheck = Date.now();
  try {
    const res = await fetch('/', { cache: 'no-store' });
    const latest = (await res.text()).match(SCRIPT)?.[0];
    if (latest && latest !== current) newVersionReady = true;
  } catch {
    // Offline or blocked: try again later
  }
}

/** Starts checking now and then, and whenever the visitor comes back to the tab. */
let watching = false;

export function watchForUpdates() {
  if (watching) return;
  watching = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastCheck > CHECK_EVERY_MS) checkForUpdate();
  });
  window.setInterval(() => {
    if (document.visibilityState === 'visible') checkForUpdate();
  }, CHECK_EVERY_MS);
}

/** True when the next page should be loaded fresh to pick up the newer version. */
export function shouldReloadForUpdate() {
  return newVersionReady;
}
