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
  const contacts = document.querySelector('.contact-dock');
  if (contacts) {
    const desktop = window.matchMedia('(min-width: 1280px) and (hover: hover) and (pointer: fine)');
    function setContactLayout() {
      contacts.classList.toggle('is-rail', desktop.matches);
      contacts.classList.remove('is-dismissed');
      contacts.open = desktop.matches;
    }
    setContactLayout();
    desktop.addEventListener('change', setContactLayout);
    contacts.addEventListener('pointerenter', () => contacts.classList.remove('is-dismissed'));
    contacts.addEventListener('focusin', () => contacts.classList.remove('is-dismissed'));
    document.addEventListener('pointerdown', event => {
      if (!desktop.matches && contacts.open && !contacts.contains(event.target)) contacts.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !contacts.open) return;
      if (desktop.matches) {
        contacts.classList.add('is-dismissed');
      } else {
        contacts.open = false;
        contacts.querySelector('summary').focus();
      }
    });
  }

  const map = document.querySelector('.research-map');
  if (map) {
    const note = map.querySelector('.research-note');
    const overview = [...note.childNodes];
    const flow = map.querySelector('.research-flow');
    const narrow = window.matchMedia('(max-width: 767px)');
    let selected = null;
    const edges = [...map.querySelectorAll('.research-edge')].map(label => {
      const edge = document.createElement('button');
      edge.type = 'button';
      edge.className = label.className;
      edge.replaceChildren(...label.childNodes);
      edge.dataset.note = label.dataset.note;
      edge.setAttribute('aria-pressed', 'false');
      edge.setAttribute('aria-controls', note.id);
      label.replaceWith(edge);
      const pair = edge.classList.contains('vertical-edge')
        ? [edge.previousElementSibling, edge.nextElementSibling]
        : [edge.previousElementSibling, edge.nextElementSibling].map(stage => stage.querySelector('.primary'));
      edge.setAttribute('aria-label', edge.textContent.trim() + ' — ' +
        pair.map(paper => paper.querySelector('.research-title').textContent).join(' and '));
      return { edge, pair };
    });
    function explain(active) {
      const anchor = active && narrow.matches ? active.edge : flow;
      if (anchor.nextElementSibling !== note) anchor.after(note);
      if (active) {
        note.textContent = active.edge.dataset.note;
      } else {
        note.replaceChildren(...overview);
      }
      map.querySelectorAll('.is-linked').forEach(paper => paper.classList.remove('is-linked'));
      active?.pair.forEach(paper => paper.classList.add('is-linked'));
      edges.forEach(item => item.edge.setAttribute('aria-pressed', String(item === selected)));
    }
    narrow.addEventListener('change', () => explain(selected));
    edges.forEach(item => {
      const { edge } = item;
      edge.addEventListener('click', () => {
        selected = selected === item ? null : item;
        explain(selected);
      });
      edge.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' && !narrow.matches) explain(item);
      });
      edge.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse' && !narrow.matches) explain(selected);
      });
      edge.addEventListener('focus', () => {
        if (edge.matches(':focus-visible')) explain(item);
      });
      edge.addEventListener('blur', () => explain(selected));
      edge.addEventListener('keydown', event => {
        if (event.key === 'Escape') { selected = null; explain(null); }
      });
    });

    // On wide screens the three illustrations share a row. On small screens
    // start each illustration or connector only when it scrolls into view.
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (motion.matches && 'IntersectionObserver' in window) {
      const drawings = new Set(flow.querySelectorAll('.stage-art, .research-curve'));
      const archive = map.querySelector('.research-archive');
      let nextRow = 0;
      function enter(element, delay) {
        observer.unobserve(element);
        drawings.delete(element);
        element.style.setProperty('--start', delay + 'ms');
        element.classList.add('is-entering');
      }
      const observer = new IntersectionObserver(entries => {
        const now = performance.now();
        let step = 0;
        for (const {target, isIntersecting} of entries) {
          if (!isIntersecting || !motion.matches) continue;
          if (target.matches('.research-group')) {
            if (!archive.open) continue;
            // Rows can cross the expanding disclosure edge in separate frames.
            nextRow = Math.max(now, nextRow);
            enter(target, nextRow - now);
            nextRow += 75;
          } else if (narrow.matches) {
            enter(target, step++ * 200);
          } else {
            drawings.forEach(art => enter(art, step++ * 280));
          }
        }
      }, {rootMargin: '0px 0px -32px 0px'});
      drawings.forEach(art => observer.observe(art));

      function reset(element) {
        if (!element.classList.contains('is-entering')) return;
        element.classList.remove('is-entering');
        element.style.removeProperty('--start');
      }
      map.addEventListener('animationend', event => reset(event.target));
      map.addEventListener('animationcancel', event => reset(event.target));
      function observeGroups() {
        nextRow = 0;
        archive.querySelectorAll('.research-group').forEach(group => {
          if (archive.open) {
            observer.observe(group);
          } else {
            observer.unobserve(group);
            reset(group);
          }
        });
      }
      archive.addEventListener('toggle', observeGroups);
      if (archive.open) observeGroups();
    }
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
