/* Motion layer for the portfolio. Load after script.js. Respects prefers-reduced-motion. */
(function () {
  const FEATURES = ['m-progress', 'm-hero', 'm-reveal', 'm-project', 'm-spotlight', 'm-marquee'];
  const MARQUEE_ITEMS = ['JAVA 21', 'SPRING BOOT', 'JPA', 'POSTGRESQL', 'MYSQL', 'REDIS', 'WEBSOCKET · STOMP', 'REACT', 'TYPESCRIPT', 'MEDIAPIPE', 'DOCKER', 'NGINX', 'GITHUB ACTIONS', 'AWS', 'K6'];
  const TYPE_SPEED_MS = 38;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const enabled = new Set(FEATURES);
  const saved = sessionStorage.getItem('motion-off');
  if (saved) saved.split(',').filter(Boolean).forEach(f => enabled.delete(f));
  FEATURES.forEach(f => root.classList.toggle(f, enabled.has(f)));

  function setupProgress() {
    const bar = document.createElement('div');
    bar.className = 'm-progress-bar';
    document.body.appendChild(bar);
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  function setupHero() {
    const hero = document.querySelector('.hero');
    const h1 = hero && hero.querySelector('h1');
    if (!hero || !h1) return;
    const parts = h1.innerHTML.split(/<br\s*\/?>/i);
    h1.innerHTML = parts.map((html, i) => '<span class="m-line" style="--i:' + i + '"><span>' + html + '</span></span>').join('');

    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    const prompt = hero.querySelector('.terminal-prompt');
    const steps = [...hero.querySelectorAll('.terminal-name, .terminal-line, .terminal-tags, .terminal-evidence')];
    if (!prompt) return;
    const text = prompt.textContent;
    const caret = document.createElement('i');
    caret.className = 'm-caret';
    prompt.textContent = '';
    prompt.appendChild(caret);
    let n = 0;
    setTimeout(function type() {
      if (n < text.length) {
        caret.before(text[n++]);
        setTimeout(type, TYPE_SPEED_MS);
        return;
      }
      steps.forEach((el, i) => setTimeout(() => el.classList.add('m-shown'), 120 + i * 130));
      const evidence = hero.querySelector('.terminal-evidence strong');
      if (evidence) setTimeout(() => countUp(evidence), 120 + steps.length * 130);
    }, 650);
  }

  function countUp(el) {
    const match = el.textContent.match(/(\d[\d,]*)(\s*%)/);
    if (!match) return;
    const target = Number(match[1].replace(/,/g, ''));
    const [before, after] = el.textContent.split(match[0]);
    const start = performance.now();
    const DURATION_MS = 1100;
    el.classList.add('m-count');
    (function frame(now) {
      const t = Math.min(1, (now - start) / DURATION_MS);
      const value = Math.round(target * (1 - Math.pow(1 - t, 3)));
      el.textContent = before + value + match[2] + after;
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  function setupReveal() {
    const groups = [
      '.section-label', '.about-grid h2', '.lead', '.principles article', '.stack-heading', '.stack-row',
      '.method h2', '.method-list > div', '.github-heading', '.github-overview', '.contribution-panel',
      '.contact h2', '.contact-links', '.projects-layout'
    ];
    const targets = document.querySelectorAll(groups.join(','));
    const siblingIndex = new Map();
    targets.forEach(el => {
      const key = el.parentElement;
      const i = siblingIndex.get(key) || 0;
      siblingIndex.set(key, i + 1);
      el.classList.add('m-rv');
      el.style.setProperty('--d', Math.min(i, 6));
    });
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('m-in');
      io.unobserve(entry.target);
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    targets.forEach(el => io.observe(el));
  }

  function setupProject() {
    const switcher = document.querySelector('#projectSwitcher');
    const detail = document.querySelector('#projectDetail');
    if (!switcher || !detail) return;
    const marker = document.createElement('span');
    marker.className = 'm-tab-marker';
    switcher.prepend(marker);
    const moveMarker = () => {
      const active = switcher.querySelector('.project-tab.active');
      if (!active) return;
      marker.style.height = active.offsetHeight + 'px';
      marker.style.transform = 'translateY(' + active.offsetTop + 'px)';
    };
    const stagger = () => {
      detail.classList.remove('m-enter');
      const card = detail.querySelector('.project-card');
      if (!card) return;
      [...card.children].forEach((el, i) => el.style.setProperty('--d', i));
      ['.arch-node', '.flow-step', '.sequence-item'].forEach(sel =>
        detail.querySelectorAll(sel).forEach((el, i) => el.style.setProperty('--d', i)));
      void detail.offsetWidth;
      detail.classList.add('m-enter');
      moveMarker();
    };
    new MutationObserver(stagger).observe(detail, { childList: true });
    addEventListener('resize', moveMarker);
    stagger();
  }

  function setupSpotlight() {
    document.addEventListener('pointermove', e => {
      const card = e.target.closest && e.target.closest('.project-card, .principles article, .method-list > div');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--sy', (e.clientY - r.top) + 'px');
      }
    }, { passive: true });
    const term = document.querySelector('.hero-terminal');
    if (!term) return;
    const MAX_TILT_DEG = 4;
    term.addEventListener('pointermove', e => {
      if (!root.classList.contains('m-spotlight')) return;
      const r = term.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      term.style.transform = 'perspective(900px) rotateY(' + (x * MAX_TILT_DEG) + 'deg) rotateX(' + (-y * MAX_TILT_DEG) + 'deg)';
    });
    term.addEventListener('pointerleave', () => { term.style.transform = ''; });
  }

  function setupMarquee() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const band = document.createElement('div');
    band.className = 'm-band';
    band.setAttribute('aria-hidden', 'true');
    const items = MARQUEE_ITEMS.map(t => '<span>' + t + '</span>').join('');
    band.innerHTML = '<div class="m-band-track">' + items + items + '</div>';
    hero.after(band);
  }

  function setupPanel() {
    if (!document.body.hasAttribute('data-motion-preview')) return;
    const labels = { 'm-progress': '스크롤 진행 바', 'm-hero': '히어로 등장·타이핑', 'm-reveal': '스크롤 등장', 'm-project': '프로젝트 전환·흐름선', 'm-spotlight': '커서 조명·기울기', 'm-marquee': '기술 스택 띠' };
    const panel = document.createElement('div');
    panel.className = 'm-panel';
    panel.innerHTML = '<b>MOTION 시안 ▾</b>' + FEATURES.map(f =>
      '<label><input type="checkbox" data-f="' + f + '"' + (enabled.has(f) ? ' checked' : '') + '>' + labels[f] + '</label>').join('') +
      '<button type="button">처음부터 다시 보기 ↻</button>';
    panel.querySelector('b').addEventListener('click', () => panel.classList.toggle('m-min'));
    panel.addEventListener('change', e => {
      const f = e.target.dataset.f;
      if (!f) return;
      root.classList.toggle(f, e.target.checked);
      const off = FEATURES.filter(x => !root.classList.contains(x));
      sessionStorage.setItem('motion-off', off.join(','));
    });
    panel.querySelector('button').addEventListener('click', () => { scrollTo(0, 0); location.reload(); });
    document.body.appendChild(panel);
  }

  function init() {
    setupPanel();
    if (reduced) return;
    setupProgress();
    setupHero();
    setupMarquee();
    setupReveal();
    setupProject();
    setupSpotlight();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
