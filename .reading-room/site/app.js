(() => {
  "use strict";

  const main = document.querySelector("#main");
  const search = document.querySelector("#search-input");
  const footer = document.querySelector("#page-footer");
  const notice = document.querySelector("#notice");
  const vault = window.VAULT;
  if (!vault || !Array.isArray(vault.notes)) {
    main.innerHTML = '<h1>笔记索引尚未生成</h1><p>请从知识库目录运行更新脚本，再刷新此页。</p>';
    return;
  }

  const notes = vault.notes;
  const byId = new Map(notes.map(note => [note.id, note]));
  const collator = new Intl.Collator("zh-CN", {numeric: true});
  const storageKey = "research-notebook.marks.v1";
  const dateFormat = new Intl.DateTimeFormat("zh-CN", {year:"numeric", month:"2-digit", day:"2-digit"});
  const config = window.BOOK_CONFIG || {};
  const features = config.features || {};
  const brand = config.brand || "研读手记";
  const bookTitle = config.title || "研究笔记库";
  document.querySelector(".brand-name").textContent = brand;
  document.querySelector(".brand").setAttribute("aria-label",brand + "首页");
  const topicInfo = new Map((Array.isArray(config.topics) ? config.topics : [])
    .filter(item => item && typeof item.folder === "string").map(item => [item.folder, item]));
  const folderNames = [...new Set(notes.map(n => n.topic))].sort(collator.compare);
  const topics = [...new Set([...topicInfo.keys(), ...folderNames])].filter(name => folderNames.includes(name));
  const chapters = new Map(topics.map(name => {
    const group = notes.filter(n => n.topic === name);
    const configured = topicInfo.get(name)?.order;
    const priority = new Set(Array.isArray(configured) ? configured : []);
    const sorted = group.filter(n => !priority.has(n.id)).sort((a,b) => collator.compare(a.id,b.id));
    const first = [...priority].map(id => byId.get(id)).filter(n => n && n.topic === name);
    return [name, [...first, ...sorted]];
  }));
  const readingOrder = [...chapters.values()].flat();
  const positions = new Map(readingOrder.map((n,i) => [n.id,i]));
  const featuredIds = Array.isArray(config.featured) ? [...new Set(config.featured)] : [];
  const drawer = document.querySelector("#chapter-drawer");
  const viewer = document.querySelector("#figure-viewer");
  const repository = validUrl(config.repoUrl, false);
  const iconPaths = {
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    bookmark:'<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
    file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/>',
    folder:'<path d="M3 7V5.5A1.5 1.5 0 0 1 4.5 4h5l2.5 3h7.5A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    layers:'<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
    radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/><path d="m12 12 6-7"/>',
    cube:'<path d="m12 2 8.5 5v10L12 22l-8.5-5V7zM3.5 7l8.5 5 8.5-5M12 12v10"/>',
    edit:'<path d="m5 15-1 5 5-1L20 8l-4-4zM13 7l4 4"/>',
    tag:'<path d="M3 4h8l10 10-7 7L3 10z"/><circle cx="7.5" cy="7.5" r="1"/>',
    time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
  };
  function icon(name, size = 18) {
    return `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name] || iconPaths.file}</svg>`;
  }
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  }
  function date(value) {
    const d = new Date(value);
    return value && Number.isFinite(d.getTime()) ? dateFormat.format(d).replaceAll("/", ".") : "";
  }
  function validUrl(value, local) {
    if (typeof value !== "string" || !value.trim()) return "";
    if (local && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(value)) return value;
    try {
      const parsed = new URL(value,location.href);
      if (["https:","http:"].includes(parsed.protocol)) return parsed.href;
      if (local && parsed.protocol === "file:" && location.protocol === "file:") return parsed.href;
    } catch { /* Empty and malformed addresses simply hide the optional link. */ }
    return "";
  }
  const routeUrl = (type, value) => "#/" + type + (value === undefined ? "" : "/" + encodeURIComponent(value));
  const noteUrl = id => routeUrl("note", id);
  const folderUrl = path => path ? routeUrl("folder", path) : "#/all";
  const headingUrl = (id, heading) => noteUrl(id) + "?h=" + encodeURIComponent(heading);
  const topicName = name => topicInfo.get(name)?.title || name;
  const inFolder = (note, folder) => note.folder === folder || note.folder.startsWith(folder + "/");
  function route() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, params] = raw.split("?");
    const pos = path.indexOf("/");
    const type = (pos < 0 ? path : path.slice(0, pos)) || "home";
    try {
      return {type, value:pos < 0 ? "" : decodeURIComponent(path.slice(pos + 1)), heading:new URLSearchParams(params).get("h")};
    } catch {
      return {type:"unknown", value:""};
    }
  }

  function readMarks() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch {
      return {};
    }
  }
  let marks = readMarks();
  let timer;
  function toast(message) {
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { notice.hidden = true; }, 2500);
  }
  function markNote(id, changes) {
    const current = Object.assign({}, marks[id], changes);
    marks[id] = current;
    try {
      const latest = readMarks();
      latest[id] = Object.assign({}, latest[id], changes);
      localStorage.setItem(storageKey, JSON.stringify(latest));
      marks = latest;
      return true;
    } catch {
      toast("浏览器限制了本地存储，本次标记只保留到页面关闭。");
      return false;
    }
  }

  function saveButton(note, withText = false) {
    const saved = !!marks[note.id]?.saved;
    const action = saved ? "取消收藏" : "收藏笔记";
    return `<button type="button" class="save-btn${saved ? " is-saved" : ""}${withText ? " action-btn" : ""}" data-save="${esc(note.id)}" aria-label="${esc(action + " · " + note.title)}" aria-pressed="${saved}" title="${action}">${icon("bookmark",17)}${withText ? `<span>${saved ? "已收藏" : "收藏"}</span>` : ""}</button>`;
  }
  function noteRow(note, snippet = "") {
    const subtopic = (note.folder || "").split("/").filter(x => x !== "Notes").pop() || "仓库根目录";
    const status = {pending:"待整理",done:"已整理"}[marks[note.id]?.status];
    const updated = date(note.mtime);
    return `<div class="note-row">
      <span class="note-type" aria-hidden="true">${icon("file",19)}</span>
      <div class="note-main"><a class="note-title" href="${noteUrl(note.id)}">${esc(note.title)}</a>
      ${snippet ? `<p class="note-snippet">${snippet}</p>` : ""}
      <div class="note-meta"><span>${esc(subtopic)}</span>${updated ? `<span>${updated}</span>` : ""}${status ? `<span class="status-label">${status}</span>` : ""}</div></div>
      ${saveButton(note)}</div>`;
  }
  function buildTree() {
    const root = {children:new Map(), count:0};
    for (const note of notes) {
      let node = root;
      for (const part of (note.folder || "").split("/").filter(Boolean)) {
        if (!node.children.has(part)) node.children.set(part, {children:new Map(),count:0});
        node = node.children.get(part);
        node.count++;
      }
    }
    return root;
  }
  const folderTree = buildTree();
  function directory(active = "") {
    function branches(root, prefix) {
      return [...root.children].sort(([a],[b])=>collator.compare(a,b)).map(([name,node]) => {
        const path = prefix ? prefix + "/" + name : name;
        const current = path === active;
        const expanded = active === path || active.startsWith(path + "/");
        const link = `<a href="${folderUrl(path)}"${current ? ' aria-current="page"' : ""} class="folder-link">${icon("folder",16)}<span>${esc(name)}</span><small>${node.count}</small></a>`;
        if (!node.children.size) return `<div class="folder-row folder-leaf">${link}</div>`;
        return `<div class="folder-branch"><div class="folder-row">${link}<button type="button" class="folder-toggle" data-branch="${esc(path)}" aria-expanded="${expanded}" aria-label="${esc((expanded ? "收起" : "展开") + name)}">${icon("chevron",13)}</button></div><div class="folder-children" ${expanded ? "" : "hidden"}>${branches(node,path)}</div></div>`;
      }).join("");
    }
    const rootCount = notes.filter(note => !note.folder).length;
    const rootLink = rootCount ? `<div class="folder-row folder-leaf"><a class="folder-link" href="#/root-files"${route().type === "root-files" ? ' aria-current="page"' : ""}>${icon("folder",16)}<span>根目录笔记</span><small>${rootCount}</small></a></div>` : "";
    return `<aside class="directory"><div class="directory-title">${icon("folder",19)}<h2>文件夹目录</h2></div><nav class="folder-tree" aria-label="笔记文件夹">${rootLink}${branches(folderTree,"")}</nav></aside>`;
  }
  function section(title, action = "", label = "") {
    return `<div class="section-heading"><div class="section-title"><h2>${esc(title)}</h2>${label ? `<small>${esc(label)}</small>` : ""}</div>${action}</div>`;
  }
  function home() {
    const cards = topics.map((name,i) => {
      const info = topicInfo.get(name) || {};
      const count = chapters.get(name).length;
      return `<a class="chapter-card" href="${routeUrl("topic",name)}"><div class="chapter-card-meta"><span>第 ${i+1} 部分</span><small>${esc(info.label || "")}</small></div><strong>${esc(topicName(name))}</strong>${info.description ? `<p>${esc(info.description)}</p>` : ""}<span class="chapter-card-count">${count} 篇笔记 ${icon("chevron",14)}</span></a>`;
    }).join("");
    const selected = featuredIds.map(id=>byId.get(id)).filter(Boolean);
    const cover = validUrl(config.coverImage ?? "art/radar-field.svg",true);
    const start = readingOrder[0];
    const gitLink = features.repository !== false && repository
      ? `<a class="cover-secondary" href="${esc(repository)}" target="_blank" rel="noopener noreferrer">GitHub 仓库</a>` : "";
    return `<section class="hero book-cover${cover ? "" : " no-art"}"><div class="hero-copy"><div class="cover-line"><span>${topics.length} 个研究主题</span><i></i><span>${notes.length} 篇笔记</span></div><h1>${esc(bookTitle)}</h1>${config.subtitle ? `<p>${esc(config.subtitle)}</p>` : ""}<div class="cover-actions">${start ? `<a class="cover-primary" href="${noteUrl(start.id)}">开始阅读</a>` : ""}${gitLink}</div></div>${cover ? `<img class="hero-art" src="${esc(cover)}" alt="">` : ""}</section>
      <section class="topics-section">${section("章节目录",`<a class="text-link" href="#/all">全部笔记 ${icon("chevron",14)}</a>`)}<div class="chapter-grid">${cards}</div></section>
      <div class="home-lower${selected.length ? "" : " no-featured"}">${selected.length ? `<section class="notes-panel">${section("笔记选读")}<div class="note-list">${selected.map(n=>noteRow(n)).join("")}</div></section>` : ""}${directory()}</div>`;
  }
  const searchIndex = new Map(notes.map(note => [note.id, {
    title:note.title.toLowerCase(),
    path:[note.id, ...(note.tags || []), topicName(note.topic)].join(" ").toLowerCase(),
    body:(note.text || "").toLowerCase()
  }]));
  function searchResults(query) {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return notes.map(note => {
      const {title,path,body} = searchIndex.get(note.id);
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 10;
        else if (path.includes(term)) score += 4;
        else if (body.includes(term)) score += 1;
        else return null;
      }
      return {note,score};
    }).filter(Boolean).sort((a,b) => b.score - a.score || collator.compare(a.note.title,b.note.title)).map(x=>x.note);
  }
  function snippet(note, query) {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const body = (note.text || "").replace(/\s+/g," ");
    const lower = body.toLowerCase();
    for (const term of terms) {
      const i = lower.indexOf(term);
      if (i >= 0) {
        const lo = Math.max(0,i-35);
        const hi = Math.min(body.length,i+term.length+72);
        return (lo ? "…" : "") + esc(body.slice(lo,i)) + "<mark>" + esc(body.slice(i,i+term.length)) + "</mark>" + esc(body.slice(i+term.length,hi)) + (hi < body.length ? "…" : "");
      }
    }
    return "";
  }
  let sortOrder = "";
  function listPage(r) {
    const isSearch = r.type === "search";
    const group = {
      all:["全部笔记", notes], folder:[r.value, notes.filter(n=>inFolder(n,r.value))],
      topic:[topicName(r.value), chapters.get(r.value) || []],
      "root-files":["根目录笔记", notes.filter(n=>!n.folder)],
      tag:["#" + r.value, notes.filter(n=>(n.tags || []).includes(r.value))],
      saved:["我的收藏", notes.filter(n=>marks[n.id]?.saved)],
      pending:["待整理", notes.filter(n=>marks[n.id]?.status === "pending")],
      done:["已整理", notes.filter(n=>marks[n.id]?.status === "done")],
      search:["搜索结果", isSearch ? searchResults(r.value) : []]
    }[r.type];
    const [title, collection] = group;
    const found = [...collection];
    const sort = sortOrder || (r.type === "topic" ? "chapter" : "updated");
    if (!isSearch) {
      if (sort === "chapter") found.sort((a,b) => positions.get(a.id) - positions.get(b.id));
      else if (sort === "title") found.sort((a,b) => collator.compare(a.title,b.title));
      else found.sort((a,b) => String(b.mtime).localeCompare(String(a.mtime)) || collator.compare(a.title,b.title));
    }
    const sortSelect = `<label class="sort-label">排序 <select id="sort" aria-label="笔记排序"><option value="chapter" ${sort === "chapter" ? "selected" : ""}>章节顺序</option><option value="updated" ${sort === "updated" ? "selected" : ""}>最近更新</option><option value="title" ${sort === "title" ? "selected" : ""}>按标题</option></select></label>`;
    let empty = "这个范围内还没有笔记。";
    if (isSearch) empty = "没有找到匹配的笔记，可以试试更短的关键词。";
    if (r.type === "saved") empty = "还没有收藏。点击笔记旁的书签，就可以在这里找到它。";
    if (r.type === "pending" || r.type === "done") empty = `还没有标为“${title}”的笔记。打开一篇笔记，在“整理状态”中设置即可。`;
    const scope = ["pending","done"].includes(r.type) ? `<div class="status-tabs"><a href="#/pending" ${r.type === "pending" ? 'aria-current="page"' : ""}>待整理</a><a href="#/done" ${r.type === "done" ? 'aria-current="page"' : ""}>已整理</a></div>` : "";
    const scopeName = {search:"搜索",folder:"文件夹","root-files":"文件夹",topic:"研究主题"}[r.type] || "笔记列表";
    return `<div class="list-header"><div class="breadcrumbs"><a href="#/">首页</a> ${icon("chevron",12)} <span>${scopeName}</span></div><h1>${esc(title)}</h1>${scope}</div><div class="content-grid"><section class="notes-panel"><div class="section-heading"><p class="result-count" role="status">${isSearch ? `“${esc(r.value)}” · ` : ""}${found.length} 篇笔记</p>${isSearch ? "" : sortSelect}</div><div class="note-list">${found.map(n=>noteRow(n,isSearch ? snippet(n,r.value) : "")).join("") || `<p class="empty-state">${empty}</p>`}</div></section>${directory(["folder","topic"].includes(r.type) ? r.value : "")}</div>`;
  }
  function chapterNavigation(note) {
    return topics.map((name,i) => {
      const group = chapters.get(name);
      const links = group.map(n => `<a href="${noteUrl(n.id)}"${n.id === note.id ? ' aria-current="page"' : ""} title="${esc(n.title)}">${esc(n.title)}</a>`).join("");
      return `<details class="chapter-group" ${note.topic === name ? "open" : ""}><summary><small>第 ${i + 1} 部分</small><span>${esc(topicName(name))}</span>${icon("down",13)}</summary><div class="chapter-links">${links}</div></details>`;
    }).join("");
  }
  function turnPage(note) {
    const pos = positions.get(note.id);
    const sides = [[readingOrder[pos-1],"prev","上一篇"],[readingOrder[pos+1],"next","下一篇"]];
    return `<nav class="page-turn" aria-label="按章节顺序阅读">${sides.filter(([n])=>n).map(([n,rel,label]) =>
      `<a href="${noteUrl(n.id)}" rel="${rel}"><small>${label}</small><strong>${esc(n.title)}</strong></a>`).join("")}</nav>`;
  }
  function reader(note) {
    const path = [];
    const crumbs = (note.folder || "").split("/").filter(Boolean).map(part => {
      path.push(part);
      return ` ${icon("chevron",12)} <a href="${folderUrl(path.join("/"))}">${esc(part)}</a>`;
    }).join("");
    const edit = "obsidian://open?vault=" + encodeURIComponent(vault.vaultName || "Obsidian-Notes") + "&file=" + encodeURIComponent(note.id);
    const tags = (note.tags || []).map(tag=>`<a class="tag" href="${routeUrl("tag",tag)}">#${esc(tag)}</a>`).join("");
    const state = marks[note.id]?.status;
    const backlinkNotes = (note.backlinks || []).map(id=>byId.get(id)).filter(Boolean);
    const links = features.backlinks !== false && backlinkNotes.length ? `<section class="backlinks"><h2>引用这篇笔记 <small>${backlinkNotes.length}</small></h2><ul>${backlinkNotes.map(n=>`<li><a href="${noteUrl(n.id)}">${esc(n.title)}</a></li>`).join("")}</ul></section>` : "";
    const headings = note.headings || [];
    const minLevel = headings.length ? Math.min(...headings.map(h=>h.level)) : 1;
    const toc = headings.map(h=>`<a href="${headingUrl(note.id,h.id)}" data-heading="${esc(h.id)}" class="outline-link outline-level-${Math.min(3,h.level-minLevel)}">${esc(h.text)}</a>`).join("");
    const outline = features.outline !== false && toc
      ? `<aside class="outline"><details${matchMedia("(min-width: 1121px)").matches ? " open" : ""}><summary>${icon("list",18)} 本文目录</summary><nav aria-label="本文目录">${toc}</nav></details></aside>` : "";
    const editLink = features.editLink !== false ? `<a class="edit-link action-btn" href="${esc(edit)}">${icon("edit",16)} 在 Obsidian 中编辑</a>` : "";
    const counter = (positions.get(note.id) + 1) + " / " + readingOrder.length;
    return `<div class="book-layout${outline ? "" : " without-outline"}">
      <aside class="chapter-sidebar"><div class="book-nav-heading">${icon("list",18)}<h2>全书目录</h2></div><nav class="chapter-nav" aria-label="全书章节">${chapterNavigation(note)}</nav></aside>
      <div class="reading-column"><div class="reader-location"><button type="button" class="chapter-trigger" data-open-drawer aria-haspopup="dialog" aria-controls="chapter-drawer">${icon("list",17)}全书目录</button><div class="breadcrumbs"><a href="#/">首页</a>${crumbs}</div></div>
      <article class="reader"><header class="reader-header"><div class="reader-kicker"><a href="${routeUrl("topic",note.topic)}">第 ${topics.indexOf(note.topic)+1} 部分 · ${esc(topicName(note.topic))}</a><span>${counter}</span></div><h1>${esc(note.title)}</h1><div class="reader-meta"><span>更新于 ${date(note.mtime)}</span>${tags}</div><div class="reader-actions">${saveButton(note,true)}<label class="status-control">整理状态 <select id="note-status" data-note="${esc(note.id)}"><option value="" ${!state ? "selected" : ""}>未标记</option><option value="pending" ${state === "pending" ? "selected" : ""}>待整理</option><option value="done" ${state === "done" ? "selected" : ""}>已整理</option></select></label>${editLink}</div></header><div class="article-body">${note.html || '<p>这篇笔记暂时没有正文。</p>'}</div>${links}${turnPage(note)}</article></div>
      ${outline}</div>`;
  }
  function missing() {
    return '<div class="list-header"><h1>找不到这篇笔记或页面</h1><p>笔记可能已改名或移动。你可以搜索标题，或回到<a href="#/all">全部笔记</a>查找。</p></div>';
  }
  let lastRoute = "";
  function scrollToHeading(id) {
    const target = id && main.querySelector(".article-body")?.querySelector("#" + CSS.escape(id));
    if (target) target.scrollIntoView({block:"start"});
    return !!target;
  }
  function render(jump = true) {
    const r = route();
    const key = r.type + "/" + r.value;
    if (drawer.open) drawer.close();
    if (viewer.open) viewer.close();
    if (jump && lastRoute === key && r.type === "note") {
      if (!scrollToHeading(r.heading)) window.scrollTo(0,0);
      return;
    }
    lastRoute = key;
    const note = r.type === "note" && byId.get(r.value);
    let content;
    if (r.type === "home") content = home();
    else if (r.type === "note") content = note ? reader(note) : missing();
    else if (["all","folder","topic","root-files","tag","search","saved","pending","done"].includes(r.type)) content = listPage(r);
    else content = missing();
    main.innerHTML = content;
    if (note) {
      for (const image of main.querySelectorAll(".article-body img")) {
        if (image.closest("a, button")) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "image-zoom";
        button.setAttribute("aria-label","查看原图" + (image.alt ? " · " + image.alt : ""));
        button.setAttribute("aria-haspopup","dialog");
        image.replaceWith(button);
        button.append(image);
      }
    }
    main.dataset.view = r.type;
    const pageTitle = main.querySelector("h1")?.textContent || bookTitle;
    document.title = pageTitle === brand ? brand : pageTitle + " · " + brand;
    const activeNav = ({done:"pending",folder:"all",topic:"all","root-files":"all",tag:"all",note:"all"})[r.type] || r.type;
    document.querySelectorAll(".top-nav a").forEach(a=>{
      if (a.dataset.nav === activeNav) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    if (r.type === "search") {
      if (document.activeElement !== search || search.value.trim() !== r.value) search.value = r.value;
    }
    else search.value = "";
    if (jump) {
      if (!note || !r.heading) window.scrollTo(0,0);
      else requestAnimationFrame(()=>scrollToHeading(r.heading));
    }
    const sidebar = main.querySelector(".chapter-sidebar");
    const current = sidebar?.querySelector('a[aria-current="page"]');
    if (current && sidebar.offsetHeight) {
      const offset = current.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
      if (offset > sidebar.clientHeight - 60) sidebar.scrollTop = offset - sidebar.clientHeight / 2;
    }
    window.dispatchEvent(new CustomEvent("book:render",{detail:{route:r,noteId:note?.id || null}}));
  }
  document.querySelector("#search-form").addEventListener("submit", e=>{
    e.preventDefault();
    const value = search.value.trim();
    if (value) location.hash = routeUrl("search",value);
    else search.focus();
  });
  search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    if (!search.value.trim()) {
      if (route().type === "search") location.hash = "#/all";
      return;
    }
    searchTimer = setTimeout(() => {
      if (composing || document.activeElement !== search) return;
      const value = search.value.trim();
      if (!value) return;
      const hash = routeUrl("search",value);
      if (route().type === "search") {
        try {
          history.replaceState(null,"",hash);
          render();
        } catch { location.hash = hash; }
      } else location.hash = hash;
    }, 240);
  });
  let searchTimer;
  let composing = false;
  search.addEventListener("compositionstart",()=>{composing = true;});
  search.addEventListener("compositionend",()=>{composing = false; search.dispatchEvent(new Event("input"));});
  document.addEventListener("keydown", e=>{
    if (document.querySelector("dialog[open]")) return;
    const editing = e.target instanceof HTMLElement && (e.target.matches("input,textarea,select") || e.target.isContentEditable);
    if ((e.key === "/" && !editing && !e.altKey && !e.ctrlKey && !e.metaKey) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      search.focus();
      search.select();
    } else if (e.key === "Escape" && document.activeElement === search) search.blur();
  });
  main.addEventListener("click", e=>{
    const figure = e.target.closest(".image-zoom");
    if (figure) {
      const source = figure.querySelector("img");
      const image = viewer.querySelector("img");
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      viewer.querySelector(".figure-caption").textContent = source.alt || "原图";
      viewer.classList.remove("actual-size");
      viewer.querySelector("[data-figure-size]").setAttribute("aria-pressed","false");
      viewer.showModal();
      return;
    }
    if (e.target.closest("[data-open-drawer]")) {
      drawer.querySelector(".chapter-nav").innerHTML = main.querySelector(".chapter-nav").innerHTML;
      drawer.showModal();
      drawer.querySelector('a[aria-current="page"]')?.scrollIntoView({block:"nearest"});
      return;
    }
    const anchor = e.target.closest("a[href]");
    if (anchor && anchor.hash === location.hash && route().type === "note" && route().heading && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      scrollToHeading(route().heading);
      return;
    }
    const branch = e.target.closest("[data-branch]");
    if (branch) {
      const children = branch.closest(".folder-branch").querySelector(".folder-children");
      children.hidden = !children.hidden;
      branch.setAttribute("aria-expanded",String(!children.hidden));
      branch.setAttribute("aria-label",(children.hidden ? "展开" : "收起") + branch.dataset.branch.split("/").pop());
      return;
    }
    const button = e.target.closest("[data-save]");
    if (!button) return;
    const id = button.dataset.save;
    const saved = !marks[id]?.saved;
    const success = markNote(id,{saved});
    if (route().type === "saved" && !saved) render(false);
    else {
      button.setAttribute("aria-pressed",String(saved));
      button.classList.toggle("is-saved",saved);
      button.title = saved ? "取消收藏" : "收藏笔记";
      button.setAttribute("aria-label",button.title + " · " + byId.get(id).title);
      const label = button.querySelector("span");
      if (label) label.textContent = saved ? "已收藏" : "收藏";
    }
    if (success) toast(saved ? "已加入我的收藏" : "已取消收藏");
  });
  drawer.addEventListener("click", e=>{
    if (e.target.closest("[data-close-drawer], a[href]")) drawer.close();
    else if (e.target === drawer) {
      const box = drawer.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) drawer.close();
    }
  });
  viewer.addEventListener("click", e=>{
    if (e.target.closest("[data-close-figure]") || e.target === viewer) viewer.close();
    if (e.target.closest("[data-figure-size]")) {
      const actual = viewer.classList.toggle("actual-size");
      viewer.querySelector("[data-figure-size]").setAttribute("aria-pressed",String(actual));
    }
  });
  viewer.addEventListener("close",()=>viewer.querySelector("img").removeAttribute("src"));
  main.addEventListener("change", e=>{
    if (e.target.id === "sort") {
      sortOrder = e.target.value;
      render(false);
      document.querySelector("#sort")?.focus();
    } else if (e.target.id === "note-status") {
      if (markNote(e.target.dataset.note,{status:e.target.value})) toast("已更新整理状态");
    }
  });
  window.addEventListener("hashchange",()=>render());
  window.addEventListener("storage",e=>{
    if (e.key === storageKey || e.key === null) { marks = readMarks(); render(false); }
  });
  footer.innerHTML = `<span>${esc(brand)}</span><span>索引更新于 ${date(vault.builtAt)}</span>`;
  if (document.readyState === "complete") render();
  else document.addEventListener("DOMContentLoaded",()=>render(),{once:true});
})();
