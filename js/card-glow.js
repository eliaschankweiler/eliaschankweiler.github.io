const navigation = document.querySelector('.site-nav');

if (navigation) {
  const mobile = window.matchMedia('(max-width: 767px)');
  const toggle = navigation.querySelector('.site-nav__toggle');
  const panel = navigation.querySelector('.site-nav__panel');
  const hiddenClass = 'site-nav--hidden';
  let lastScrollY = window.scrollY;

  const revealNavigation = () => navigation.classList.remove(hiddenClass);

  function setMenu(expanded) {
    const open = mobile.matches && expanded;
    navigation.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    panel.inert = mobile.matches && !open;
  }

  if (toggle && panel) {
    setMenu(false);
    toggle.hidden = false;
    navigation.classList.add('is-menu-ready');

    toggle.addEventListener('click', () => {
      navigation.classList.add('has-menu-interaction');
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    panel.addEventListener('click', event => {
      if (!mobile.matches || !event.target.closest('a[href]')) return;
      toggle.focus({ preventScroll: true });
      setMenu(false);
    });

    document.addEventListener('pointerdown', event => {
      if (!navigation.contains(event.target)) setMenu(false);
    });

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
      toggle.focus({ preventScroll: true });
      setMenu(false);
    });

    mobile.addEventListener('change', () => {
      const focusWasInPanel = panel.contains(document.activeElement);
      setMenu(false);
      if (mobile.matches && focusWasInPanel) toggle.focus({ preventScroll: true });
      revealNavigation();
    });
  }

  window.addEventListener('scroll', () => {
    const scrollY = Math.max(0, window.scrollY);

    if (scrollY !== lastScrollY) {
      const shouldHide = !mobile.matches && scrollY > lastScrollY &&
        scrollY > 100 && !navigation.matches(':focus-within');
      navigation.classList.toggle(hiddenClass, shouldHide);
      lastScrollY = scrollY;
    }
  }, { passive: true });

  navigation.addEventListener('focusin', revealNavigation);
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && event.clientY <= 32) revealNavigation();
  }, { passive: true });
}

document.querySelectorAll('.card-portfolio').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

const pillMotion = window.matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
);

document.querySelectorAll('.chip, .nav-link, .card-portfolio__description').forEach(pill => {
  const surface = pill.matches('.card-portfolio__description') ? pill.closest('.card-portfolio') || pill : pill;
  surface.addEventListener('pointermove', event => {
    if (!pillMotion.matches || event.pointerType !== 'mouse') return;

    const rect = surface.getBoundingClientRect();
    const clamp = value => Math.max(-1, Math.min(1, value));
    const x = clamp((event.clientX - rect.left) / rect.width * 2 - 1);
    const y = clamp((event.clientY - rect.top) / rect.height * 2 - 1);
    pill.style.setProperty('--pill-x', `${x * 4}px`);
    pill.style.setProperty('--pill-y', `${y * 3}px`);
  }, { passive: true });

  surface.addEventListener('pointerleave', () => {
    pill.style.removeProperty('--pill-x');
    pill.style.removeProperty('--pill-y');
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

  const captionMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let captionPosition;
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
    if (!caption) {
      captionPosition = undefined;
      return;
    }

    const halfWidth = label.offsetWidth / 2;
    const center = Math.max(halfWidth + 8, Math.min(x, root.clientWidth - halfWidth - 8));
    captionPosition ??= { x: center, y };
    const dx = center - captionPosition.x;
    const dy = y - captionPosition.y;
    const unsettled = captionMotion.matches && Math.hypot(dx, dy) > 0.4;
    captionPosition.x = unsettled ? captionPosition.x + dx * 0.28 : center;
    captionPosition.y = unsettled ? captionPosition.y + dy * 0.28 : y;
    const tilt = unsettled ? Math.max(-5, Math.min(5, dx * 0.09 + dy * 0.04)) : 0;
    cursor.style.setProperty('--label-offset', captionPosition.x - x + 'px');
    label.style.translate = '0 ' + (captionPosition.y - y) + 'px';
    label.style.rotate = tilt + 'deg';
    if (unsettled) requestDraw();
    cursor.classList.toggle('label-above', y + label.offsetHeight + 22 > root.clientHeight);
  }

  function requestDraw() {
    if (pointer && !frame) frame = window.requestAnimationFrame(draw);
  }

  function reset() {
    pointer = undefined;
    captionPosition = undefined;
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
