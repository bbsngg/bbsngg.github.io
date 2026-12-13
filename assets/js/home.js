document.addEventListener('DOMContentLoaded', () => {
  const flow = document.querySelector('.research-flow');
  const preview = document.querySelector('#paper-preview');
  const papers = new Map([...document.querySelectorAll('article[data-work]')].map(item => [item.dataset.work, item]));

  // Mirror the existing edge controls: a paper lights up its direct neighbours.
  for (const anchor of flow.querySelectorAll('[data-preview]')) {
    const stage = anchor.closest('.research-stage');
    const edges = [stage.querySelector('.vertical-edge')];
    if (anchor.classList.contains('primary')) {
      for (const side of [stage.previousElementSibling, stage.nextElementSibling]) {
        if (side?.matches('.horizontal-edge')) edges.push(side);
      }
    }
    const show = () => {
      clear();
      for (const edge of edges) {
        edge.classList.add('via-paper');
        const pair = edge.matches('.vertical-edge')
          ? [edge.previousElementSibling, edge.nextElementSibling]
          : [edge.previousElementSibling, edge.nextElementSibling].map(el => el.querySelector('.primary'));
        for (const paper of pair) {
          if (paper !== anchor) paper.classList.add('neighbour');
        }
      }
    };
    const clear = () => flow.querySelectorAll('.via-paper,.neighbour').forEach(el => el.classList.remove('via-paper','neighbour'));
    anchor.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(); });
    anchor.addEventListener('pointerleave', clear);
    anchor.addEventListener('focus', () => { if (anchor.matches(':focus-visible')) show(); });
    anchor.addEventListener('blur', clear);
  }

  // The unenhanced links and modified clicks still open the original paper.
  if (!preview?.showModal) return;
  const viewport = preview.querySelector('.figure-viewport');
  const zoom = preview.querySelector('.figure-zoom');
  const figure = preview.querySelector('.preview-image');
  const toggle = preview.querySelector('.zoom-label');
  toggle.addEventListener('click', () => zoom.click());
  function setZoom(expanded) {
    toggle.textContent = expanded ? 'Zoom out' : 'Zoom in';
    zoom.setAttribute('aria-pressed', String(expanded));
    zoom.setAttribute('aria-label', expanded ? 'Fit figure to window' : 'Enlarge figure');
    viewport.scrollTo(0, 0);
  }
  zoom.addEventListener('click', event => {
    const expand = zoom.getAttribute('aria-pressed') !== 'true';
    const rect = figure.getBoundingClientRect();
    const scale = Math.min(rect.width / figure.naturalWidth, rect.height / figure.naturalHeight);
    const x = event.detail ? .5 + (event.clientX - rect.left - rect.width / 2) / (figure.naturalWidth * scale) : .5;
    const y = event.detail ? .5 + (event.clientY - rect.top - rect.height / 2) / (figure.naturalHeight * scale) : .5;
    const width = Math.max(viewport.clientWidth * 1.5, Math.min(figure.naturalWidth, viewport.clientWidth * 3.5, 1800));
    zoom.style.setProperty('--expanded-width', width + 'px');
    setZoom(expand);
    if (expand) viewport.scrollTo(x * figure.clientWidth - viewport.clientWidth / 2, y * figure.clientHeight - viewport.clientHeight / 2);
  });
  function enablePreview(anchor, item) {
    if (!item || !anchor) return;
    const title = item.querySelector('.publication-heading a').textContent;
    anchor.setAttribute('aria-haspopup', 'dialog');
    anchor.setAttribute('aria-label', 'Preview ' + title);
    anchor.removeAttribute('aria-hidden');
    anchor.removeAttribute('tabindex');
    anchor.removeAttribute('title');
    anchor.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      preview.querySelector('#preview-title').textContent = title;
      preview.querySelector('.publication-venue').textContent = item.querySelector('.publication-venue').textContent;
      const cover = item.querySelector('.publication-cover img');
      const caption = item.querySelector('.figure-caption');
      figure.src = cover.src;
      figure.alt = cover.alt || title;
      preview.querySelector('figcaption span').replaceChildren(...(caption ? caption.cloneNode(true).childNodes : []));
      setZoom(false);
      const body = item.querySelector('.publication-tldr')?.cloneNode(true);
      body?.querySelector('strong')?.remove();
      preview.querySelector('.preview-description').textContent = body?.textContent.trim() || '';
      const tools = item.querySelector('.publication-links').cloneNode(true);
      preview.querySelector('.preview-links').replaceChildren(tools);
      preview.showModal();
      preview.scrollTop = 0;
    });
  }
  for (const anchor of flow.querySelectorAll('[data-preview]')) enablePreview(anchor, papers.get(anchor.dataset.preview));
  for (const item of papers.values()) enablePreview(item.querySelector('.publication-cover'), item);
  preview.addEventListener('click', event => {
    if (event.target !== preview) return;
    const box = preview.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) preview.close();
  });
});
