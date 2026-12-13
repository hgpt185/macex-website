/* Playable Split View on landing pages. It follows the app: F5 copies and F6 moves the selection in the
   focused pane to the other pane, a name that already exists is never replaced, and ⌘Z undoes. */
(() => {
  const root = document.getElementById('panes');
  if (!root) return;
  const panes = [...root.querySelectorAll('.pane')];
  const list = p => p.querySelector('ul');
  const rows = p => [...list(p).children];
  const picked = p => rows(p).filter(r => r.getAttribute('aria-selected') === 'true');
  const status = root.querySelector('[data-status]');
  const history = [];
  let active = panes[0], anchor = null;

  const say = text => { status.textContent = text; };
  const select = (row, on) => row.setAttribute('aria-selected', String(on));
  const count = files => files.length === 1 ? files[0].dataset.name : files.length + ' items';

  function focus(pane) {
    active = pane;
    panes.forEach(p => p.classList.toggle('on', p === pane));
  }
  function only(row) {
    rows(active).forEach(r => select(r, r === row));
    anchor = row;
  }
  // Same order as a list sorted by name
  function insert(pane, row) {
    const next = rows(pane).find(r => r.dataset.name.localeCompare(row.dataset.name, undefined, { sensitivity: 'base' }) > 0);
    list(pane).insertBefore(row, next || null);
  }

  function transfer(move) {
    const from = active, to = panes.find(p => p !== from), files = picked(from);
    if (!files.length) return say(`Select a file to ${move ? 'move' : 'copy'} to the other pane.`);
    const taken = new Set(rows(to).map(r => r.dataset.name));
    const free = files.filter(r => !taken.has(r.dataset.name));
    if (!free.length) {
      const many = files.length > 1;
      return say(`${count(files)} ${many ? 'are' : 'is'} already in ${to.dataset.pane}. MacEx never overwrites ${many ? 'them' : 'it'}.`);
    }

    const at = rows(from).indexOf(free[0]);
    const placed = free.map(r => {
      const row = move ? r : r.cloneNode(true);
      select(row, false);
      row.classList.remove('landed');
      insert(to, row);
      void row.offsetWidth; // restart the landing animation
      row.classList.add('landed');
      return row;
    });
    history.push({ move, from, placed });
    if (move) { const left = rows(from); if (left.length) only(left[Math.min(at, left.length - 1)]); }
    say(`${move ? 'Moved' : 'Copied'} ${count(free)} to ${to.dataset.pane}.`);
  }

  function undo() {
    const last = history.pop();
    if (!last) return say('Nothing to undo.');
    last.placed.forEach(row => { row.classList.remove('landed'); select(row, false); if (last.move) insert(last.from, row); else row.remove(); });
    say(last.move ? `Put ${count(last.placed)} back in ${last.from.dataset.pane}.` : `Removed the copy of ${count(last.placed)}.`);
  }

  panes.forEach(pane => {
    const ul = list(pane);
    ul.addEventListener('focus', () => { focus(pane); if (!picked(pane).length && rows(pane).length) only(rows(pane)[0]); });
    ul.addEventListener('mousedown', e => {
      const row = e.target.closest('li');
      focus(pane);
      if (!row) return;
      const all = rows(pane);
      if (e.shiftKey && all.includes(anchor)) {
        const [a, b] = [all.indexOf(anchor), all.indexOf(row)].sort((x, y) => x - y);
        all.forEach((r, i) => select(r, i >= a && i <= b));
      } else if (e.metaKey || e.ctrlKey) {
        select(row, row.getAttribute('aria-selected') !== 'true');
        anchor = row;
      } else only(row);
    });
  });

  root.addEventListener('keydown', e => {
    if (e.key === 'F5' || e.key === 'F6') { e.preventDefault(); transfer(e.key === 'F6'); }
    else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target === list(active)) {
      const all = rows(active);
      if (!all.length) return;
      e.preventDefault();
      const now = all.indexOf(picked(active).pop());
      only(all[Math.max(0, Math.min(all.length - 1, now + (e.key === 'ArrowDown' ? 1 : -1)))]);
    }
  });
  root.querySelector('[data-keys]').hidden = false;
  root.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.act === 'undo') undo(); else transfer(b.dataset.act === 'move');
  }));

  // Start with one file picked, so the first F5 or click does something
  only(rows(panes[0]).find(r => r.dataset.name.endsWith('.pdf')) || rows(panes[0])[0]);
})();
