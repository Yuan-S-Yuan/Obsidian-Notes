import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';

export const fingerprint = data => createHash('sha256').update(data).digest('hex').slice(0, 20);
export const canonical = text => text.normalize('NFC').toLowerCase();
export const imageType = /\.(png|jpe?g|webp|gif|avif|svg|bmp)$/i;
const otherMedia = /\.(pdf|mp3|mp4|webm|ogg|wav|m4a|docx?|pptx?|xlsx?|csv|txt)$/i;
const markdown = /\.md$/i;
const posix = path.posix;
const isIn = (file, folder) => file === folder || file.startsWith(folder + '/');

function includePaths(input) {
  if (!Array.isArray(input)) throw new Error('收录范围必须使用路径数组。');
  return input.map(item => {
    const name = canonical(item.replaceAll('\\', '/').replace(/\/+$/, ''));
    if (name.split('/').some(p => !p || p === '.' || p === '..') || name.includes(':')) {
      throw new Error('请填写仓库相对路径：' + item);
    }
    return name;
  });
}

function filesIn(root, scope) {
  const include = includePaths(scope.include);
  const exclude = includePaths(scope.exclude);
  const files = [];
  function visit(folder) {
    for (const item of fs.readdirSync(path.join(root, folder), { withFileTypes: true })) {
      if (item.name.startsWith('.') || item.isSymbolicLink() || item.name === 'node_modules') continue;
      const id = posix.join(folder, item.name);
      const key = canonical(id);
      if (exclude.some(rule => isIn(key, rule))) continue;
      if (item.isDirectory()) visit(id);
      if (!item.isFile()) continue;
      const selected = !include.length || include.some(rule => isIn(key, rule));
      if ((markdown.test(id) && selected) || imageType.test(id) || otherMedia.test(id)) files.push(id);
    }
  }
  visit('');
  return files.sort();
}

// A checkout's filesystem dates reflect the clone time. Use Git dates for committed notes.
function getDates(root) {
  const dates = new Map();
  if (!fs.existsSync(path.join(root, '.git'))) return dates;
  const git = args => execFileSync('git', ['--no-optional-locks', '-C', root, ...args], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 32 * 1024 * 1024
  });
  try {
    const log = git(['log', '--format=%x00@%ct%x00', '--name-only', '-z', '--', ':(icase)*.md']);
    let date;
    for (const token of log.split('\0')) {
      const name = token.replace(/^\n+/, '');
      if (/^@\d+$/.test(name)) date = new Date(Number(name.slice(1)) * 1000).toISOString();
      else if (name && date && !dates.has(name)) dates.set(name, date);
    }
    for (const file of git(['diff', '--name-only', '-z', 'HEAD', '--', ':(icase)*.md']).split('\0')) {
      dates.delete(file);
    }
  } catch {
    console.warn('Git 时间不可用，改用本机修改日期。');
  }
  return dates;
}

function frontmatter(source, id) {
  const decoded = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const header = /^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/.exec(decoded);
  if (header) {
    try {
      const meta = parse(header[1], { maxAliasCount: 40 }) || {};
      if (typeof meta === 'object' && !Array.isArray(meta)) {
        return { meta, body: decoded.slice(header[0].length) };
      }
    } catch { console.warn('保留无法识别的属性原文：' + id); }
  }
  return { meta: {}, body: decoded };
}

function strings(value) {
  return [value].flat().filter(v => typeof v === 'string').map(s => s.trim()).filter(Boolean);
}
function parseNote(root, id, dates) {
  const file = path.join(root, id);
  const { meta, body } = frontmatter(fs.readFileSync(file, 'utf8'), id);
  const filename = posix.basename(id).replace(markdown, '');
  const first = body.trimStart().match(/^#\s+([^\n]+)/)?.[1]?.trim();
  const title = strings(meta.title)[0] || (first && !/^(?:summary|abstract|摘要)$/i.test(first) ? first : filename);
  const aliases = [...strings(meta.aliases), ...strings(meta.alias)];
  const tags = [...strings(meta.tags), ...strings(meta.tag)].flatMap(t => t.split(/[,\s，]+/))
    .map(t => t.replace(/^#/, '')).filter(Boolean);
  const parts = id.split('/').slice(0, -1);
  const edited = dates.get(id) || fs.statSync(file).mtime.toISOString();
  return { id, title, folder: parts.join('/'), edited, aliases, tags, body, meta,
    headings: [], incoming: new Set(), outgoing: new Set(), missing: new Set() };
}

function indexFiles(files, notes) {
  const paths = new Map();
  const names = new Map();
  function add(key, id) {
    const name = canonical(key);
    if (!names.has(name)) names.set(name, new Set());
    names.get(name).add(id);
  }
  for (const id of files) {
    paths.set(canonical(id), id);
    add(posix.basename(id), id);
  }
  for (const note of notes.values()) {
    for (const alias of [note.title, ...note.aliases]) add(alias + '.md', note.id);
  }
  return function locate(raw, from, wiki) {
    if (!raw) return from.id;
    const key = canonical(raw.trim().replaceAll('\\', '/'));
    const absolute = key.startsWith('/');
    const name = key.replace(/^\/+/, '');
    const plain = markdown.test(name) || imageType.test(name) || otherMedia.test(name) ? name : name + '.md';
    const near = posix.normalize(posix.join(from.folder, plain));
    const direct = wiki || absolute ? [plain, near] : [near, plain];
    for (const item of direct) {
      const exact = paths.get(canonical(item));
      if (exact) return exact;
    }
    // Obsidian permits shortened paths. An ambiguous filename must not link to the wrong paper.
    let matches = [...(names.get(posix.basename(plain)) || [])];
    if (plain.includes('/')) {
      const tail = plain.replace(/^(?:\.\.?\/)+/, '');
      const suffix = matches.filter(id => canonical('/' + id).endsWith('/' + tail));
      if (suffix.length || !imageType.test(plain)) matches = suffix;
    }
    if (matches.length < 2) return matches[0];
    const ancestors = from.folder.split('/');
    const priority = id => {
      const segments = id.split('/');
      let level = 0;
      while (level < ancestors.length && ancestors[level] === segments[level]) level++;
      const book = segments.at(-2);
      const sameBook = book && canonical(posix.basename(from.id)).startsWith(canonical(book));
      return level * 2 + Number(Boolean(sameBook));
    };
    matches.sort((a,b) => priority(b) - priority(a));
    return priority(matches[0]) > priority(matches[1]) ? matches[0] : undefined;
  };
}

export function readVault(root, scope) {
  const files = filesIn(root, scope);
  const dates = getDates(root);
  const notes = new Map();
  for (const id of files.filter(id => markdown.test(id))) {
    const note = parseNote(root, id, dates);
    if (note.meta.publish === false || note.meta.private === true) continue;
    notes.set(id, note);
  }
  const published = files.filter(id => !markdown.test(id) || notes.has(id));
  const locate = indexFiles(published, notes);
  const attachments = new Map();
  function resolve(raw, from, wiki = false) {
    function absent() { from.missing.add(raw); return null; }
    if (/^https?:\/\//i.test(raw)) return { url: raw, external: true, image: true };
    if (/^(mailto:|tel:|zotero:\/\/|obsidian:\/\/)/i.test(raw)) return { url: raw, external: true };
    if (!wiki && /^[a-z][\w+.-]*:/i.test(raw)) return absent();
    let [file, ...fragments] = raw.split('#');
    let fragment = fragments.join('#');
    try { file = decodeURIComponent(file); fragment = decodeURIComponent(fragment); } catch { /* literal % */ }
    const dest = locate(file, from, wiki);
    if (!dest) return absent();
    const note = notes.get(dest);
    if (!note) {
      if (!attachments.has(dest)) {
        const bytes = fs.readFileSync(path.join(root, dest));
        const name = fingerprint(bytes) + posix.extname(dest).toLowerCase();
        attachments.set(dest, 'media/' + name);
      }
      return { url: attachments.get(dest), image: imageType.test(dest) };
    }
    let url = '#/note/' + encodeURIComponent(dest);
    if (fragment) {
      const key = canonical(fragment.trim());
      const top = note.firstHeading && (key === note.firstHeading || key === canonical(note.title));
      const hit = note.headings.find(h => key === canonical(h.text) || key === h.id);
      if (!top && !hit) return absent();
      if (!top) url += '?h=' + encodeURIComponent(hit.id);
    }
    if (from !== note) {
      note.incoming.add(from.id);
      from.outgoing.add(dest);
    }
    return { url, note };
  }
  return { notes, attachments, resolve };
}
