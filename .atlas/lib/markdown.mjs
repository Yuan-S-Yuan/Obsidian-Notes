import MarkdownIt from 'markdown-it';
import { tex } from '@mdit/plugin-tex';
import { cjkFriendly } from '@mdit/plugin-cjk-friendly';
import footnote from 'markdown-it-footnote';
import mark from 'markdown-it-mark';
import katex from 'katex';
import { renderMermaidSVG } from 'beautiful-mermaid';
import { canonical } from './archive.mjs';

const md = new MarkdownIt({ html: false, linkify: true, breaks: true });
export const escape = md.utils.escapeHtml;
const labels = {
  note: '笔记', tip: '提示', warning: '注意', important: '重点', abstract: '摘要',
  summary: '概括', info: '说明', question: '问题', example: '示例', danger: '警告'
};

function math(source, displayMode, env) {
  try {
    const html = katex.renderToString(source.trim(), {
      displayMode, trust: false, strict: 'ignore', maxExpand: 2000, maxSize: 100
    });
    env.formulas++;
    return html;
  } catch (error) {
    env.warnings.push('公式保留为原文：' + error.message.slice(0, 95));
    return '<code class="tex-source">' + escape(source) + '</code>';
  }
}

md.use(cjkFriendly).use(footnote).use(mark).use(tex, { render: math, mathFence: true });

// Obsidian also accepts a display equation following text on the same line.
md.inline.ruler.before('math_inline_dollar', 'embedded_display', (state, silent) => {
  if (!state.src.startsWith('$$', state.pos)) return false;
  const end = state.src.indexOf('$$', state.pos + 2);
  if (end < 0 || end + 2 > state.posMax) return false;
  if (!silent) state.push('embedded_display', 'math', 0).content = state.src.slice(state.pos + 2, end);
  state.pos = end + 2;
  return true;
});
md.renderer.rules.embedded_display = (tokens, i, options, env) => math(tokens[i].content, true, env);

md.inline.ruler.before('link', 'wikilink', (state, silent) => {
  const embed = state.src.startsWith('![[', state.pos);
  if (!embed && !state.src.startsWith('[[', state.pos)) return false;
  const start = state.pos + (embed ? 3 : 2);
  const end = state.src.indexOf(']]', start);
  if (end < start + 1 || end + 2 > state.posMax) return false;
  const raw = state.src.slice(start, end);
  if (raw.includes('\n')) return false;
  if (!silent) {
    const [target, ...rest] = raw.split('|');
    const alias = rest.join('|').trim();
    const token = state.push('wikilink', '', 0);
    token.content = alias || target.split('/').at(-1).replace(/\.md(?=#|$)/i, '');
    token.meta = { embed, target: target.trim(), alias };
  }
  state.pos = end + 2;
  return true;
});

function figure(asset, alt, size = '') {
  const width = size.match(/^(\d+)(?:x\d+)?$/)?.[1];
  const max = width ? ' style="max-width:min(100%,' + width + 'px)"' : '';
  return `<img loading="lazy" decoding="async" src="${escape(asset.url)}" alt="${escape(alt)}"${max}>`;
}
function broken(label, value) {
  return `<span class="unresolved" title="找不到目标：${escape(value)}">${escape(label)}</span>`;
}
function linkAttributes(hit) {
  if (hit.note) return 'class="internal"';
  if (hit.external) return 'target="_blank" rel="noopener noreferrer"';
  return 'download';
}
md.renderer.rules.wikilink = (tokens, i, options, env) => {
  const token = tokens[i];
  const { target, embed, alias } = token.meta;
  const hit = env.resolve(target, env.note, true);
  if (!hit) return broken(token.content, target);
  if (embed && hit.image) return figure(hit, alias && !/^\d/.test(alias) ? alias : target.split('/').at(-1), alias);
  return `<a href="${escape(hit.url)}" ${linkAttributes(hit)}>${escape(token.content)}</a>`;
};
md.renderer.rules.image = (tokens, i, options, env) => {
  const token = tokens[i];
  const raw = token.attrGet('src') || '';
  const hit = env.resolve(raw, env.note);
  return hit?.image ? figure(hit, token.content) : broken(token.content || raw, raw);
};
md.renderer.rules.link_open = (tokens, i, options, env) => {
  const raw = tokens[i].attrGet('href') || '';
  const hit = env.resolve(raw, env.note);
  if (!hit) return `<a class="unresolved" title="找不到目标：${escape(raw)}">`;
  return `<a href="${escape(hit.url)}" ${linkAttributes(hit)}>`;
};

const codeFence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, i, options, env, renderer) => {
  const original = codeFence(tokens, i, options, env, renderer);
  if (tokens[i].info.trim() !== 'mermaid') return original;
  try {
    const input = tokens[i].content.replace(/-\.(?!->)([^.|\r\n]+?)\.->/g, '-.->|$1|');
    const svg = renderMermaidSVG(input, {
      bg: '#f7faff', fg: '#132e4e', accent: '#2063ad', font: 'Microsoft YaHei'
    }).replace(/@import\s+url\([^)]*\);/g, '');
    env.diagrams++;
    const src = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
    return `<figure class="diagram"><img alt="流程图" src="${src}"><details><summary>流程图源码</summary>${original}</details></figure>`;
  } catch (err) {
    env.warnings.push('流程图保留为源码：' + err.message);
    return original;
  }
};

md.renderer.rules.table_open = () => '<div class="matrix" role="region" aria-label="数据表" tabindex="0"><table>';
md.renderer.rules.table_close = () => '</table></div>\n';

function textOf(parts) {
  return (parts || []).map(t => {
    if (['softbreak', 'hardbreak'].includes(t.type)) return ' ';
    if (t.type === 'html_inline') return '';
    return t.content;
  }).join('').trim();
}

function formatBlock(tokens, i) {
  const container = tokens[i - 2];
  const line = tokens[i];
  if (tokens[i - 1]?.type !== 'paragraph_open' || line.children[0]?.type !== 'text') return;
  const lead = line.children[0];
  if (container?.type === 'blockquote_open') {
    const callout = lead.content.match(/^\[!(\w+)\][+-]?\s*/);
    if (!callout) return;
    const type = callout[1].toLowerCase();
    container.attrSet('class', 'aside aside-' + type);
    lead.content = lead.content.slice(callout[0].length);
    let split = line.children.findIndex(t => t.type === 'softbreak' || t.type === 'hardbreak');
    if (split < 0) split = line.children.length;
    if (!textOf(line.children.slice(0, split))) lead.content = labels[type] || type;
    line.children.splice(split, 1, { type: 'html_inline', content: '</strong>', nesting: 0 });
    line.children.unshift({ type: 'html_inline', content: '<strong class="aside-label">', nesting: 0 });
  }
  if (container?.type === 'list_item_open') {
    const box = lead.content.match(/^\[([ xX])\]\s+/);
    if (!box) return;
    lead.content = lead.content.slice(box[0].length);
    container.attrSet('class', 'task');
    const checked = box[1] === ' ' ? '' : ' checked';
    line.children.unshift({ type: 'html_inline', content: '<input type="checkbox" disabled' + checked + '>', nesting: 0 });
  }
}

const slug = text => canonical(text).trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, '') || 'heading';

// Parse every heading before resolving links, including forward references and same-page links.
export function prepare(note) {
  const tokens = md.parse(note.body, {});
  // Remove standalone annotation lines without eating prose or examples inside code fences.
  for (const token of tokens) {
    if (token.type !== 'inline' || !token.content.includes('<!--')) continue;
    const clean = token.content.replace(/^[ \t]*<!--[^\r\n]*?-->[ \t]*$(?:\n)?/gm, '');
    if (clean === token.content) continue;
    token.content = clean;
    token.children = md.parseInline(clean, {})[0].children;
  }
  const anchors = new Set();
  const search = [{ id: '', text: [] }];
  const tags = new Set(note.tags);
  let images = 0;
  for (let i = 0; i < tokens.length; i++) {
    const current = tokens[i];
    if (current.type === 'fence' || current.type === 'code_block' || current.type === 'math_block') {
      search.at(-1).text.push(current.content.trim());
    }
    if (current.type !== 'inline') continue;
    formatBlock(tokens, i);
    const text = textOf(current.children);
    const previous = tokens[i - 1];
    if (previous?.type === 'heading_open' && text) {
      const base = slug(text);
      let id = base;
      for (let suffix = 2; anchors.has(id); suffix++) id = base + '-' + suffix;
      anchors.add(id);
      previous.attrSet('id', id);
      const isTitle = i === 1 && text === note.title && previous.tag === 'h1';
      if (isTitle) {
        previous.attrSet('class', 'source-title');
        note.firstHeading = id;
      } else {
        note.headings.push({ id, text, level: Number(previous.tag[1]) });
        search.push({ id, text: [] });
      }
    }
    for (const part of current.children) {
      if (part.type === 'image' || (part.type === 'wikilink' && part.meta.embed)) images++;
      if (part.type !== 'text') continue;
      for (const match of part.content.matchAll(/(?:^|\s)#([\p{L}\d/_-]+)/gu)) {
        if (/\p{L}/u.test(match[1])) tags.add(match[1]);
      }
    }
    if (text) search.at(-1).text.push(text);
  }
  note.tags = [...tags];
  note.search = search.map(s => [s.id, s.text.join(' ').replace(/\s+/g, ' ')]).filter(s => s[1]);
  note.minutes = Math.max(1, Math.ceil(note.search.map(s => s[1]).join(' ').match(/\p{Script=Han}|[\p{L}\d_]+/gu)?.length / 360 || 1));
  note.images = images;
  note.tokens = tokens;
}

export function render(note, resolve) {
  const context = { note, resolve, formulas: 0, diagrams: 0, warnings: [] };
  const content = md.renderer.render(note.tokens, md.options, context);
  for (const warning of context.warnings) console.warn(note.id, warning);
  return { content, formulas: context.formulas, diagrams: context.diagrams };
}
