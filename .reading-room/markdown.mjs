import MarkdownIt from 'markdown-it';
import katex from 'katex';
import { renderMermaidSVG } from 'beautiful-mermaid';

export const md = new MarkdownIt({ html: false, linkify: true });
export const escape = md.utils.escapeHtml;

function wikiLink(state, silent) {
  const start = state.pos;
  const embed = state.src.startsWith('![[', start);
  if (!embed && !state.src.startsWith('[[', start)) return false;
  const contentStart = start + (embed ? 3 : 2);
  const end = state.src.indexOf(']]', contentStart);
  if (end < 0 || end + 2 > state.posMax) return false;
  const value = state.src.slice(contentStart, end);
  if (!value.trim() || value.includes('\n')) return false;
  if (!silent) {
    const [target, ...label] = value.split('|');
    const token = state.push('wiki_link', '', 0);
    token.meta = { target: target.trim(), label: label.join('|').trim(), embed };
    token.content = token.meta.label || target.split('/').pop();
  }
  state.pos = end + 2;
  return true;
}
md.inline.ruler.before('link', 'wiki_link', wikiLink);

function mathInline(state, silent) {
  const start = state.pos;
  if (state.src[start] !== '$') return false;
  const display = state.src[start + 1] === '$';
  const size = display ? 2 : 1;
  if (!display && /\s/.test(state.src[start + 1] || ' ')) return false;
  let end = start + size;
  while ((end = state.src.indexOf('$'.repeat(size), end)) !== -1 && end < state.posMax) {
    let slashes = 0;
    for (let i = end - 1; state.src[i] === '\\'; i--) slashes++;
    if ((slashes % 2 === 0) && (display || !/\s/.test(state.src[end - 1]))) break;
    end += size;
  }
  if (end < 0 || end + size > state.posMax || end === start + size) return false;
  const content = state.src.slice(start + size, end);
  if (!display && content.includes('\n')) return false;
  if (!silent) {
    const token = state.push('math_inline', '', 0);
    token.content = content;
    token.meta = { display };
  }
  state.pos = end + size;
  return true;
}
md.inline.ruler.before('escape', 'math_inline', mathInline);

function mathBlock(state, start, end, silent) {
  const first = state.src.slice(state.bMarks[start] + state.tShift[start], state.eMarks[start]).trim();
  if (!first.startsWith('$$')) return false;
  let last = start;
  let line = first.slice(2);
  const parts = [];
  for (;;) {
    const close = line.indexOf('$$');
    if (close !== -1) {
      if (line.slice(close + 2).trim()) return false;
      parts.push(line.slice(0, close));
      break;
    }
    parts.push(line);
    last++;
    if (last >= end || (state.sCount[last] < state.blkIndent && !state.isEmpty(last))) return false;
    line = state.getLines(last, last + 1, state.blkIndent, false);
  }
  if (silent) return true;
  const token = state.push('math_block', '', 0);
  token.block = true;
  token.map = [start, last + 1];
  token.content = parts.join('\n').trim();
  state.line = last + 1;
  return true;
}
md.block.ruler.before('fence', 'math_block', mathBlock, { alt: ['paragraph', 'blockquote', 'list'] });

function mathHTML(tex, display, block, env) {
  const tag = block ? 'div' : 'span';
  let body;
  try {
    body = katex.renderToString(tex, {
      displayMode: display, throwOnError: true, trust: false, strict: 'ignore',
      output: 'htmlAndMathml', maxSize: 100, maxExpand: 1500
    });
  } catch (error) {
    env.mathErrors.add(error.message.replace(/[\r\n]+/g, ' ').slice(0, 160));
    body = '<code title="公式原文">' + escape(tex) + '</code>';
  }
  return '<' + tag + ' class="' + (display ? 'math-block' : 'math-inline') + '">' + body + '</' + tag + '>';
}
md.renderer.rules.math_block = (ts, i, opts, env) => mathHTML(ts[i].content, true, true, env) + '\n';
md.renderer.rules.math_inline = (ts, i, opts, env) => mathHTML(ts[i].content, ts[i].meta.display, false, env);

md.renderer.rules.wiki_link = (ts, i, opts, env) => {
  const {target, label, embed} = ts[i].meta;
  const url = env.resolve(target, true);
  const name = label || target.split('/').pop().replace(/\.md(?=#|$)/i, '');
  if (!url) return missing(name, target);
  if (embed && url.image) {
    const size = /^(\d{1,4})(?:x(\d{1,4}))?$/.exec(label);
    const dimensions = size ? ' width="' + size[1] + '"' + (size[2] ? ' height="' + size[2] + '"' : '') : '';
    const alt = (label && !size) ? label : target.split('/').pop();
    return '<img loading="lazy" src="' + escape(url.href) + '" alt="' + escape(alt) + '"' + dimensions + '>';
  }
  return '<a href="' + escape(url.href) + '">' + escape(name) + '</a>';
};

function missing(name, target) {
  return '<span class="unresolved-link" title="' + escape('库内未找到 ' + target) + '">' + escape(name) + '</span>';
}
const originalImage = md.renderer.rules.image;
md.renderer.rules.image = (ts, i, opts, env, renderer) => {
  const token = ts[i];
  const target = token.attrGet('src');
  const url = env.resolve(target, false);
  if (!url?.image) return missing(token.content || target, target);
  token.attrSet('src', url.href);
  token.attrSet('loading', 'lazy');
  return originalImage(ts, i, opts, env, renderer);
};
md.renderer.rules.link_open = (ts, i, opts, env, renderer) => {
  const token = ts[i];
  const target = token.attrGet('href');
  const url = env.resolve(target, false);
  if (url) token.attrSet('href', url.href);
  else {
    token.attrs = (token.attrs || []).filter(([key]) => key !== 'href');
    token.attrSet('class', 'unresolved-link');
    token.attrSet('title', '库内未找到或不支持此链接 ' + target);
  }
  return renderer.renderToken(ts, i, opts);
};

export function plainInline(token) {
  if (!token.children) return token.content || '';
  return token.children.map(child => {
    if (child.type === 'softbreak' || child.type === 'hardbreak') return ' ';
    return plainInline(child);
  }).join('');
}

const calloutNames = { abstract: '摘要', summary: '概要', info: '信息', note: '笔记', warning: '注意', tip: '提示', important: '重要' };
md.core.ruler.after('inline', 'obsidian_blocks', state => {
  const tokens = state.tokens;
  for (let i = 0; i < tokens.length; i++) {
    const inline = tokens[i + 2];
    if (tokens[i].type === 'blockquote_open' && inline?.type === 'inline') {
      const first = inline.children[0];
      const match = first?.type === 'text' && /^\[!([\w-]+)\][+-]?\s*/.exec(first.content);
      if (match) {
        const kind = match[1].toLowerCase();
        tokens[i].attrSet('class', 'callout callout-' + kind);
        first.content = first.content.slice(match[0].length);
        let split = inline.children.findIndex(t => t.type === 'softbreak' || t.type === 'hardbreak');
        if (split < 0) split = inline.children.length;
        if (!inline.children.slice(0, split).some(t => t.content)) first.content = calloutNames[kind] || kind;
        const strong = new state.Token('strong_open', 'strong', 1);
        const close = new state.Token('strong_close', 'strong', -1);
        inline.children.splice(split, 0, close);
        inline.children.unshift(strong);
        const br = inline.children[split + 2];
        if (br?.type === 'softbreak') br.type = 'hardbreak';
      }
    }
    if (tokens[i].type === 'list_item_open' && inline?.type === 'inline') {
      const first = inline.children[0];
      const match = first?.type === 'text' && /^\[([ xX])\]\s+/.exec(first.content);
      if (match) {
        const checkbox = new state.Token('task_checkbox', '', 0);
        checkbox.meta = {checked: match[1] !== ' '};
        first.content = first.content.slice(match[0].length);
        inline.children.unshift(checkbox);
      }
    }
  }
});
md.renderer.rules.task_checkbox = (ts, i) =>
  '<input type="checkbox" aria-label="任务" disabled' + (ts[i].meta.checked ? ' checked' : '') + '> ';

md.renderer.rules.table_open = () => '<div class="table-scroll"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';

const renderFence = md.renderer.rules.fence;
md.renderer.rules.fence = (ts, i, opts, env, renderer) => {
  const source = renderFence(ts, i, opts, env, renderer);
  if (ts[i].info.trim().split(/\s+/)[0] !== 'mermaid') return source;
  try {
    let diagram = ts[i].content;
    if (/^\s*(?:graph|flowchart)\s/m.test(diagram)) {
      // The renderer recognizes the pipe form of Mermaid's labeled dotted edge.
      diagram = diagram.replace(/^([ \t]*[\w-]+[ \t]+)-\.([^\r\n|]+?)\.->(?=[ \t]+[\w-]+)/gm,
        (_, start, label) => start + '-.->|' + label.trim() + '|');
    }
    const svg = renderMermaidSVG(diagram, { bg: '#faf9f5', fg: '#253d35', font: 'Microsoft YaHei, sans-serif' });
    const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
    return '<figure class="mermaid-diagram"><img loading="lazy" alt="笔记流程图" src="' + uri + '">' +
      '<details><summary>查看图表源码</summary>' + source + '</details></figure>\n';
  } catch (error) {
    console.warn('图表使用源码显示', env.id, error.message);
    return source;
  }
};
