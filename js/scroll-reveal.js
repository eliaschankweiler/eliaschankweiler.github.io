(() => {
  if (!('IntersectionObserver' in window)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const targets = document.querySelectorAll(
    '.layout-editorial > h2, .layout-editorial > .sticky-side > h2, .layout-editorial > .layout-editorial__body'
  );

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);

      if (motion.matches) {
        target.animate([
          { opacity: 0.55, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      }
    }
  }, { threshold: 0.15 });

  targets.forEach(target => observer.observe(target));
})();
