(() => {
  const projects = document.getElementById('projects');
  const controls = document.querySelector('.project-view');
  if (!projects || !controls) return;

  const buttons = [...controls.querySelectorAll('[data-project-view]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      projects.dataset.view = button.dataset.projectView;
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
    });
  }

  controls.hidden = false;
})();
