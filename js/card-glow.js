const navigation = document.querySelector('.site-nav');

if (navigation) {
  let lastScrollY = window.scrollY;
  const hiddenClass = 'site-nav--hidden';
  const revealNavigation = () => navigation.classList.remove(hiddenClass);

  window.addEventListener('scroll', () => {
    const scrollY = Math.max(0, window.scrollY);

    if (scrollY !== lastScrollY) {
      const shouldHide = scrollY > lastScrollY &&
        scrollY > 100 &&
        !navigation.matches(':focus-within');
      navigation.classList.toggle(hiddenClass, shouldHide);
      lastScrollY = scrollY;
    }
  }, { passive: true });

  navigation.addEventListener('focusin', revealNavigation);

  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && event.clientY <= 32) {
      revealNavigation();
    }
  }, { passive: true });
}

// Spotlight Effekt beibehalten
document.querySelectorAll('.card-portfolio, .btn-primary').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

(() => {
  const root = document.documentElement;
  const cursor = document.createElement('div');
  const label = document.createElement('span');
  cursor.className = 'custom-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  label.className = 'custom-cursor__label';
  cursor.append(label);
  document.body.append(cursor);

  let pointer;
  let frame = 0;

  function draw() {
    frame = 0;
    if (!pointer) return;

    const { x, y } = pointer;
    const target = document.elementFromPoint(x, y)?.closest(
      'a[href], button, input, select, textarea, summary, label[for], [role="button"], [role="link"]'
    );
    const clickable = target && !target.closest(':disabled, [aria-disabled="true"], [inert]');
    const captionTarget = clickable && (
      target.matches('button, .btn-primary, [role="button"]') || target.closest('.project-item')
    ) ? target : null;
    const title = captionTarget?.querySelector('.card-portfolio__title');
    const caption = captionTarget?.classList.contains('theme-toggle') && root.dataset.theme === 'light'
      ? 'Dunkler Modus'
      : (title?.textContent || captionTarget?.getAttribute('aria-label') || captionTarget?.textContent || '').trim();

    cursor.style.setProperty('--cursor-x', x + 'px');
    cursor.style.setProperty('--cursor-y', y + 'px');
    cursor.classList.toggle('is-active', Boolean(clickable));
    root.classList.add('has-custom-cursor');

    if (label.textContent !== caption) label.textContent = caption;
    label.hidden = !caption;
    if (!caption) return;

    const halfWidth = label.offsetWidth / 2;
    const center = Math.max(halfWidth + 8, Math.min(x, root.clientWidth - halfWidth - 8));
    cursor.style.setProperty('--label-offset', center - x + 'px');
    cursor.classList.toggle('label-above', y + label.offsetHeight + 22 > root.clientHeight);
  }

  function requestDraw() {
    if (pointer && !frame) frame = window.requestAnimationFrame(draw);
  }

  function reset() {
    pointer = undefined;
    root.classList.remove('has-custom-cursor');
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') {
      reset();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    requestDraw();
  }, { passive: true });

  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) reset();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') reset();
  });
  document.addEventListener('click', requestDraw);
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', requestDraw);
  window.addEventListener('blur', reset);
})();
