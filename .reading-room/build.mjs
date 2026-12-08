import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { md, escape, plainInline } from './markdown.mjs';

const project = path.dirname(fileURLToPath(import.meta.url));
const embedded = path.basename(project) === '.reading-room';
const defaultVault = embedded ? path.dirname(project) : 'D:\\Obsidian-Notes';
const vault = fs.realpathSync(path.resolve(process.argv[2] || process.env.OBSIDIAN_VAULT || defaultVault));
const data = path.join(project, 'site', 'data');
const assets = path.join(data, 'assets');
const posix = path.posix;
const lower = value => value.normalize('NFC').toLowerCase();
const noteExt = /\.md$/i;
const imgExt = /\.(?:avif|bmp|gif|ico|jpe?g|png|webp|svg)$/i;
const attachmentExt = /\.(?:docx?|xlsx?|pptx?|pdf|csv|txt|mp[34]|wav|ogg|webm|m4a)$/i;
const list = value => (Array.isArray(value) ? value : (typeof value === 'string' ? [value] : []))
  .filter(v => typeof v === 'string').map(v => v.trim()).filter(Boolean);

const insideVault = path.relative(vault, project);
const output = path.join(project, 'site');
const outputInsideVault = insideVault !== '..' && !insideVault.startsWith('..' + path.sep) && !path.isAbsolute(insideVault);
// The repository integration lives in a hidden top-level folder skipped by scan().
if ((outputInsideVault && insideVault !== '.reading-room') || vault === output || vault.startsWith(output + path.sep)) {
  throw new Error('请选择独立于网页输出目录的 Obsidian 仓库。');
}
const content = JSON.parse(fs.readFileSync(path.join(project, 'content.json'), 'utf8').replace(/^\uFEFF/, ''));
function selections(key) {
  if (!Array.isArray(content[key])) throw new Error('content.json 的 ' + key + ' 必须是路径数组。');
  return content[key].map(entry => {
    if (typeof entry !== 'string') throw new Error('content.json 的每项都应是仓库相对路径。');
    const value = lower(entry.trim().replaceAll('\\', '/').replace(/\/+$/, ''));
    if (!value || value.startsWith('/') || /^[a-z]:/.test(value) || value.split('/').some(part => !part || part === '..' || part === '.')) {
      throw new Error('无效的仓库相对路径：' + entry);
    }
    return value;
  });
}
const included = selections('include');
const excluded = selections('exclude');
function matches(id, paths) {
  const value = lower(id);
  return paths.some(s => value === s || value.startsWith(s + '/'));
}
function scan(dir) {
  const entries = fs.readdirSync(path.join(vault, dir), { withFileTypes: true });
  return entries.flatMap(entry => {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) return [];
    const id = posix.join(dir, entry.name);
    if (matches(id, excluded)) return [];
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : scan(id);
    if (noteExt.test(id) && included.length && !matches(id, included)) return [];
    return entry.isFile() && (noteExt.test(id) || imgExt.test(id) || attachmentExt.test(id)) ? [id] : [];
  });
}

// The OS releases this reservation even when a build is force-closed. Hold it
// through the snapshot replacement and cleanup so another build cannot remove
// the first build's newly copied attachments.
const key = createHash('sha256').update(lower(fs.realpathSync(project))).digest('hex').slice(0, 20);
const lockName = 'obsidian-reading-room-' + key;
let endpoint = { host: '127.0.0.1', port: 49152 + (parseInt(key.slice(0, 4), 16) % 16384), exclusive: true };
if (process.platform === 'win32') endpoint = { path: '//./pipe/' + lockName };
if (process.platform === 'linux') endpoint = { path: '\0' + lockName };
const lock = net.createServer(socket => socket.destroy());
await new Promise((resolve, reject) => {
  lock.once('error', error => reject(error.code === 'EADDRINUSE'
    ? new Error('更新正在运行。请等当前窗口完成后再更新。') : error));
  lock.listen(endpoint, resolve);
});
lock.unref();

const ids = scan('').sort();
const idsByPath = new Map(ids.map(id => [lower(id), id]));
const byName = new Map();
function indexName(name, id) {
  const key = lower(name);
  if (!byName.has(key)) byName.set(key, new Set());
  byName.get(key).add(id);
}
for (const id of ids) indexName(posix.basename(id), id);
const notesById = new Map();
const backlinks = new Map();
const unresolved = new Map();
const usedAssets = new Map();
fs.mkdirSync(assets, { recursive: true });

function metadataAndBody(raw, id) {
  const body = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const match = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(body);
  if (match) {
    try {
      const props = parseYaml(match[1]) || {};
      if (typeof props === 'object' && !Array.isArray(props)) return [props, body.slice(match[0].length)];
    } catch {
      console.warn('无法解析此笔记的 YAML 属性，已保留原文', id);
    }
  }
  return [{}, body];
}
const slug = value => lower(value.trim()).replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]+/gu, '') || 'section';
for (const id of ids.filter(id => noteExt.test(id))) {
  const full = path.join(vault, id);
  const [props, body] = metadataAndBody(fs.readFileSync(full, 'utf8'), id);
  const tokens = md.parse(body, {});
  const folder = posix.dirname(id) === '.' ? '' : posix.dirname(id);
  const stem = posix.basename(id).replace(noteExt, '');
  const title = typeof props.title === 'string' && props.title.trim() || stem;
  for (const alias of [title, ...list(props.aliases), ...list(props.alias)]) indexName(alias + '.md', id);
  const tags = new Set([...list(props.tags), ...list(props.tag)].flatMap(v => v.split(/[,\s]+/)).map(t => t.replace(/^#/, '')).filter(Boolean));
  const headings = [];
  const usedIds = new Set();
  const headingMap = new Map();
  const searchable = [title, ...list(props.aliases)];
  let summary = typeof props.description === 'string' ? props.description : '';
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'fence' || token.type === 'code_block' || token.type === 'math_block') searchable.push(token.content);
    if (token.type !== 'inline') continue;
    const content = plainInline(token).trim();
    if (!content) continue;
    searchable.push(content);
    if (!summary && tokens[i - 1]?.type === 'paragraph_open' && content.length > 18) summary = content;
    for (const child of token.children) {
      if (child.type !== 'text') continue;
      for (const match of child.content.matchAll(/(?:^|\s)#([\p{L}\p{N}_/-]*[\p{L}_/-][\p{L}\p{N}_/-]*)/gu)) tags.add(match[1]);
    }
    if (tokens[i - 1]?.type !== 'heading_open') continue;
    const head = tokens[i - 1];
    const base = slug(content);
    let anchor = base;
    let serial = 1;
    while (usedIds.has(anchor)) anchor = base + '-' + (++serial);
    usedIds.add(anchor);
    head.attrSet('id', anchor);
    headings.push({ id: anchor, text: content, level: Number(head.tag.slice(1)) });
    if (!headingMap.has(lower(content))) headingMap.set(lower(content), anchor);
    headingMap.set(anchor, anchor);
  }
  summary = summary || headings[0]?.text || '';
  const text = [...searchable, ...tags, ...Object.values(props).filter(v => typeof v === 'string' || typeof v === 'number')].join('\n');
  const note = {id, title, folder, topic: folder.split('/')[0] || '未分类', tags: [...tags],
    mtime: fs.statSync(full).mtime.toISOString(), summary: summary.replace(/\s+/g, ' ').slice(0, 200), text, headings};
  notesById.set(id, {note, props, headingMap, tokens});
  backlinks.set(id, new Set());
}

// Prefer exact paths, then a unique vault-relative suffix. For repeated attachment
// filenames the closest folder and the paper's own asset directory disambiguate.
function choose(candidates, from) {
  if (!candidates.length) return;
  if (candidates.length === 1) return candidates[0];
  const segments = lower(from).split('/');
  const paper = segments.pop().replace(noteExt, '').replace(/[^\p{L}\p{N}]/gu, '');
  const score = id => {
    const parts = lower(id).split('/').slice(0, -1);
    let common = 0;
    while (common < parts.length && parts[common] === segments[common]) common++;
    const group = (parts.at(-1) || '').replace(/[^\p{L}\p{N}]/gu, '');
    return common * 4 + (group && paper.startsWith(group) ? 2 : 0);
  };
  const ranked = candidates.map(id => [score(id), id]).sort((a, b) => b[0] - a[0]);
  if (ranked[0][0] > ranked[1][0]) return ranked[0][1];
}
function lookup(rawPath, from, wiki) {
  if (!rawPath) return from;
  const query = lower(rawPath.replaceAll('\\', '/')).trim();
  const rootRelative = query.replace(/^\/+/, '');
  const paths = [rootRelative];
  if (!noteExt.test(query) && !imgExt.test(query) && !attachmentExt.test(query)) paths.unshift(rootRelative + '.md');
  for (const candidate of paths) {
    const nearby = posix.normalize(posix.join(posix.dirname(from), candidate));
    const exactKeys = (wiki || query.startsWith('/')) ? [candidate, nearby] : [nearby, candidate];
    for (const key of exactKeys) {
      const found = idsByPath.get(lower(key));
      if (found) return found;
    }
    const filename = posix.basename(candidate);
    const alternatives = [...(byName.get(filename) || [])];
    const suffix = candidate.replace(/^(?:\.\.?\/)+/, '');
    const matching = alternatives.filter(id => lower(id).endsWith('/' + suffix) || lower(id) === suffix);
    const found = choose(matching, from);
    if (found) return found;
    // Obsidian can resolve older attachment links by filename after an asset moves.
    if (!candidate.includes('/') || imgExt.test(candidate)) {
      const fallback = choose(alternatives, from);
      if (fallback) return fallback;
    }
  }
}
function assetURL(id) {
  if (!usedAssets.has(id)) {
    const bytes = fs.readFileSync(path.join(vault, id));
    const hash = createHash('sha256').update(bytes).digest('hex');
    const name = hash + lower(posix.extname(id));
    const target = path.join(assets, name);
    if (!fs.existsSync(target)) {
      const temp = target + '.' + randomUUID() + '.tmp';
      fs.writeFileSync(temp, bytes);
      fs.renameSync(temp, target);
    }
    usedAssets.set(id, name);
  }
  return 'data/assets/' + usedAssets.get(id);
}
function resolve(raw, wiki, from) {
  if (/^(?:https?:\/\/|\/\/)/i.test(raw)) return {href: raw, image: true};
  if (/^(?:mailto:|tel:|zotero:\/\/|obsidian:\/\/)/i.test(raw)) return {href: raw};
  const missing = () => {
    if (!unresolved.has(from)) unresolved.set(from, new Set());
    unresolved.get(from).add(raw);
    return null;
  };
  if (/^[a-z][a-z\d+.-]*:/i.test(raw) && !wiki) return missing();
  let file = raw, fragment = '';
  const hash = file.indexOf('#');
  if (hash >= 0) {
    fragment = file.slice(hash + 1);
    file = file.slice(0, hash);
  }
  try { file = decodeURIComponent(file); fragment = decodeURIComponent(fragment); } catch { /* keep literal percent signs */ }
  const target = lookup(file, from, wiki);
  if (!target) return missing();
  if (!noteExt.test(target)) return {href: assetURL(target), image: imgExt.test(target)};
  let href = '#/note/' + encodeURIComponent(target);
  if (fragment) {
    const dest = notesById.get(target);
    const anchor = dest.headingMap.get(lower(fragment.trim())) || dest.headingMap.get(slug(fragment));
    if (!anchor) return missing();
    href += '?h=' + encodeURIComponent(anchor);
  }
  if (target !== from) backlinks.get(target).add(from);
  return {href};
}

function propertiesHTML(props) {
  const rows = Object.entries(props).filter(([key, value]) => key !== 'title' && value !== null && value !== '');
  if (!rows.length) return '';
  return '<details class="note-properties"><summary>笔记属性</summary><dl>' + rows.map(([key, value]) => {
    const repr = Array.isArray(value) ? value.join(' · ') : typeof value === 'object' ? JSON.stringify(value) : String(value);
    let url = /^(https?:\/\/|zotero:\/\/)/i.test(repr) ? repr : '';
    if (key.toLowerCase() === 'doi' && /^10\.\d{4,9}\//.test(repr)) url = 'https://doi.org/' + repr;
    const cell = url ? '<a href="' + escape(url) + '">' + escape(repr) + '</a>' : escape(repr);
    return '<dt>' + escape(key) + '</dt><dd>' + cell + '</dd>';
  }).join('') + '</dl></details>\n';
}
for (const {note, props, tokens} of notesById.values()) {
  const mathErrors = new Set();
  note.html = propertiesHTML(props) + md.renderer.render(tokens, md.options,
    {id: note.id, resolve: (raw, wiki) => resolve(raw, wiki, note.id), mathErrors});
  if (mathErrors.size) {
    console.warn(note.id + ' 中有公式按原文显示：');
    for (const message of mathErrors) console.warn('  ' + message);
  }
}
for (const [from, targets] of unresolved) {
  console.warn('未解析的引用：' + from);
  for (const target of targets) console.warn('  ' + target);
}
const notes = Array.from(notesById.values(), ({note}) => ({...note, backlinks: [...backlinks.get(note.id)].sort()}));
const snapshot = {notes, builtAt: new Date().toISOString(), vaultName: path.basename(vault)};
const temp = path.join(data, 'vault-' + randomUUID() + '.tmp');
fs.writeFileSync(temp, 'window.VAULT = ' + JSON.stringify(snapshot) + ';\n');
fs.renameSync(temp, path.join(data, 'vault.js'));
const retained = new Set(usedAssets.values());
for (const name of fs.readdirSync(assets)) {
  if (/^[a-f\d]{64}\.[a-z\d]+$/.test(name) && !retained.has(name)) fs.unlinkSync(path.join(assets, name));
}
console.log('已生成 ' + notes.length + ' 篇笔记，引用 ' + usedAssets.size + ' 个库内附件。');
lock.close();
