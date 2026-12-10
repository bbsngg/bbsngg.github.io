/* Progressive enhancements: citations remain readable without JavaScript. */
(() => {
  document.querySelectorAll('.copy-citation').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const panel = button.closest('.bibtex-panel');
      const status = panel.querySelector('.copy-status');
      button.disabled = true;
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(panel.querySelector('code').textContent);
        status.textContent = 'Copied!';
      } catch (_) {
        status.textContent = 'Select the citation above and copy it manually.';
        panel.querySelector('pre').focus();
      } finally {
        button.disabled = false;
      }
    });
  });
  const map = document.querySelector('.research-map');
  if (map) {
    const note = map.querySelector('.map-note');
    const topics = [...map.querySelectorAll('.map-topic')];
    const branches = [...map.querySelectorAll('.map-branches path')];
    const showThemes = (link) => {
      const primary = link?.closest('.map-topic');
      const secondId = link?.querySelector('.topic-dot')?.dataset.themeId;
      const secondary = topics.find(topic => topic.dataset.themeId === secondId);
      const active = [primary, secondary].filter(Boolean);
      topics.forEach(topic => topic.classList.toggle('is-related', active.includes(topic)));
      branches.forEach(path => path.classList.toggle('is-related',
        active.some(topic => topic.dataset.themeId === path.dataset.themeId)));
      note.textContent = link ? [link.textContent, ...active.map(topic => topic.querySelector('h3').textContent)].join(' · ') : '';
    };
    map.querySelectorAll('.map-papers a').forEach(link => {
      link.addEventListener('mouseenter', () => showThemes(link));
      link.addEventListener('mouseleave', () => showThemes(map.querySelector('a:focus-visible')));
      link.addEventListener('focus', () => showThemes(link));
      link.addEventListener('blur', () => showThemes(null));
    });
  }
  const topLink = document.querySelector('.back-to-top');
  if (topLink) {
    const update = () => { topLink.hidden = window.scrollY <= window.innerHeight; };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    topLink.addEventListener('click', () => {
      document.querySelector('.site-name').focus({ preventScroll: true });
    });
  }
})();
