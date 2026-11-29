(() => {
  const track = document.querySelector('.hero-scroll');
  const hero = track?.querySelector('.hero--logo');
  if (!hero) return;
  track.classList.add('is-depth-active');

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let framePending = false;
  let previousDepth;

  function updateDepth() {
    framePending = false;
    if (!motion.matches) return;

    const distance = hero.offsetHeight * 0.85;
    const depth = distance > 0 ? Math.max(0, Math.min(-track.getBoundingClientRect().top / distance, 1)) : 0;
    if (depth === previousDepth) return;

    track.style.setProperty('--hero-depth', depth);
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
