(() => {
  if (!('IntersectionObserver' in window) || !('animate' in Element.prototype)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const targets = document.querySelectorAll([
    'body:not(.page-home) .hero--intro > div',
    '.section-break > :is(h2, h3, p)',
    '.layout-editorial > :is(h2, h3)',
    '.layout-editorial > .sticky-side > :is(h2, h3, p)',
    '.layout-editorial__body > :is(h2, h3, h4, p)',
    '.timeline-item > :is(h3, h4, p)',
    '.bento-item > :is(h3, h4, p)',
    '.portfolio-grid .card-portfolio__body',
  ].join(', '));

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);

      if (motion.matches) {
        target.animate([
          { opacity: 0.72, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      }
    }
  }, { rootMargin: '0px 0px -4% 0px' });

  targets.forEach(target => observer.observe(target));
})();
