(() => {
  const heading = document.getElementById('hero-title');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!heading || reducedMotion.matches) return;

  const copy = heading.parentElement;
  const text = [...heading.children].map(line => Array.from(line.textContent));
  const visual = document.createElement('div');
  visual.className = 'hero--intro__typing';
  visual.setAttribute('aria-hidden', 'true');
  const lines = text.map(() => visual.appendChild(document.createElement('span')));

  let lineIndex = 0;
  let characterIndex = 0;
  let timer;

  function finish() {
    window.clearTimeout(timer);
    copy.classList.remove('is-typing');
    visual.remove();
    reducedMotion.removeEventListener('change', finish);
  }

  function type() {
    const line = lines[lineIndex];
    line.textContent += text[lineIndex][characterIndex++];
    if (characterIndex < text[lineIndex].length) {
      timer = window.setTimeout(type, 33);
      return;
    }

    line.classList.remove('is-typing-line');
    lineIndex++;
    if (lineIndex === lines.length) {
      finish();
      return;
    }

    characterIndex = 0;
    lines[lineIndex].classList.add('is-typing-line');
    timer = window.setTimeout(type, 160);
  }

  copy.appendChild(visual);
  copy.classList.add('is-typing');
  lines[0].classList.add('is-typing-line');
  reducedMotion.addEventListener('change', finish);
  type();
})();
