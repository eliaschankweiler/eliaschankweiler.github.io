(() => {
  const hero = document.querySelector('.hero--intro');
  if (!hero) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let framePending = false;
  let previousDepth;

  function updateDepth() {
    framePending = false;
    if (!motion.matches) return;

    const distance = hero.offsetHeight * 0.6;
    const depth = Math.max(0, Math.min(window.scrollY / distance, 1));
    if (depth === previousDepth) return;

    hero.style.setProperty('--hero-depth', depth);
    previousDepth = depth;
  }

  function requestUpdate() {
    if (!motion.matches || framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateDepth);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('pageshow', requestUpdate);
  motion.addEventListener('change', requestUpdate);
  requestUpdate();
})();
