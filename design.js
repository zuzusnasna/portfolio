/* Light/dark toggle and the following ring cursor. The initial theme is set by an inline script in <head>. */
(function () {
  const root = document.documentElement;
  const THEME_KEY = 'portfolio-theme';
  const CURSOR_EASE = 0.18;

  function setTheme(theme, remember) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    if (remember) {
      try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked: the choice lasts for this page only */ }
    }
    const btn = document.querySelector('.d-theme-toggle');
    if (!btn) return;
    const dark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
    btn.title = btn.getAttribute('aria-label');
    btn.textContent = dark ? '☀' : '☾';
  }

  function setupThemeToggle() {
    const nav = document.querySelector('.site-header nav');
    if (!nav) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'd-theme-toggle';
    nav.appendChild(btn);
    btn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true));
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  }

  function setupCursor() {
    if (!root.hasAttribute('data-cursor') || !matchMedia('(hover: hover)').matches) return;
    const ring = document.createElement('div');
    const dot = document.createElement('div');
    ring.className = 'd-cursor';
    dot.className = 'd-cursor d-cursor-dot';
    document.body.append(ring, dot);
    let x = -100, y = -100, rx = x, ry = y;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      ring.classList.toggle('is-hover', !!(e.target.closest && e.target.closest('a,button')));
    }, { passive: true });
    (function loop() {
      rx += (x - rx) * CURSOR_EASE;
      ry += (y - ry) * CURSOR_EASE;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();
  }

  function init() {
    setupThemeToggle();
    setupCursor();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
