import {
  Search, BookOpen, Library, Bookmark, BookmarkCheck, ListTodo, CircleCheck, Folder, FolderOpen, Link2,
  FileText, Sun, Moon, Monitor, Menu, X, ChevronDown, ChevronRight, ChevronLeft, Settings2,
  PanelLeftClose, PanelLeftOpen, PencilLine, ZoomIn, ZoomOut, Expand, Copy, ExternalLink, Check,
  ArrowUp, ArrowDown, Plus, Minus, Palette, Layers, Waves, RadioTower, Box, Orbit,
  List, LayoutList, CloudDownload, Download, Upload, RotateCcw,
  House, Columns2, ArrowUpToLine
} from 'lucide';

const icons = {
  Search, BookOpen, Library, Bookmark, BookmarkCheck, ListTodo, CircleCheck, Folder, FolderOpen, Link2,
  FileText, Sun, Moon, Monitor, Menu, X, ChevronDown, ChevronRight, ChevronLeft, Settings2,
  PanelLeftClose, PanelLeftOpen, PencilLine, ZoomIn, ZoomOut, Expand, Copy, ExternalLink, Check,
  ArrowUp, ArrowDown, Plus, Minus, Palette, Layers, Waves, RadioTower, Box, Orbit,
  List, LayoutList, CloudDownload, Download, Upload, RotateCcw,
  House, Columns2, ArrowUpToLine
};
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));

export function icon(name, size = 18) {
  const shapes = (icons[name] || icons.FileText).map(([tag, attrs]) => {
    const fields = Object.entries(attrs).map(([key, value]) => `${key}="${esc(value)}"`).join(' ');
    return `<${tag} ${fields}/>`;
  }).join('');
  return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;
}
export function button(action, text, symbol, css = 'bare') {
  return `<button type="button" class="${css}" data-action="${action}" title="${esc(text)}" aria-label="${esc(text)}">${icon(symbol)}</button>`;
}
export function safeLink(value) {
  try {
    const address = new URL(value);
    return ['http:', 'https:'].includes(address.protocol) ? address.href : '';
  } catch { return ''; }
}
export function coverUrl(value) {
  if (!value || typeof value !== 'string') return '';
  if (/^data:image\/(jpeg|webp|png|avif|gif);base64,[A-Za-z0-9+/=]+$/i.test(value)) return value;
  if (/^(?:\.\/)?assets\/[^\\:?#]+$/i.test(value) && !value.includes('..')) return value;
  return safeLink(value);
}
export const { library, settings: defaults } = JSON.parse($('#atlas-data').textContent);
export const articles = new Map(library.items.map(item => [item.id, item]));
export const isPreview = new URLSearchParams(location.search).has('preview') && window.parent !== window;
const prefix = 'yuan-atlas.' + location.pathname.replace(/index\.html$/, '') + '.';
export function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
  catch { return fallback; }
}
export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
export function watchStorage(callback) {
  window.addEventListener('storage', e => {
    if (!e.key || e.key.startsWith(prefix)) callback(e.key?.slice(prefix.length));
  });
}
export function downloadJSON(name, data) {
  const json=JSON.stringify(data,null,2)+'\n';
  const url=URL.createObjectURL(new Blob([json],{type:'application/json;charset=utf-8'}));
  const link=Object.assign(document.createElement('a'),{href:url,download:name});
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
let notice;
export function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => { box.hidden = true; }, 3100);
}
export function href(view, value = '') {
  return '#/' + view + (value ? '/' + encodeURIComponent(value) : '');
}
export const articleUrl = (id, heading = '') => href('note', id) + (heading ? '?h=' + encodeURIComponent(heading) : '');
export function locationInfo() {
  const [route, query] = location.hash.slice(1).replace(/^\//,'').split('?');
  const [view, ...pieces] = route.split('/');
  try {
    return { view: view || 'home', value: decodeURIComponent(pieces.join('/')), h: new URLSearchParams(query).get('h') || '' };
  } catch { return {view:'missing',value:'',h:''}; }
}
export const validNumber = (v, min, max, fallback) => Number.isFinite(Number(v)) ? Math.min(max,Math.max(min,Number(v))) : fallback;
export const fonts = { sans:'无衬线', serif:'宋体', mono:'等宽' };
export const themes = { light:'浅色', dark:'深色', system:'跟随系统' };
export const lightChoices = ['#215d9d','#097467','#7253a6','#a55025','#3c465e'];
export const fontFields = [
  ['size', '正文字号', 14, 26, 1, 'px'],
  ['leading', '行距', 1.4, 2.4, 0.05, ''],
  ['width', '正文宽度', 520, 1100, 20, 'px']
];
export function appearance(input = {}) {
  const style = { ...defaults.appearance, ...input };
  if (!Object.hasOwn(fonts, style.font)) style.font='sans';
  if (!Object.hasOwn(themes, style.theme)) style.theme='system';
  if (!/^#[0-9a-f]{6}$/i.test(style.accent)) style.accent = '#215d9d';
  for (const [key,,min,max] of fontFields) style[key] = validNumber(style[key],min,max,defaults.appearance[key]);
  return style;
}

export function book(config) {
  const chapters = config.chapters.map(ch => ({ ...ch, notes:[] }));
  const assigned = new Map();
  const add = (chapter, id) => {
    if (assigned.has(id) || !articles.has(id)) return;
    chapter.notes.push(articles.get(id));
    assigned.set(id,chapter);
  };
  for (const chapter of chapters) for (const id of chapter.order) add(chapter,id);
  const folders = chapters.flatMap(ch => ch.folders.map(folder=>[folder,ch])).sort(([a],[b])=>b.length-a.length);
  for (const item of articles.values()) {
    if (assigned.has(item.id)) continue;
    const match = folders.find(([folder])=>item.folder===folder || item.folder.startsWith(folder + '/'));
    if (match) { add(match[1],item.id); continue; }
    const folder = item.folder.split('/')[0] || '';
    const id = 'folder-' + folder;
    let group = chapters.find(ch=>ch.id===id);
    if (!group) {
      group = { id, title:folder || '根目录笔记', folders:[folder], order:[], description:'', notes:[] };
      chapters.push(group);
    }
    add(group,item.id);
  }
  const populated = chapters.filter(ch=>ch.notes.length);
  const ordered = populated.flatMap(ch=>ch.notes);
  return { chapters:populated, ordered, assigned };
}

export const displayName = (item, config) => config.labels[item.id]?.trim() || item.title;
export const day = iso => {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('zh-CN', { year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Shanghai' })
    .format(date).replaceAll('/', '.');
};

const loading = new Map();
globalThis.atlasChunks = new Map();
// Local file URLs and Pages both load ordinary scripts. The catalogue never fetches article HTML.
export function chunk(id) {
  if (globalThis.atlasChunks.has(id)) return Promise.resolve(globalThis.atlasChunks.get(id));
  if (loading.has(id)) return loading.get(id);
  const task = new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = 'data/' + id + '.js';
    const done = () => { script.remove(); loading.delete(id); };
    script.onload = () => {
      done();
      if (globalThis.atlasChunks.has(id)) resolve(globalThis.atlasChunks.get(id));
      else reject(new Error('索引与正文版本不一致，请刷新页面。'));
    };
    script.onerror = () => { done(); reject(new Error('未能加载笔记文件，请检查连接或刷新页面。')); };
    document.head.append(script);
  });
  loading.set(id,task);
  return task;
}
