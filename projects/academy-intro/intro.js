(() => {
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: light)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const box = document.querySelector('.in-box');
  const bar = document.querySelector('.in-bar span');
  const percent = document.querySelector('.in-pct');
  const replay = document.querySelector('.in-replay');
  let frame;

  let host;
  try {
    if (window.parent !== window) host = window.parent.document.documentElement;
  } catch {
    // Use the device preference when embedded from another origin.
  }

  function syncTheme() {
    const theme = host?.dataset.theme;
    root.dataset.theme = theme === 'light' || theme === 'dark' ? theme : systemTheme.matches ? 'light' : 'dark';
  }
  syncTheme();
  if (host) new MutationObserver(syncTheme).observe(host, { attributes: true, attributeFilter: ['data-theme'] });
  systemTheme.addEventListener('change', syncTheme);

  function paint(progress) {
    bar.style.transform = `scaleX(${progress})`;
    percent.textContent = `${Math.round(progress * 100)}%`;
  }

  function play() {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches) return;
    box.classList.remove('is-playing');
    // Restart the original entrance animation when the viewer clicks Replay.
    void box.offsetWidth;
    box.classList.add('is-playing');
    paint(0);
    let start;
    function tick(now) {
      start ??= now;
      const elapsed = now - start;
      // Replay the login splash timing without loading the Academy application.
      const progress = elapsed >= 1400 ? 1 : Math.min(.9, elapsed / 1100 * .9);
      paint(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  replay.hidden = false;
  replay.addEventListener('click', play);
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    cancelAnimationFrame(frame);
    box.classList.remove('is-playing');
    paint(1);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      play();
    });
    observer.observe(box);
  } else play();
})();
