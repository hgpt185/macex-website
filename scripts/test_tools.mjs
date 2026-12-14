// node scripts/test_tools.mjs: checks the logic behind /tools/, and runs the rename script in a real folder.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';

const box = { module: { exports: {} }, TextEncoder, Uint8Array, Date, console };
vm.runInNewContext(readFileSync(new URL('../tools/tools.js', import.meta.url), 'utf8'), box);
const T = box.module.exports;
const plain = v => JSON.parse(JSON.stringify(v));

assert.equal(T.size(999), '999 bytes');
assert.equal(T.size(5_000_000), '5.0 MB');
assert.equal(T.size(999_999), '1.0 MB');
assert.equal(T.kind('a/b/photo.HEIC'), 'Images');
assert.equal(T.kind('Setup.dmg'), 'Installers');

// Renaming
assert.equal(T.newName('IMG_1.JPG', { find: 'IMG_', replace: 'Trip ' }, 0), 'Trip 1.JPG');
assert.equal(T.newName('a.b.txt', { template: '{n} {name}', start: 9, digits: 3 }, 1), '010 a.b.txt');
assert.equal(T.newName('x.txt', { template: "$& {name}" }, 0), '$& x.txt');
assert.match(T.renamePlan(['a.txt', 'A 1.txt'], { template: 'same' })[0].problem, /Same name/);
assert.match(T.renamePlan(['a.txt'], { template: 'a/b' })[0].problem, /can’t contain/);

const dir = mkdtempSync(join(tmpdir(), 'macex-rename-'));
try {
  const rename = (files, options, extra = []) => {
    const d = mkdtempSync(join(dir, 'case-'));
    [...files, ...extra].forEach(f => writeFileSync(join(d, f), f));
    execFileSync('/bin/sh', ['-c', T.renameScript(T.renamePlan(files, options)) + '\ntrue'], { cwd: d });
    return Object.fromEntries(readdirSync(d).sort().map(f => [f, readFileSync(join(d, f), 'utf8')]));
  };
  // Numbers that shift onto names still in use: nothing is lost.
  assert.deepEqual(rename(['1.txt', '2.txt', '3.txt'], { template: '{n}', start: 2 }), { '2.txt': '1.txt', '3.txt': '2.txt', '4.txt': '3.txt' });
  // Only letter case changes.
  assert.deepEqual(rename(['Photo.txt'], { letters: 'lower' }), { 'photo.txt': 'Photo.txt' });
  // Quotes, spaces, $ and a leading dash are taken literally.
  assert.deepEqual(rename(["it's $HOME.txt", '-rf.txt'], { template: 'x {name}' }), { "x -rf.txt": '-rf.txt', "x it's $HOME.txt": "it's $HOME.txt" });
  // A file that wasn't selected is never overwritten.
  assert.deepEqual(rename(['a.txt'], { template: 'b' }, ['b.txt']), { 'a.txt': 'a.txt', 'b.txt': 'b.txt' });
} finally { rmSync(dir, { recursive: true, force: true }); }

// Search builder
const q = T.searchQuery({ name: 'it\'s "q"', kind: 'pdf', min: '5', date: 'added', when: 'within', days: '7', folder: 'downloads' });
assert.equal(q.terminal, `mdfind -onlyin ~/Downloads 'kMDItemFSName == "*it'\\''s \\"q\\"*"cd && kMDItemContentTypeTree == "com.adobe.pdf" && kMDItemFSSize >= 5000000 && kMDItemDateAdded >= $time.today(-7)'`);
assert.match(q.note, /date added/);
assert.equal(T.searchQuery({ name: 'x', kind: 'movie', max: '2.5' }).spotlight, 'filename:x kind:movie size:<=2500000');
assert.equal(T.searchQuery({}), null);
if (process.platform === 'darwin') {
  for (const kind of ['pdf', 'image', 'movie', 'audio', 'presentation', 'spreadsheet', 'archive', 'installer', 'folder', 'app'])
    for (const date of ['modified', 'created', 'added'])
      for (const when of ['within', 'older'])
        assert.match(execFileSync('/bin/sh', ['-c', T.searchQuery({ name: 'a"b', text: "it's", kind, min: 1, max: 9, date, when, days: 30, folder: 'desktop' }).terminal.replace('mdfind', 'mdfind -count')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), /^\d+\s*$/);
}

// Duplicates and folder comparison
const file = (path, text) => ({ path, file: new Blob([text]) });
const big = 'x'.repeat(70_000);
const dup = await T.findDuplicates([file('a', 'one'), file('b', 'one'), file('c', 'two'), file('d', big + '1'), file('e', big + '2'), file('f', big + '1'), file('g', ''), file('h', '')]);
assert.deepEqual(plain(dup.groups.map(g => g.map(i => i.path))), [['d', 'f'], ['a', 'b']]);
const cmp = await T.compareFolders([file('x', '1'), file('y', '1'), file('n/z', '1')], [file('X', '1'), file('y', '2'), file('w', '1')]);
assert.deepEqual(plain(Object.fromEntries(['onlyA', 'onlyB', 'same', 'differ'].map(k => [k, cmp[k].map(i => i.path)]))), { onlyA: ['n/z'], onlyB: ['w'], same: ['x'], differ: ['y'] });
console.log('Tools: all checks passed.');
