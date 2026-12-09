/* Writing index: live search and topic filters. State lives in ?q= so results are shareable. */
(() => {
  const input = document.getElementById('search-input');
  const count = document.getElementById('post-count');
  const empty = document.getElementById('archive-empty');
  const ddg = document.getElementById('duckduckgo-url');
  const chips = [...document.querySelectorAll('.chip[data-category]')];
  const groups = [...document.querySelectorAll('.year-group')];
  const rows = [...document.querySelectorAll('.post-row')];
  if (!input) return;

  const active = new Set();

  function apply() {
    const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const row of rows) {
      const cats = row.dataset.categories.split('|');
      const matchCats = [...active].every(c => cats.includes(c));
      const matchText = terms.every(t => row.dataset.search.includes(t));
      const visible = matchCats && matchText;
      row.hidden = !visible;
      if (visible) shown++;
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('.post-row:not([hidden])');
    }
    count.textContent = shown;
    empty.hidden = shown > 0;
    const query = [input.value.trim(), ...active].filter(Boolean).join(' ');
    ddg.href = `https://duckduckgo.com/?q=${encodeURIComponent(`site:dustindavis.me ${query}`)}`;

    const url = new URL(window.location);
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    if (active.size) url.searchParams.set('topic', [...active].join(','));
    else url.searchParams.delete('topic');
    history.replaceState(null, '', url);
  }

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(apply, 120);
  });

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.category;
      if (active.has(cat)) active.delete(cat);
      else active.add(cat);
      chip.setAttribute('aria-pressed', String(active.has(cat)));
      apply();
    });
  }

  const params = new URLSearchParams(window.location.search);
  // Old links used ?q=<topic>; treat a query that names a topic as that topic.
  const q = params.get('q') || '';
  const topics = (params.get('topic') || '').split(',').filter(Boolean);
  if (q && chips.some(c => c.dataset.category === q.toLowerCase())) topics.push(q.toLowerCase());
  else input.value = q;
  for (const chip of chips) {
    if (topics.includes(chip.dataset.category)) {
      active.add(chip.dataset.category);
      chip.setAttribute('aria-pressed', 'true');
      const more = chip.closest('details');
      if (more) more.open = true;
    }
  }
  if (q || topics.length) apply();
})();
