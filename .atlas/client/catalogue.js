import { esc, icon, href, articleUrl, articles, displayName, day, isPreview, library, safeLink } from './core.js';

export function saveControl(note, marks, text = false) {
  const saved = Boolean(marks[note.id]?.saved);
  const label = saved ? '取消收藏' : '收藏笔记';
  return `<button type="button" data-save="${esc(note.id)}" class="bookmark ${text?'compact':'bare'}" aria-pressed="${saved}" title="${label}" aria-label="${label} · ${esc(note.title)}">${icon(saved?'BookmarkCheck':'Bookmark',17)}${text?(saved?'已收藏':'收藏'):''}</button>`;
}

function chapterTree(ctx) {
  const { book, config, route } = ctx;
  const here = route.view === 'note' ? book.assigned.get(route.value)?.id : route.value;
  return book.chapters.map((chapter,i)=>{
    const expanded = (ctx.expanded.get(chapter.id) ?? (i===0 && !here)) || chapter.id===here;
    const rows = chapter.notes.map(note=>{
      const marked = ctx.marks[note.id]?.status==='done' ? icon('CircleCheck',13):'';
      const current = route.view==='note' && route.value===note.id;
      return `<a href="${articleUrl(note.id)}" title="${esc(note.title)}" ${current?'aria-current="page"':''}><span>${esc(displayName(note,config))}</span>${marked}</a>`;
    }).join('');
    return `<details data-chapter="${esc(chapter.id)}" ${expanded?'open':''}>
      <summary>${icon('ChevronRight',15)}<span>${esc(chapter.title)}</span><small>${chapter.notes.length}</small></summary>
      <div class="subnav">${rows}</div></details>`;
  }).join('');
}

function folderTree(ctx) {
  const directories = new Map();
  for (const note of ctx.book.ordered) {
    const parts = note.folder.split('/');
    for (let n = 1; n <= parts.length; n++) {
      const folder = parts.slice(0,n).join('/');
      directories.set(folder,(directories.get(folder)||0)+1);
    }
  }
  const current = ctx.route.view==='note' ? articles.get(ctx.route.value)?.folder : ctx.route.value;
  return [...directories.keys()].sort((a,b)=>a.localeCompare(b,'zh-CN')).map(folder=>{
    const path = folder.split('/');
    return `<a href="${href('folder',folder || '.')}" class="folder-link" style="--depth:${path.length-1}" title="${esc(folder)}" ${current===folder?'aria-current="page"':''}>${icon(folder===current?'FolderOpen':'Folder',16)}<span>${esc(path.at(-1)||'根目录')}</span><small>${directories.get(folder)}</small></a>`;
  }).join('');
}

export function sidePanel(ctx) {
  const { route, marks, book, tree, config } = ctx;
  const pages = [
    ['home','书房首页','House'],
    ['all','全部笔记','Library',book.ordered.length],
    ['saved','我的收藏','Bookmark',book.ordered.filter(n=>marks[n.id]?.saved).length],
    ['pending','整理清单','ListTodo',book.ordered.filter(n=>marks[n.id]?.status==='pending').length]
  ];
  const active = ['done','missing-links'].includes(route.view) ? 'pending' : route.view;
  const links = pages.map(([id,name,symbol,count])=>
    `<a href="${href(id==='home'?'':id)}" ${active===id?'aria-current="page"':''}>${icon(symbol,17)}<span>${name}</span>${count?'<small>'+count+'</small>':''}</a>`).join('');
  const repo = safeLink(config.repository);
  return `<nav class="quick-nav" aria-label="书房">${links}</nav>
    <div class="rail-tabs" aria-label="目录视图"><button type="button" data-tree="book" aria-pressed="${tree==='book'}">专题目录</button><button type="button" data-tree="folders" aria-pressed="${tree==='folders'}">文件夹</button></div>
    <nav id="chapters" aria-label="笔记目录">${tree==='book'?chapterTree(ctx):folderTree(ctx)}</nav>
    <nav class="rail-tail">${!isPreview?`<a href="#/studio">${icon('Palette',17)}站点设计</a>`:''}
    ${config.features.repository && repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener noreferrer">${icon('ExternalLink',16)}GitHub 仓库</a>` : ''}</nav>`;
}

function itemRow(ctx, note, { snippet = '', anchor = '', caption = '', short = false } = {}) {
  const { config, marks, book } = ctx;
  const chapter = book.assigned.get(note.id);
  const title = displayName(note,config);
  const flag = {pending:'待整理',done:'已整理'}[marks[note.id]?.status];
  const showOriginal = note.title.length > 8 && title !== note.title && !short && !snippet;
  const meta = [esc(chapter.title)];
  if (config.features.dates) meta.push(day(note.edited));
  if (!short) meta.push('约 ' + note.minutes + ' 分钟');
  if (flag) meta.push('<em>' + flag + '</em>');
  return `<div class="entry">
    <div class="entry-body"><a class="entry-title" href="${articleUrl(note.id,anchor)}" title="${esc(note.title)}">${esc(title)}</a>
    ${caption?`<div class="entry-caption">${caption}</div>`:''}
    ${showOriginal?`<div class="original-name">${esc(note.title)}</div>`:''}
    ${snippet?`<p class="excerpt">${snippet}</p>`:''}
    <div class="byline">${meta.map(t=>'<span>'+t+'</span>').join('')}</div></div>
    ${saveControl(note,marks)}</div>`;
}

function sectionIcon(chapter) {
  return {diffusion:'Orbit',radar:'RadioTower',generative:'Waves',language:'Layers',world:'Box'}[chapter.id] || 'BookOpen';
}
function recent(notes) {
  return [...notes].sort((a,b)=>b.edited.localeCompare(a.edited) || a.id.localeCompare(b.id,'zh-CN'));
}

export function home(ctx) {
  const { config, book, history, homeTab } = ctx;
  const last = history.find(entry => articles.has(entry.id));
  const start = last?.id || book.ordered[0]?.id;
  const startUrl = start ? articleUrl(start,last?.h) : '#/all';
  const hero = `<section class="cover ${ctx.cover?'illustrated':''}">
    ${ctx.cover?`<img src="${esc(ctx.cover)}" fetchpriority="high" alt="">`:''}
    <div class="cover-copy"><div class="cover-meta">${book.chapters.length} 个专题<span></span>${book.ordered.length} 篇笔记</div>
    <h1>${esc(config.title)}</h1><p>${esc(config.subtitle)}</p>
    <a class="primary start" href="${startUrl}">${icon('BookOpen',17)}${last?'继续阅读':'开始阅读'}</a>
    ${last?`<a class="resume-label" href="${startUrl}">${esc(displayName(articles.get(last.id),config))}</a>`:''}</div>
  </section>`;
  const chapters = book.chapters.map(ch=>`<a class="subject" href="${href('chapter',ch.id)}">
    <span class="subject-symbol">${icon(sectionIcon(ch),23)}</span>
    <div><h3>${esc(ch.title)}</h3>${ch.description?`<p>${esc(ch.description)}</p>`:''}</div>
    <small>${ch.notes.length} 篇</small></a>`).join('');
  const picks = config.picks.map(id=>articles.get(id)).filter(Boolean);
  const tabs = [];
  if (picks.length) tabs.push(['picks','精选笔记',picks]);
  if (config.features.latest) tabs.push(['latest','最近更新',recent(book.ordered).slice(0,5)]);
  if (history.length) tabs.push(['history','最近阅读',history.map(h=>articles.get(h.id)).filter(Boolean).slice(0,5)]);
  const selected = tabs.find(([name])=>name===homeTab) || tabs[0];
  const tabbar = tabs.map(([id,name])=>`<button type="button" data-tab="${id}" aria-pressed="${selected[0]===id}">${name}</button>`).join('');
  const highlights = selected?.[2].map(n=>itemRow(ctx,n,{short:true})).join('');
  return `${hero}<div class="home-grid ${selected?'':'wide'}"><section class="subjects"><h2>专题导读</h2>${chapters}</section>
    ${selected?`<section class="highlights"><div class="home-tabs">${tabbar}</div>${highlights}</section>`:''}</div>`;
}

function fragment(text, keyword) {
  const i = text.toLocaleLowerCase().indexOf(keyword);
  if (i < 0) return '';
  const from = Math.max(i - 28,0);
  const to = Math.min(i + keyword.length + 70,text.length);
  return (from?'…':'') + esc(text.slice(from,i)) + '<mark>' + esc(text.slice(i,i+keyword.length)) +
    '</mark>' + esc(text.slice(i+keyword.length,to)) + (to < text.length?'…':'');
}

export function searchPage(ctx,index) {
  const query = ctx.route.value.trim();
  const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matches = [];
  for (const note of ctx.book.ordered) {
    const name = [displayName(note,ctx.config),note.title,...note.aliases].join(' ').toLocaleLowerCase();
    const metadata = [note.id,...note.tags,note.journal,note.year,ctx.book.assigned.get(note.id).title].join(' ').toLocaleLowerCase();
    const sections = index[note.id] || [];
    const full = sections.map(pair=>pair[1]).join(' ').toLocaleLowerCase();
    let score = 0;
    for (const term of terms) {
      if (name.includes(term)) score += 20;
      else if (metadata.includes(term)) score += 8;
      else if (full.includes(term)) score++;
      else {score=-1;break;}
    }
    if (score<0) continue;
    let best = 0, anchor = '', snippet = '';
    for (const [id,text] of sections) {
      const lower = text.toLocaleLowerCase();
      const hits = terms.filter(term=>lower.includes(term));
      if (hits.length > best) {
        anchor = id; best = hits.length; snippet = fragment(text,hits[0]);
        if (best===terms.length) break;
      }
    }
    matches.push({note,score,anchor:name.includes(query.toLocaleLowerCase())?'':anchor,snippet});
  }
  matches.sort((a,b)=>b.score-a.score);
  return `<header class="page-heading"><h1>搜索结果</h1><p role="status">“${esc(query)}” · ${matches.length} 篇笔记</p></header>
    ${matches.map(m=>itemRow(ctx,m.note,m)).join('') || '<p class="empty">没有匹配的笔记。可以缩短关键词或搜索论文简称。</p>'}`;
}

export function listing(ctx) {
  const { route, book, marks, sort } = ctx;
  const { value,view } = route;
  const chapter = book.chapters.find(ch => ch.id===value);
  const headings = {
    saved:'我的收藏', all:'全部笔记', pending:'整理清单', done:'整理清单', 'missing-links':'整理清单',
    tag:'#' + value, chapter:chapter?.title, folder:value==='.'?'根目录笔记':value, topic:value
  };
  if (!headings[view]) return '<h1>页面已移动</h1><a class="compact" href="#/all">查看全部笔记</a>';
  const filters = {
    saved:n=>marks[n.id]?.saved, pending:n=>marks[n.id]?.status==='pending', done:n=>marks[n.id]?.status==='done',
    'missing-links':n=>n.missing.length, tag:n=>n.tags.includes(value),
    folder:n=>value==='.'?!n.folder:n.folder===value||n.folder.startsWith(value+'/'),
    topic:n=>n.folder.split('/')[0]===value
  };
  let collection = chapter && view==='chapter' ? [...chapter.notes] : book.ordered.filter(filters[view] || (()=>true));
  if (sort==='date') collection = recent(collection);
  if (sort==='title') collection.sort((a,b)=>displayName(a,ctx.config).localeCompare(displayName(b,ctx.config),'zh-CN'));
  const tabs = [['pending','待整理'],['done','已整理'],['missing-links','待补链接']];
  const listTabs = tabs.some(([page])=>view===page) ? `<div class="list-tabs">${tabs.map(([page,label])=>
    `<a href="${href(page)}" ${page===view?'aria-current="page"':''}>${label}${page==='missing-links'?' · '+library.stats.missing:''}</a>`).join('')}</div>` : '';
  const empty = {
    saved:'点击笔记旁的书签图标，就能在这里找到它。',
    pending:'在阅读页把笔记标为「待整理」，即可加入这份清单。',done:'已完成整理的笔记会出现在这里。',
    'missing-links':'所有已收录的本地引用都能找到目标。'
  };
  const order = [['order','章节顺序'],['date','最近更新'],['title','按标题']].map(([val,name])=>
    `<option value="${val}" ${sort===val?'selected':''}>${name}</option>`).join('');
  const lead = view==='chapter' ? chapter.description : '';
  const records = view==='saved' && !isPreview ? `<details class="records">
    <summary>${icon('CloudDownload',16)}迁移阅读记录 ${icon('ChevronDown',15)}</summary>
    <p>收藏、整理状态和最近阅读位置只保存在此浏览器。导入时保留本机已有标记，优先使用文件里的阅读位置。</p>
    <div class="small-tools"><button type="button" class="compact" data-action="export-reading">${icon('Download',15)}导出记录</button>
      <button type="button" class="compact" data-action="import-reading">${icon('Upload',15)}导入记录</button>
      <input type="file" accept="application/json,.json" id="reading-file" hidden></div>
  </details>`:'';
  const rows = collection.map(n=>itemRow(ctx,n,{
    caption:view==='missing-links'?n.missing.map(s=>`<code>${esc(s)}</code>`).join(''):''
  })).join('');
  return `<header class="page-heading"><h1>${esc(headings[view])}</h1>${lead?`<p>${esc(lead)}</p>`:''}${listTabs}${records}</header>
    <div class="listbar"><span>${collection.length} 篇笔记</span><select id="sort" aria-label="笔记排序">${order}</select></div>
    ${rows||`<p class="empty">${empty[view]||'这里还没有笔记。'}</p>`}`;
}
