/* All cards and project links are already available without JavaScript. */
(() => {
  'use strict';
  const root = document.querySelector('#projects');
  if (!root) return;
  const controls = root.querySelector('.showcase-controls');
  const search = root.querySelector('#showcase-search');
  const select = root.querySelector('#showcase-group');
  const cards = Array.from(root.querySelectorAll('.showcase-card'));
  const groups = Array.from(root.querySelectorAll('.showcase-group'));
  const result = root.querySelector('#showcase-results');
  const empty = root.querySelector('#showcase-empty');
  const refresh = () => {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const group of groups) {
      let groupCount = 0;
      for (const card of group.querySelectorAll('.showcase-card')) {
        const matches = (!select.value || select.value === group.dataset.category) &&
          terms.every(term => card.dataset.search.toLowerCase().includes(term));
        card.hidden = !matches;
        if (matches) groupCount++;
      }
      group.hidden = groupCount === 0;
      count += groupCount;
      group.querySelector('.showcase-category > span').textContent = groupCount + (groupCount === 1 ? ' project' : ' projects');
    }
    result.textContent = count + ' of ' + cards.length + ' public projects';
    empty.hidden = count !== 0;
  };
  controls.hidden = false;
  search.addEventListener('input', refresh);
  select.addEventListener('change', refresh);
  root.querySelector('#showcase-reset').addEventListener('click', () => {
    search.value = ''; select.value = ''; refresh(); search.focus();
  });
  root.querySelectorAll('.showcase-jump a').forEach(link => {
    link.addEventListener('click', () => {
      search.value = ''; select.value = ''; refresh();
    });
  });
  const dialog = root.querySelector('#showcase-dialog');
  const photo = root.querySelector('#showcase-dialog-img');
  const title = root.querySelector('#showcase-dialog-title');
  const open = root.querySelector('#showcase-dialog-link');
  let previous = null;
  if (typeof dialog.showModal === 'function') {
    root.querySelectorAll('.showcase-enlarge').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        previous = button;
        photo.src = button.dataset.image;
        photo.alt = button.dataset.title + ' project preview';
        title.textContent = button.dataset.title;
        open.href = button.closest('.showcase-card').querySelector('.showcase-open').href;
        dialog.showModal();
      });
    });
    root.querySelector('#showcase-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { photo.removeAttribute('src'); if (previous) previous.focus(); });
  }
  refresh();
})();
