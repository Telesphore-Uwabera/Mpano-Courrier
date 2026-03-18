// Inject shared navbar/footer into every page.
// Keeps all pages consistent with the home page layout.

(function () {
  async function fetchText(url) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
    return await res.text();
  }

  function replaceFirst(selector, html) {
    const el = document.querySelector(selector);
    if (!el) return false;
    el.outerHTML = html;
    return true;
  }

  function upsertFooter(html) {
    const existing = document.querySelector('footer');
    if (existing) {
      existing.outerHTML = html;
      return;
    }
    document.body.insertAdjacentHTML('beforeend', html);
  }

  async function init() {
    try {
      const [navbarHtml, footerHtml] = await Promise.all([
        fetchText('partials/navbar.html'),
        fetchText('partials/footer.html'),
      ]);

      // Mark page so CSS can offset content below fixed navbar.
      document.body.classList.add('has-home-navbar');

      // Replace any existing navbar variant (Bootstrap header/nav) with home navbar.
      // Try in order of specificity.
      const replacedNav =
        replaceFirst('nav#navbar', navbarHtml) ||
        replaceFirst('header.navbar', navbarHtml) ||
        replaceFirst('nav.navbar', navbarHtml);

      if (!replacedNav) {
        document.body.insertAdjacentHTML('afterbegin', navbarHtml);
      }

      // Remove legacy contact info bars on subpages.
      document.querySelectorAll('.contact-info-bar').forEach(el => el.remove());

      // Replace/append footer with home footer.
      upsertFooter(footerHtml);

      // Notify scripts that shared UI is ready (navbar/footer injected).
      document.dispatchEvent(new CustomEvent('mpano:includes:loaded'));
    } catch (e) {
      // Fail silently to avoid breaking pages if fetch fails.
      // eslint-disable-next-line no-console
      console.warn('[mpano] include injection failed', e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

