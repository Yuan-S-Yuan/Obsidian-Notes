import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { readVault } from '../lib/archive.mjs';
import { prepare, render } from '../lib/markdown.mjs';

function sample(t, files, rules = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'atlas-test-'));
  t.after(() => rmSync(dir, { recursive:true }));
  for (const [name, data] of Object.entries(files)) {
    const target = path.join(dir, name);
    mkdirSync(path.dirname(target), { recursive:true });
    writeFileSync(target, data);
  }
  const library = readVault(dir, { include:[], exclude:['README.md'], ...rules });
  for (const note of library.notes.values()) prepare(note);
  for (const note of library.notes.values()) Object.assign(note, render(note, library.resolve));
  return library;
}

test('scope and opt-out flags apply before indexing notes and packaging media', t => {
  const { notes, attachments } = sample(t, {
    'README.md':'site guide',
    '.hidden/note.md':'hidden',
    'Shelf/public.md':'# Paper\n\n![[fig.png]]\n\n[[excluded]]',
    'Shelf/excluded.md':'---\npublish: false\n---\nnot in index\n![[other.png]]',
    'Shelf/private.md':'---\nprivate: true\n---\nnot in index',
    'Shelf/Drafts/unsafe.md':'ignored',
    'elsewhere.md':'outside',
    'other.png':'not referenced',
    'fig.png':'referenced'
  }, { include:['Shelf'], exclude:['Shelf/Drafts'] });
  assert.deepEqual([...notes.keys()], ['Shelf/public.md']);
  assert.deepEqual([...attachments.keys()], ['fig.png']);
  assert.deepEqual([...notes.get('Shelf/public.md').missing], ['excluded']);
  assert.throws(() => readVault('.', { include:['../'], exclude:[] }));
});

test('short links distinguish matching filenames and support titles, aliases and subsections', t => {
  const { notes } = sample(t, {
    'A/Notes/Example.md':'[[ISSUES#证据|Evidence]] · [[paper alias#Top]] · [下一节](../ISSUES.md#证据-2)',
    'A/ISSUES.md':'---\naliases: [paper alias]\n---\n# Top\n\n## 证据\n\n## 证据',
    'B/ISSUES.md':'# Another note',
    'README.md':'not a note'
  });
  const article = notes.get('A/Notes/Example.md');
  assert.equal(notes.size,3);
  assert.equal(article.missing.size,0);
  assert.deepEqual([...article.outgoing], ['A/ISSUES.md']);
  assert.equal(notes.get('B/ISSUES.md').incoming.size,0);
  assert.deepEqual([...notes.get('A/ISSUES.md').incoming], [article.id]);
  assert.match(article.content,/ISSUES\.md\?h=.+?-2"/);
  assert.match(article.content,/ISSUES\.md" class="internal">paper alias#Top/);
});

test('render math, tables and callouts while preserving code and escaping active HTML', t => {
  const { notes } = sample(t, {
    'New folder/New.md':[
      '# 公式', '正文 $x^2$ 与 $$x+y$$', '', '> [!tip] 提示', '> 关于结果', '',
      '| A | B |', '|---|---|', '| A | B |', '', '<!-- hidden-marker -->', '后续段落',
      '', '~~~html', '<!-- keep -->', '~~~', '', '<script>alert(1)</script>', '',
      '~~~mermaid','flowchart LR','A --> B','~~~'
    ].join('\n')
  });
  const note = [...notes.values()][0];
  assert.equal(note.formulas,2);
  assert.equal(note.diagrams,1);
  assert.match(note.content,/class="matrix"/);
  assert.match(note.content,/class="aside aside-tip"/);
  assert.match(note.content,/keep/);
  assert.match(note.content,/后续段落/);
  assert.doesNotMatch(note.content,/hidden-marker|<script>/);
  const svg = Buffer.from(note.content.match(/base64,([^"]+)"/)[1],'base64').toString();
  assert.doesNotMatch(svg,/fonts\.googleapis\.com/);
});
