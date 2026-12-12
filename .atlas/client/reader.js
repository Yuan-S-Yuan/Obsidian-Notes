import { $, $$, esc, icon, button, articles, articleUrl, displayName, href, day, safeLink, toast } from './core.js';
import { saveControl } from './catalogue.js';

let math;
export function mathStyles() {
  if (!math) {
    math = new Promise(resolve=>{
      const style = document.createElement('link');
      style.rel='stylesheet';
      style.href='assets/math.css';
      style.onload=style.onerror=resolve;
      document.head.append(style);
    });
  }
  return math;
}

function properties(meta) {
  const names = { aliases:'别名',alias:'别名', citekey:'引用键', zotero:'文献条目', year:'年份', journal:'刊物 / 会议', institution:'机构',
    state:'精读状态', status:'状态', date:'日期', created:'创建', updated:'更新', duration:'周期', weekly_hours:'每周学时', code:'项目', doi:'DOI' };
  const entries=Object.entries(meta).filter(([key,v])=>!['title','tags','tag','publish','private'].includes(key) && v!=null && v!=='');
  if (!entries.length) return '';
  const rows = entries.map(([key,value])=>{
    const text = Array.isArray(value) ? value.join('、') : typeof value==='object'?JSON.stringify(value):String(value);
    let url = safeLink(text);
    if (key==='doi' && /^10\.\d+\//.test(text)) url='https://doi.org/'+text;
    if (key==='zotero' && /^zotero:\/\/select\/[\w/-]+$/i.test(text)) url=text;
    const field = url ? `<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(text)}</a>` : esc(text);
    return `<dt>${esc(names[key]||key)}</dt><dd>${field}</dd>`;
  }).join('');
  return `<details class="properties"><summary>${icon('LayoutList',16)}笔记属性${icon('ChevronDown',15)}</summary><dl>${rows}</dl></details>`;
}

function related(ctx, ids, label) {
  const links = ids.filter(id=>articles.has(id)).map(id=>
    `<li><a href="${articleUrl(id)}">${esc(displayName(articles.get(id),ctx.config))}</a></li>`).join('');
  return links ? `<section class="related"><h2>${label}</h2><ul>${links}</ul></section>`:'';
}
function neighbour(ctx, item, direction) {
  if (!item) return '<span></span>';
  return `<a href="${articleUrl(item.id)}"><small>${direction}</small><strong>${esc(displayName(item,ctx.config))}</strong></a>`;
}

function outline(note, data) {
  const links = [];
  const levels = [...new Set(data.headings.map(h=>h.level))].sort();
  for (const h of data.headings) {
    const indent = Math.min(3,levels.indexOf(h.level));
    let name = h.text;
    if (name.length>85) name=name.slice(0,83)+'…';
    links.push(`<a href="${articleUrl(note.id,h.id)}" data-heading="${esc(h.id)}" style="--level:${indent}" title="${esc(h.text)}">${esc(name)}</a>`);
  }
  return `<aside class="outline"><details><summary>${icon('List',17)}本文目录${icon('ChevronDown',15)}</summary><nav aria-label="本篇小节">${links.join('')}</nav></details>
    <button class="text-button to-top" type="button" data-action="top">${icon('ArrowUpToLine',15)}回到顶部</button></aside>`;
}

export function readPage(ctx, note, data) {
  const { config, book, marks } = ctx;
  const chapter = book.assigned.get(note.id);
  const seq = book.ordered.indexOf(note);
  const state = marks[note.id]?.status || '';
  const tags = note.tags.map(t=>`<a class="tag" href="${href('tag',t)}">#${esc(t)}</a>`).join('');
  const full = /^(temp|issues|untitled)$/i.test(note.title) ? displayName(note,config) : note.title;
  const metadata = [
    config.features.dates && '更新于 ' + day(note.edited), '约 ' + note.minutes + ' 分钟',
    note.images && note.images + ' 张图', data.formulas && data.formulas + ' 处公式'
  ].filter(Boolean);
  const repo = safeLink(config.repository).replace(/\/+$/,'');
  const url = repo + '/blob/' + encodeURIComponent(config.branch || 'main') + '/' + note.id.split('/').map(encodeURIComponent).join('/');
  const obsidian = 'obsidian://open?vault=' + encodeURIComponent(config.vault) + '&file=' + encodeURIComponent(note.id);
  const statuses = [['','未标记'],['pending','待整理'],['done','已整理']].map(([value,label])=>
    `<option value="${value}" ${state===value?'selected':''}>${label}</option>`).join('');
  const hasOutline = config.features.outline && data.headings.length;
  return `<div class="reader-grid ${hasOutline?'':'no-outline'}">
    <article class="paper">
      <header class="paper-head">
        <nav class="crumbs"><a href="#/">首页</a>${icon('ChevronRight',13)}<a href="${href('chapter',chapter.id)}">${esc(chapter.title)}</a></nav>
        <h1>${esc(full)}</h1>
        <div class="byline">${metadata.map(v=>'<span>'+v+'</span>').join('')}${tags}</div>
        <div class="actions">
          ${saveControl(note,marks,true)}<select id="status" aria-label="整理状态" title="整理状态">${statuses}</select>
          ${config.features.obsidian ? `<a href="${esc(obsidian)}" class="compact edit-note" title="用 Obsidian 编辑原笔记" aria-label="在 Obsidian 中编辑">${icon('PencilLine',15)}<span class="long-label">在 Obsidian 中编辑</span><span class="short-label">Obsidian</span></a>`:''}
          ${repo && config.features.source?`<a class="source-link" href="${esc(url)}" aria-label="查看 GitHub 原文" title="查看 GitHub 原文" target="_blank" rel="noopener noreferrer"><span>原文</span> ${icon('ExternalLink',14)}</a>`:''}
        </div>
        ${properties(data.meta)}
      </header>
      <div class="prose">${data.html || '<p class="empty">这篇笔记还没有正文。</p>'}</div>
      ${config.features.backlinks ? related(ctx,data.incoming,'引用本文的笔记') + related(ctx,data.outgoing,'本文提到的笔记') : ''}
      <nav class="neighbours" aria-label="顺序阅读">${neighbour(ctx,book.ordered[seq-1],'上一篇')}${neighbour(ctx,book.ordered[seq+1],'下一篇')}</nav>
    </article>${hasOutline?outline(note,data):''}</div>`;
}

export function jumpTo(id) {
  const details = $('.outline details');
  if (details && !matchMedia('(min-width:1180px)').matches) details.open=false;
  if (!id) { window.scrollTo(0,0); return; }
  const target = $('.prose #' + CSS.escape(id));
  if (!target || target.classList.contains('source-title')) window.scrollTo(0,0);
  else target.scrollIntoView({ block:'start' });
}

export function trackReading(onSection, progress) {
  const points = $$('.prose :is(h1,h2,h3,h4,h5,h6)[id]:not(.source-title)');
  const links = new Map($$('.outline [data-heading]').map(a=>[a.dataset.heading,a]));
  const meter = $('#progress');
  meter.hidden = !progress;
  let selected, frame;
  const viewport = matchMedia('(min-width:1180px)');
  const details = $('.outline details');
  const sync = () => { if (details) details.open=viewport.matches; };
  sync();
  viewport.addEventListener('change',sync);
  function update() {
    frame=0;
    const max = document.documentElement.scrollHeight-innerHeight;
    if (progress) meter.style.transform='scaleX(' + (max>0 ? Math.min(1,Math.max(0,scrollY/max)):0) + ')';
    const top = $('.masthead').offsetHeight + 45;
    let left = 0, right = points.length;
    while (left < right) {
      const middle = Math.floor((left+right)/2);
      if (points[middle].getBoundingClientRect().top <= top) left=middle+1;
      else right=middle;
    }
    const next = points[left-1]?.id || '';
    if (next===selected) return;
    links.get(selected)?.removeAttribute('aria-current');
    selected=next;
    const active=links.get(next);
    if (active) {
      active.setAttribute('aria-current','location');
      const list=active.parentElement;
      const box=active.getBoundingClientRect(), area=list.getBoundingClientRect();
      if (box.top<area.top || box.bottom>area.bottom) list.scrollTop += box.top-area.top-area.height/3;
    }
    onSection(next);
  }
  function request() { if (!frame) frame=requestAnimationFrame(update); }
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request);
  request();
  return () => {
    cancelAnimationFrame(frame);
    viewport.removeEventListener('change',sync);
    window.removeEventListener('scroll',request);
    window.removeEventListener('resize',request);
    meter.hidden=true;
  };
}

export function enhanceArticle(note) {
  for (const heading of $$('.prose :is(h1,h2,h3,h4,h5,h6)[id]')) {
    const anchor = document.createElement('a');
    anchor.className='hash';
    anchor.href=articleUrl(note.id,heading.id);
    anchor.setAttribute('aria-label','本节链接');
    anchor.title='本节链接';
    anchor.innerHTML=icon('Link2',16);
    heading.append(anchor);
  }
  for (const image of $$('.prose img')) {
    image.tabIndex=0;
    image.setAttribute('role','button');
    image.setAttribute('aria-label','放大查看 · ' + (image.alt || '插图'));
    image.title='放大查看';
  }
  for (const block of $$('.prose pre')) {
    block.insertAdjacentHTML('beforeend',button('copy','复制代码','Copy','bare copy'));
  }
}

export async function copyText(content) {
  try {
    await navigator.clipboard.writeText(content);
    toast('已复制到剪贴板');
  } catch {
    const field=document.createElement('textarea');
    field.value=content;
    field.className='clipboard';
    document.body.append(field);
    field.select();
    const ok=document.execCommand('copy');
    field.remove();
    toast(ok?'已复制到剪贴板':'浏览器无法自动复制，请选中文本后复制。');
  }
}

export function showImage(image) {
  const box=$('#lightbox');
  const original=image.dataset.original || image.src;
  box.innerHTML=`<div class="zoom-bar"><span>${esc(image.alt||'插图')}</span>
    ${button('smaller','缩小','ZoomOut')}${button('larger','放大','ZoomIn')}${button('fit','适应窗口','Expand')}${button('close','关闭','X')}</div>
    <div class="zoom-scroll"><img alt="${esc(image.alt)}"></div>`;
  const picture=$('img',box);
  const pane=$('.zoom-scroll',box);
  let width=0;
  function fit() {
    width=Math.min(picture.naturalWidth,pane.clientWidth-26,(pane.clientHeight-32)*picture.naturalWidth/picture.naturalHeight);
    picture.style.width=Math.max(1,width)+'px';
  }
  function zoom(factor) {
    const centerX=(pane.scrollLeft+pane.clientWidth/2)/Math.max(pane.scrollWidth,1);
    const centerY=(pane.scrollTop+pane.clientHeight/2)/Math.max(pane.scrollHeight,1);
    width=Math.min(9000,Math.max(120,width*factor));
    picture.style.width=width+'px';
    pane.scrollLeft=pane.scrollWidth*centerX-pane.clientWidth/2;
    pane.scrollTop=pane.scrollHeight*centerY-pane.clientHeight/2;
  }
  box.showModal();
  picture.onload=fit;
  picture.onerror=()=>{ picture.onerror=null; picture.src=image.src; };
  picture.src=original;
  box.onclick=e=>{
    const action=e.target.closest('button')?.dataset.action;
    if (action==='smaller') zoom(0.8);
    if (action==='larger') zoom(1.3);
    if (action==='fit') fit();
    if (e.target===picture) zoom(1.5);
    if (e.target===pane) box.close();
  };
  box.onkeydown=e=>{
    if (['+','='].includes(e.key)) zoom(1.3);
    if (e.key==='-') zoom(0.8);
    if (e.key==='0') fit();
  };
  box.onclose=()=>box.replaceChildren();
}
