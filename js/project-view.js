(() => {
  const projects = document.getElementById('projects');
  const controls = document.querySelector('.project-view');
  if (!projects || !controls) return;

  const desktop = window.matchMedia('(min-width: 768px)');
  const standardView = projects.dataset.view;
  const desktopView = projects.dataset.desktopView || standardView;
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const buttons = [...controls.querySelectorAll('[data-project-view]')];
  const preview = document.createElement('figure');
  const picture = document.createElement('img');
  const caption = document.createElement('figcaption');
  preview.className = 'project-preview';
  preview.setAttribute('aria-hidden', 'true');
  picture.alt = '';
  preview.hidden = true;
  preview.append(picture, caption);
  document.body.append(preview);

  let chosenView;
  let pointer;
  let position;
  let frame = 0;

  function updateView() {
    const view = chosenView ?? (desktop.matches ? desktopView : standardView);
    projects.dataset.view = view;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.projectView === view));
    }
    requestDraw();
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      chosenView = button.dataset.projectView;
      updateView();
    });
  }

  desktop.addEventListener('change', updateView);
  updateView();
  controls.hidden = false;

  const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(value, maximum));

  function draw() {
    frame = 0;
    if (!pointer) return;

    const { x, y } = pointer;
    const row = projects.dataset.view === 'list'
      ? document.elementFromPoint(x, y)?.closest('.project-item')
      : null;
    const image = row && projects.contains(row) ? row.querySelector('.card-portfolio__image') : null;
    const source = image?.currentSrc || image?.src;
    if (!source) {
      hidePreview();
      return;
    }

    if (picture.src !== source) {
      picture.src = source;
      caption.textContent = row.querySelector('.card-portfolio__title').textContent.trim();
    }
    preview.hidden = false;
    projects.classList.add('has-project-preview');

    const { clientWidth, clientHeight } = document.documentElement;
    const width = preview.offsetWidth;
    const height = preview.offsetHeight;
    const gap = 22;
    const right = x + gap;
    const desiredX = right + width + 12 <= clientWidth ? right : x - width - gap;
    const targetX = clamp(desiredX, 12, clientWidth - width - 12);
    const targetY = clamp(y - height * 0.38, 12, clientHeight - height - 12);

    position ??= { x: targetX, y: targetY };
    const dx = targetX - position.x;
    const dy = targetY - position.y;
    const unsettled = motion.matches && Math.hypot(dx, dy) > 0.4;
    position.x = unsettled ? position.x + dx * 0.28 : targetX;
    position.y = unsettled ? position.y + dy * 0.28 : targetY;
    const tilt = unsettled ? clamp(dx * 0.09 + dy * 0.04, -5, 5) : 0;
    preview.style.transform = 'translate3d(' + position.x + 'px,' + position.y + 'px,0) rotate(' + tilt + 'deg)';
    if (unsettled) requestDraw();
  }

  function requestDraw() {
    if (pointer && !frame) frame = window.requestAnimationFrame(draw);
  }

  function hidePreview() {
    position = undefined;
    preview.hidden = true;
    projects.classList.remove('has-project-preview');
  }

  function reset() {
    pointer = undefined;
    hidePreview();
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
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', requestDraw);
  window.addEventListener('blur', reset);
  motion.addEventListener('change', requestDraw);
})();
