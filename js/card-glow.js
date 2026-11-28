const cursor = document.getElementById('custom-cursor');
const cursorLabel = cursor.querySelector('.cursor-label');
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

// Deaktivieren auf Touch-Geräten
if (window.matchMedia("(pointer: coarse)").matches) {
  if (cursor) cursor.style.display = 'none';
} else {

// Cursor Position folgen lassen
window.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';

});

// Interaktive Elemente für den Label-Effekt
document.querySelectorAll('.btn-primary, .project-item').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('active');
    
    // Text-Logik
    if (el.classList.contains('project-item')) {
      const title = el.querySelector('.card-portfolio__title').innerText;
      cursorLabel.innerText = title;
    } else if (el.hasAttribute('data-label')) {
      cursorLabel.innerText = el.getAttribute('data-label');
    } else {
      cursorLabel.innerText = el.innerText;
    }
  });

  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('active');
  });
});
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