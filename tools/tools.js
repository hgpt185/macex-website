/* Free tools on macex.app/tools/. Everything runs in this page: files are read by the
   browser and never sent anywhere. Pure functions are exported for scripts/test_tools.mjs. */
(() => {
  'use strict';

  // ---- pure helpers -------------------------------------------------------
  const size = n => {
    if (n < 1000) return n + ' bytes';
    const u = ['KB', 'MB', 'GB', 'TB'];
    let i = -1;
    do { n /= 1000; i++; } while (n >= 999.95 && i < u.length - 1);
    return (i === 0 ? Math.round(n) : n.toFixed(n < 100 ? 1 : 0)) + ' ' + u[i];
  };
  const count = (n, one, many) => n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many || one + 's');
  const ext = name => { const i = name.lastIndexOf('.'); return i > 0 ? name.slice(i + 1).toLowerCase() : ''; };
  const KINDS = {
    Images: 'jpg jpeg png gif heic heif webp tiff tif bmp svg raw cr2 cr3 nef arw dng psd ai avif',
    Videos: 'mov mp4 m4v avi mkv webm mpg mpeg wmv',
    Audio: 'mp3 m4a wav aiff aif flac aac ogg',
    Documents: 'pdf doc docx pages txt rtf md xls xlsx numbers csv ppt pptx key epub html',
    Archives: 'zip rar 7z tar gz tgz bz2 xz',
    Installers: 'dmg pkg iso'
  };
  const kind = name => { const e = ext(name); return Object.keys(KINDS).find(k => KINDS[k].split(' ').includes(e)) || 'Other'; };
  const ignored = path => /(^|\/)(\.DS_Store|\.localized|Icon\r)$/.test(path);
  // Text in single quotes is literal in zsh and bash; a quote inside closes, escapes and reopens.
  const sh = s => "'" + s.replace(/'/g, "'\\''") + "'";

  /** New name for one file. The extension always stays. */
  function newName(name, o, index) {
    const dot = name.lastIndexOf('.');
    const hasExt = dot > 0;
    let base = hasExt ? name.slice(0, dot) : name;
    const tail = hasExt ? name.slice(dot) : '';
    if (o.find) base = base.split(o.find).join(o.replace || '');
    if (o.trim) base = base.replace(/[\s_]+/g, ' ').trim();
    if (o.letters === 'lower') base = base.toLowerCase();
    if (o.letters === 'upper') base = base.toUpperCase();
    if (o.template) {
      const n = String((o.start || 1) + index).padStart(o.digits || 1, '0');
      base = o.template.replace(/\{(name|n)\}/g, (_, k) => (k === 'n' ? n : base));
    }
    return base + tail;
  }

  /** Rows of {from, to, problem}. APFS ignores letter case by default, so clashes do too. */
  function renamePlan(names, o) {
    const rows = names.map((from, i) => ({ from, to: newName(from, o, i), problem: '' }));
    const seen = new Map();
    rows.forEach(r => { const k = r.to.normalize('NFC').toLowerCase(); seen.set(k, (seen.get(k) || 0) + 1); });
    rows.forEach(r => {
      const base = r.to.replace(/\.[^.]*$/, '');
      if (!base.trim()) r.problem = 'Empty name';
      else if (/[/:\n\r]/.test(r.to)) r.problem = 'A name can’t contain / or :';
      else if (r.to.startsWith('.') && !r.from.startsWith('.')) r.problem = 'A leading dot would hide the file';
      else if (new TextEncoder().encode(r.to).length > 255) r.problem = 'Name is too long';
      else if (seen.get(r.to.normalize('NFC').toLowerCase()) > 1) r.problem = 'Same name as another file';
    });
    return rows;
  }

  /** zsh/bash lines that rename without overwriting. Names that collide with a name still in
      use go through a temporary name first; if the target turns out to be taken, they go back. */
  function renameScript(rows) {
    const todo = rows.filter(r => r.from !== r.to);
    const old = new Set(rows.map(r => r.from.normalize('NFC').toLowerCase()));
    const direct = [], first = [], second = [];
    todo.forEach((r, i) => {
      if (!old.has(r.to.normalize('NFC').toLowerCase())) {
        direct.push(`mv -n -- ${sh(r.from)} ${sh(r.to)}`);
      } else {
        const tmp = `macex-rename-${i + 1}.tmp`;
        first.push(`mv -n -- ${sh(r.from)} ${tmp}`);
        second.push(`mv -n -- ${tmp} ${sh(r.to)}; [ -e ${tmp} ] && mv -n -- ${tmp} ${sh(r.from)}`);
      }
    });
    return [...first, ...direct, ...second].join('\n');
  }

  const TREE = {
    pdf: ['pdf', 'com.adobe.pdf'], image: ['image', 'public.image'], movie: ['movie', 'public.movie'],
    audio: ['audio', 'public.audio'], presentation: ['presentation', 'public.presentation'],
    spreadsheet: ['spreadsheet', 'public.spreadsheet'], archive: ['', 'public.archive'],
    installer: ['', 'com.apple.disk-image'], folder: ['folder', 'public.folder'], app: ['app', 'com.apple.application-bundle']
  };
  const STAMP = { modified: ['modified', 'kMDItemFSContentChangeDate'], created: ['created', 'kMDItemFSCreationDate'], added: ['', 'kMDItemDateAdded'] };

  /** {terminal, spotlight, note} for the search builder. Returns null when nothing is chosen. */
  function searchQuery(o) {
    const q = s => s.replace(/[\\"]/g, '\\$&').replace(/\*/g, '\\*');
    const parts = [], plain = [], skipped = [];
    if (o.name) { parts.push(`kMDItemFSName == "*${q(o.name)}*"cd`); plain.push(`filename:${/\s/.test(o.name) ? JSON.stringify(o.name) : o.name}`); }
    if (o.text) { parts.push(`kMDItemTextContent == "*${q(o.text)}*"cd`); plain.push(/\s/.test(o.text) ? JSON.stringify(o.text) : o.text); }
    const type = TREE[o.kind];
    if (type) { parts.push(`kMDItemContentTypeTree == "${type[1]}"`); if (type[0]) plain.push('kind:' + type[0]); else skipped.push('the file kind'); }
    const min = Number(o.min) > 0 ? Math.round(Number(o.min) * 1e6) : 0, max = Number(o.max) > 0 ? Math.round(Number(o.max) * 1e6) : 0;
    if (min) { parts.push(`kMDItemFSSize >= ${min}`); plain.push('size:>=' + min); }
    if (max) { parts.push(`kMDItemFSSize <= ${max}`); plain.push('size:<=' + max); }
    const days = Number(o.days), stamp = STAMP[o.date];
    if (days && stamp) {
      const older = o.when === 'older';
      parts.push(`${stamp[1]} ${older ? '<' : '>='} $time.today(-${days})`);
      if (stamp[0]) {
        const d = new Date(o.now || Date.now()); d.setDate(d.getDate() - days);
        plain.push(`${stamp[0]}:${older ? '<' : '>='}${d.toLocaleDateString(o.locale)}`);
      } else skipped.push('the date added');
    }
    if (!parts.length) return null;
    const folder = { home: '~', downloads: '~/Downloads', documents: '~/Documents', desktop: '~/Desktop' }[o.folder];
    return {
      terminal: `mdfind ${folder ? '-onlyin ' + folder + ' ' : ''}${sh(parts.join(' && '))}`,
      spotlight: plain.join(' '),
      note: skipped.length ? `The search-field version leaves out ${skipped.join(' and ')}, which it has no keyword for. The Terminal command includes everything.` : ''
    };
  }

  const slice = async (f, a, b) => new Uint8Array(await f.slice(a, b).arrayBuffer());
  const same = (x, y) => { if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };
  async function sameBytes(a, b, chunk = 4194304) {
    if (a.size !== b.size) return false;
    for (let at = 0; at < a.size; at += chunk) if (!same(await slice(a, at, at + chunk), await slice(b, at, at + chunk))) return false;
    return true;
  }

  /** Groups of identical files: same size, then same first 64 KB, then every byte. */
  async function findDuplicates(items, onStep = () => {}) {
    const bySize = new Map();
    items.forEach(it => { if (it.file.size) { const l = bySize.get(it.file.size) || []; l.push(it); bySize.set(it.file.size, l); } });
    const candidates = [...bySize.values()].filter(l => l.length > 1);
    const total = candidates.reduce((n, l) => n + l.length, 0);
    const groups = [], unreadable = [];
    let done = 0;
    for (const list of candidates) {
      const classes = [];
      for (const it of list) {
        try {
          const head = await slice(it.file, 0, 65536);
          let home = null;
          for (const c of classes) if (same(c.head, head) && await sameBytes(c.items[0].file, it.file)) { home = c; break; }
          if (home) home.items.push(it); else classes.push({ head, items: [it] });
        } catch (e) { unreadable.push(it.path); }
        onStep(++done, total);
      }
      classes.forEach(c => { if (c.items.length > 1) groups.push(c.items); });
    }
    groups.sort((a, b) => b[0].file.size * (b.length - 1) - a[0].file.size * (a.length - 1));
    return { groups, unreadable };
  }

  /** Compare two folders by path inside each folder. */
  async function compareFolders(a, b, onStep = () => {}) {
    const key = p => p.normalize('NFC').toLowerCase();
    const right = new Map(b.map(it => [key(it.path), it]));
    const out = { onlyA: [], onlyB: [], same: [], differ: [], unreadable: [] };
    let done = 0;
    for (const it of a) {
      const other = right.get(key(it.path));
      if (!other) out.onlyA.push(it);
      else {
        right.delete(key(it.path));
        try { (await sameBytes(it.file, other.file) ? out.same : out.differ).push(it); } catch (e) { out.unreadable.push(it.path); }
      }
      onStep(++done, a.length);
    }
    out.onlyB = [...right.values()];
    return out;
  }

  const api = { size, kind, sh, newName, renamePlan, renameScript, searchQuery, findDuplicates, compareFolders };
  if (typeof module !== 'undefined') { module.exports = api; return; }

  // ---- page wiring --------------------------------------------------------
  const tool = document.querySelector('[data-tool]');
  if (!tool) return;
  const $ = s => tool.querySelector(s), all = s => [...tool.querySelectorAll(s)];
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  const used = what => { try { window.umami && umami.track('tool-used', { tool: tool.dataset.tool, action: what }); } catch (e) { /* analytics blocked */ } };
  const say = (text, bad) => { const s = $('[data-status]'); s.textContent = text; s.classList.toggle('bad', !!bad); };
  const progress = (n, total) => { const p = $('progress'); if (!p) return; p.hidden = n >= total; p.max = total; p.value = n; };
  const show = (sel, on = true) => { const n = $(sel); if (n) n.hidden = !on; };
  const sums = pairs => { const box = $('[data-sum]'); box.replaceChildren(...pairs.map(([v, l]) => { const d = el('div'); d.append(el('b', v), el('span', l)); return d; })); box.hidden = false; };
  const table = (heads, rows) => {
    const t = el('table'), h = el('tr'), b = el('tbody'), th = el('thead');
    heads.forEach(x => { const c = el('th', x.replace('#', ''), x.startsWith('#') ? 'num' : ''); c.scope = 'col'; h.append(c); });
    rows.forEach(r => { const tr = el('tr'); r.forEach((c, i) => tr.append(c instanceof Node ? c : el('td', c, heads[i].startsWith('#') ? 'num' : ''))); b.append(tr); });
    th.append(h); t.append(th, b); return t;
  };
  async function copy(text, button) {
    const before = button.dataset.label || (button.dataset.label = button.textContent);
    try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch (e) { button.textContent = 'Select and press ⌘C'; }
    setTimeout(() => { button.textContent = before; }, 1800);
  }
  function save(name, text) {
    const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  // A leading = + - @ would run as a formula when the CSV is opened in a spreadsheet.
  const csv = rows => '﻿' + rows.map(r => r.map(c => { c = String(c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(',')).join('\r\n');

  async function walk(entry, base, out) {
    if (entry.isFile) return new Promise(ok => entry.file(f => { out.push({ file: f, path: base + entry.name }); ok(); }, () => ok()));
    const reader = entry.createReader();
    for (;;) {
      const some = await new Promise(ok => reader.readEntries(ok, () => ok([])));
      if (!some.length) return;
      for (const e of some) await walk(e, base + entry.name + '/', out);
    }
  }
  /** Wire a drop zone; cb gets [{file, path}] with the chosen folder's name first in the path. */
  function picker(zone, cb) {
    const input = zone.querySelector('input[type=file]');
    const button = zone.querySelector('.button');
    button.addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
      const items = [...input.files].map(f => ({ file: f, path: f.webkitRelativePath || f.name }));
      input.value = '';
      cb(items.filter(i => !ignored(i.path)));
    });
    ['dragenter', 'dragover'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.remove('over'); }));
    zone.addEventListener('drop', async e => {
      const entries = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
      const out = [];
      for (const en of entries) await walk(en, '', out);
      cb(out.filter(i => !ignored(i.path)));
    });
  }

  const wire = {
    duplicates() {
      let groups = [];
      picker($('.tool-drop'), async items => {
        if (!items.length) return say('No files found in that folder.', true);
        show('[data-results]', false); show('[data-sum]', false);
        say(`Checking ${count(items.length, 'file')}…`);
        const r = await findDuplicates(items, (n, t) => { if (n % 10 === 0 || n === t) progress(n, t); });
        groups = r.groups;
        const extra = groups.reduce((n, g) => n + g.length - 1, 0), bytes = groups.reduce((n, g) => n + g[0].file.size * (g.length - 1), 0);
        progress(1, 1);
        sums([[items.length.toLocaleString('en-US'), 'files checked'], [extra.toLocaleString('en-US'), 'extra copies'], [size(bytes), 'taken by extra copies']]);
        say((groups.length ? `Found ${count(groups.length, 'group')} of identical files.` : 'No duplicates: every file here is different.')
          + (r.unreadable.length ? ` ${count(r.unreadable.length, 'file')} couldn’t be read, for example because it is only in iCloud.` : ''));
        $('[data-list]').replaceChildren(...groups.slice(0, 200).map(g => {
          const d = el('div', null, 'tool-group'), ul = el('ul');
          d.append(el('b', `${g.length} copies of ${size(g[0].file.size)}`));
          g.forEach(i => ul.append(el('li', i.path)));
          d.append(ul); return d;
        }));
        show('[data-results]', groups.length > 0);
        used('scan');
      });
      $('[data-csv]').addEventListener('click', () => save('duplicate-files.csv', csv([['Group', 'Size in bytes', 'Path'], ...groups.flatMap((g, i) => g.map(f => [i + 1, f.file.size, f.path]))])));
    },

    large() {
      let items = [];
      picker($('.tool-drop'), list => {
        items = list.sort((a, b) => b.file.size - a.file.size);
        if (!items.length) return say('No files found in that folder.', true);
        const total = items.reduce((n, i) => n + i.file.size, 0);
        sums([[size(total), 'in this folder'], [items.length.toLocaleString('en-US'), 'files'], [size(items.slice(0, 10).reduce((n, i) => n + i.file.size, 0)), 'in the 10 largest files']]);
        const group = f => { const m = new Map(); items.forEach(i => { const k = f(i), v = m.get(k) || [0, 0]; v[0] += i.file.size; v[1]++; m.set(k, v); }); return [...m].sort((a, b) => b[1][0] - a[1][0]); };
        const pct = n => (total ? Math.round(n / total * 100) : 0) + '%';
        $('[data-files]').replaceChildren(table(['File', '#Size'], items.slice(0, 100).map(i => [i.path, size(i.file.size)])));
        $('[data-folders]').replaceChildren(table(['Folder', '#Files', '#Size', '#Share'], group(i => { const p = i.path.split('/'); return p.length > 2 ? p[1] : '(files not in a subfolder)'; }).slice(0, 60).map(([k, v]) => [k, v[1].toLocaleString('en-US'), size(v[0]), pct(v[0])])));
        $('[data-kinds]').replaceChildren(table(['Kind', '#Files', '#Size', '#Share'], group(i => kind(i.path)).map(([k, v]) => [k, v[1].toLocaleString('en-US'), size(v[0]), pct(v[0])])));
        say(''); show('[data-results]'); used('scan');
      });
      $('[data-csv]').addEventListener('click', () => save('files-by-size.csv', csv([['Path', 'Size in bytes', 'Kind'], ...items.map(i => [i.path, i.file.size, kind(i.path)])])));
    },

    rename() {
      let script = '';
      const names = $('[name=names]');
      picker($('.tool-drop'), items => { names.value = items.map(i => i.path.split('/').pop()).join('\n'); draw(); used('files'); });
      const v = n => $(`[name=${n}]`);
      function draw() {
        const list = names.value.split('\n').map(s => s.replace(/\r$/, '')).filter(s => s.trim());
        const rows = renamePlan(list, { find: v('find').value, replace: v('replace').value, letters: v('letters').value, trim: v('trim').checked, template: v('template').value, start: Math.max(0, parseInt(v('start').value, 10) || 1), digits: parseInt(v('digits').value, 10) || 1 });
        const bad = rows.filter(r => r.problem).length, changed = rows.filter(r => r.from !== r.to).length;
        $('[data-list]').replaceChildren(table(['Now', 'After'], rows.slice(0, 500).map(r => { const td = el('td', r.to, r.problem ? 'clash' : ''); if (r.problem) td.append(el('small', r.problem)); return [r.from, td]; })));
        show('[data-list]', rows.length > 0);
        script = bad ? '' : renameScript(rows);
        $('[data-script]').textContent = script;
        show('[data-results]', !!script);
        say(!rows.length ? 'Choose files or paste names to see a preview.' : bad ? `${count(bad, 'name')} need${bad === 1 ? 's' : ''} fixing before you can rename.` : `${changed.toLocaleString('en-US')} of ${count(rows.length, 'file')} will get a new name.`, bad > 0);
      }
      all('input:not([type=file]),select,textarea').forEach(i => i.addEventListener('input', draw));
      $('[data-copy]').addEventListener('click', e => { copy(script, e.target); used('copy'); });
      draw();
    },

    search() {
      const out = () => {
        const o = {}; all('[name]').forEach(i => { o[i.name] = i.value.trim(); });
        const r = searchQuery(o);
        show('[data-results]', !!r);
        say(r ? r.note : 'Choose at least one thing you remember about the file.');
        if (r) { $('[data-terminal]').textContent = r.terminal; $('[data-spotlight]').textContent = r.spotlight; show('[data-field]', !!r.spotlight); }
      };
      all('[name]').forEach(i => i.addEventListener('input', out));
      $('[data-copy-terminal]').addEventListener('click', e => { copy($('[data-terminal]').textContent, e.target); used('copy-terminal'); });
      $('[data-copy-spotlight]').addEventListener('click', e => { copy($('[data-spotlight]').textContent, e.target); used('copy-search'); });
      out();
    },

    compare() {
      const sides = {}, inside = items => items.map(i => ({ file: i.file, path: i.path.split('/').slice(1).join('/') || i.path }));
      const run = async () => {
        if (!sides.a || !sides.b) return say(sides.a || sides.b ? 'Now choose the other folder.' : '');
        say('Comparing…'); show('[data-results]', false);
        const r = await compareFolders(sides.a.items, sides.b.items, (n, t) => { if (n % 10 === 0 || n === t) progress(n, t); });
        progress(1, 1);
        sums([[r.onlyA.length.toLocaleString('en-US'), `only in ${sides.a.name}`], [r.onlyB.length.toLocaleString('en-US'), `only in ${sides.b.name}`], [r.differ.length.toLocaleString('en-US'), 'same name, different contents'], [r.same.length.toLocaleString('en-US'), 'identical in both']]);
        const rows = [...r.differ.map(i => [i.path, 'Different contents']), ...r.onlyA.map(i => [i.path, `Only in ${sides.a.name}`]), ...r.onlyB.map(i => [i.path, `Only in ${sides.b.name}`]), ...r.same.map(i => [i.path, 'Identical'])];
        $('[data-list]').replaceChildren(table(['File', 'Result'], rows.slice(0, 1000)));
        say((r.differ.length ? `Look at the ${count(r.differ.length, 'file')} with the same name but different contents before you merge.` : 'No conflicts: a merge can’t replace a different file.')
          + (r.unreadable.length ? ` ${count(r.unreadable.length, 'file')} couldn’t be read.` : ''));
        sides.rows = rows; show('[data-results]'); used('compare');
      };
      all('.tool-drop').forEach(zone => picker(zone, items => {
        if (!items.length) return say('No files found in that folder.', true);
        const name = items[0].path.split('/')[0], side = zone.dataset.side;
        sides[side] = { name: sides[side === 'a' ? 'b' : 'a']?.name === name ? `${name} (${side === 'a' ? 'first' : 'second'})` : name, items: inside(items) };
        zone.querySelector('p').textContent = `${name}: ${count(items.length, 'file')}`;
        run();
      }));
      $('[data-csv]').addEventListener('click', () => save('folder-comparison.csv', csv([['File', 'Result'], ...sides.rows])));
    }
  };
  wire[tool.dataset.tool]();
})();
