(() => {
  'use strict';
  const cfg = BOARD_CONFIG;
  const horizons = cfg.horizons;
  const byHorizon = new Map(horizons.map(h => [h.id, h]));
  const byProject = new Map(cfg.projects.map(p => [p.id, p]));
  const pool = 'pool';
  const key = `corridor-board:${location.pathname}:${cfg.storageVersion}`;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const label = id => byHorizon.get(id)?.label ?? 'Project pool';
  const count = (state, id) => [...state.values()].filter(value => value === id).length;
  const allowed = (p, id) => id === pool || (byHorizon.has(id) && (!p.allowed || p.allowed.includes(id)));
  function restore() {
    let source = cfg.initial;
    try { source = JSON.parse(localStorage.getItem(key)) ?? source; } catch { /* Storage is optional. */ }
    const result = new Map();
    for (const [id, dest] of Object.entries(source || {})) {
      const p = byProject.get(id);
      if (p && dest !== pool && allowed(p, dest) && count(result, dest) < byHorizon.get(dest).limit) result.set(id, dest);
    }
    return result;
  }
  let selected = restore();
  let dragging = null;
  const current = id => selected.get(id) ?? pool;
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(selected))); return true; }
    catch { return false; }
  };
  function announce(text, error = false) {
    $('status').textContent = text;
    $('status').dataset.error = String(error);
  }
  function move(id, dest, restoreFocus = false) {
    const p = byProject.get(id);
    if (!p || current(id) === dest) return;
    if (!allowed(p, dest)) return announce(`${p.name} cannot be placed in ${label(dest)}.`, true);
    if (dest !== pool && count(selected, dest) >= byHorizon.get(dest).limit) {
      return announce(`${label(dest)} is full. Move a project out first.`, true);
    }
    if (dest === pool) selected.delete(id); else selected.set(id, dest);
    const saved = save();
    render();
    if (restoreFocus) $(`move-${id}`).focus({ preventScroll: true });
    announce(`${p.name} moved to ${label(dest)}. Development activities updated.${saved ? '' : ' Browser storage is unavailable; export to keep your results.'}`);
  }
  function dropZone(node, dest) {
    node.ondragover = event => {
      if (!dragging) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      node.classList.add('drop-active');
    };
    node.ondragleave = event => {
      if (!event.relatedTarget || !node.contains(event.relatedTarget)) node.classList.remove('drop-active');
    };
    node.ondrop = event => {
      event.preventDefault();
      node.classList.remove('drop-active');
      if (dragging) move(dragging, dest);
      dragging = null;
    };
  }
  function projectCard(p) {
    const card = el('article', 'card project');
    card.draggable = true;
    card.addEventListener('dragstart', event => {
      dragging = p.id;
      event.dataTransfer.setData('text/plain', p.id);
      event.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('dragend', () => {
      dragging = null;
      document.querySelectorAll('.drop-active').forEach(node => node.classList.remove('drop-active'));
    });
    const menuLabel = el('label', 'move', 'Move to');
    const menu = el('select');
    menu.id = `move-${p.id}`;
    menu.setAttribute('aria-label', `Move ${p.name} to`);
    for (const id of [pool, ...horizons.map(h => h.id)]) {
      const full = id !== pool && current(p.id) !== id && count(selected, id) >= byHorizon.get(id).limit;
      const blocked = !allowed(p, id);
      const option = el('option', '', label(id) + (blocked ? ' (not available)' : full ? ' (full)' : ''));
      option.value = id;
      option.disabled = blocked || full;
      menu.append(option);
    }
    menu.value = current(p.id);
    menu.addEventListener('change', () => move(p.id, menu.value, true));
    menuLabel.append(menu);
    card.append(el('span', 'id', `PROJECT ${p.id}`), el('strong', 'name', p.name), menuLabel);
    return card;
  }
  function phaseRows() {
    return cfg.projects.flatMap(p => {
      const dest = current(p.id);
      if (dest === pool) return [];
      const index = horizons.findIndex(h => h.id === dest);
      const phases = p.plans?.[dest] ?? p.phases ?? [];
      return phases.map(phase => ({ p, dest, name: phase.name,
        start: phase.start ?? horizons[Math.max(0, index - (phase.before ?? 0))].id }));
    });
  }
  function render() {
    const implementation = $('implementation');
    const development = $('development');
    const available = $('pool');
    implementation.replaceChildren(); development.replaceChildren(); available.replaceChildren();
    const rows = phaseRows();
    for (const h of horizons) {
      const title = `${h.label} | ${h.years}`;
      const projects = cfg.projects.filter(p => current(p.id) === h.id);
      const bucket = el('section', 'bucket');
      bucket.append(el('h3', '', title), el('p', 'meta', `${projects.length} of ${h.limit} project slots used`));
      dropZone(bucket, h.id);
      if (!projects.length) bucket.append(el('p', 'empty', 'No projects selected. Drop a card here.'));
      projects.forEach(p => bucket.append(projectCard(p)));
      implementation.append(bucket);
      const work = el('section', 'bucket');
      work.append(el('h3', '', title), el('p', 'meta', 'Potential activity start'));
      const matching = rows.filter(row => row.start === h.id);
      if (!matching.length) work.append(el('p', 'empty', 'No activities shown for this timeframe.'));
      for (const { p, dest, name } of matching) {
        const card = el('article', 'card phase');
        card.append(el('span', 'id', `PROJECT ${p.id}`), el('strong', 'name', name),
          el('span', 'context', `${p.name} | ${label(dest)} implementation`));
        work.append(card);
      }
      development.append(work);
    }
    const candidates = cfg.projects.filter(p => current(p.id) === pool);
    if (!candidates.length) available.append(el('p', 'empty', 'All projects are selected. Drop a card here to return it.'));
    candidates.forEach(p => available.append(projectCard(p)));
    dropZone(available, pool);
  }
  function csvCell(value) {
    const text = String(value);
    const safe = /^[\t\r\n]|^\s*[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  }
  function download() {
    if (!selected.size) return announce('Select at least one project before downloading.', true);
    const rows = [['Record type', 'Project ID', 'Project name', 'Implementation timeframe', 'Activity', 'Activity start timeframe']];
    const phases = phaseRows();
    for (const h of horizons) {
      for (const p of cfg.projects.filter(p => current(p.id) === h.id)) {
        rows.push(['Implementation', p.id, p.name, h.label, '', '']);
        for (const phase of phases.filter(row => row.p.id === p.id)) {
          rows.push(['Development', p.id, p.name, h.label, phase.name, label(phase.start)]);
        }
      }
    }
    const url = URL.createObjectURL(new Blob(['\ufeff', rows.map(row => row.map(csvCell).join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'}));
    const link = el('a'); link.href = url; link.download = 'corridor-priorities.csv';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('Results exported with implementation and development rows.');
  }
  document.title = cfg.title;
  document.querySelector('h1').textContent = cfg.title;
  $('disclaimer').textContent = `${cfg.note} Selections stay in this browser; export a CSV to share results.`;
  $('clear').addEventListener('click', () => {
    if (!selected.size) return announce('No selections to clear.');
    if (!window.confirm('Return all selected projects to the project pool?')) return;
    selected = new Map(); save(); render(); announce('Selections cleared.');
  });
  $('export').addEventListener('click', download);
  render();
})();
