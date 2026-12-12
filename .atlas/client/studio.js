import {
  $, $$, esc, icon, defaults, articles, safeLink, articleUrl, appearance, book,
  displayName, save, toast, coverUrl, downloadJSON
} from './core.js';
import { bindStyle, themeControls } from './preferences.js';
import { copyText } from './reader.js';

const strings = arr => Array.isArray(arr) && arr.every(value=>typeof value==='string');
export function usableSettings(cfg) {
  return Boolean(cfg && typeof cfg==='object' && !Array.isArray(cfg) &&
    ['title','brand','subtitle','repository','branch','cover','vault'].every(k=>typeof cfg[k]==='string') &&
    Array.isArray(cfg.chapters) && cfg.chapters.every(c=>c && typeof c.title==='string' &&
      typeof c.id==='string' && typeof c.description==='string' && strings(c.folders) && strings(c.order)) &&
    new Set(cfg.chapters.map(c=>c.id)).size===cfg.chapters.length &&
    cfg.labels && typeof cfg.labels==='object' && Object.values(cfg.labels).every(v=>typeof v==='string') &&
    cfg.features && typeof cfg.features==='object' && cfg.appearance && typeof cfg.appearance==='object' && strings(cfg.picks));
}

const fields = {
  outline:'本文目录', backlinks:'笔记间的引用', progress:'阅读进度条', dates:'更新日期',
  latest:'首页最近更新', repository:'侧栏 GitHub 链接', source:'查看原始 Markdown', obsidian:'在 Obsidian 中编辑'
};
const entries = [['cover','封面'],['chapters','目录'],['style','排版'],['features','功能']];
function field(key,label,value) {
  return `<label class="prop">${label}<input type="text" data-prop="${key}" value="${esc(value)}"></label>`;
}
const choose = (options,selected) => options.map(([id,title]) =>
  `<option value="${esc(id)}" ${id===selected?'selected':''}>${esc(title)}</option>`).join('');
const shift = (key,index,length) =>
  `<div class="order-buttons"><button type="button" aria-label="上移" title="上移" data-move="${key}" data-step="-1" ${index<1?'disabled':''}>${icon('ArrowUp',15)}</button>
  <button type="button" aria-label="下移" title="下移" data-move="${key}" data-step="1" ${index<0||index>=length-1?'disabled':''}>${icon('ArrowDown',15)}</button></div>`;

function forEditing(config) {
  const draft=structuredClone(config);
  draft.appearance=appearance(draft.appearance);
  draft.chapters=book(draft).chapters.map(({notes,...group})=>({...group,order:notes.map(note=>note.id)}));
  draft.picks=draft.picks.filter(id=>articles.has(id));
  return draft;
}

export function studio(ctx, apply) {
  let draft=forEditing(ctx.config);
  let section='cover', current=0, selected=0, picked=0;
  let previewMode='home', previewReady=false, timer;
  const main=$('#contents');
  main.dataset.view='studio';
  main.innerHTML=`<header class="design-bar">
    <a class="studio-return" href="#/" title="回到书房">${icon('ChevronLeft',19)}书房</a><h1>站点设计</h1>
    <div><button type="button" class="compact" data-do="export">${icon('Download',16)}导出配置</button>
      <button type="button" class="primary" data-do="save">${icon('Check',16)}在本机应用</button></div>
    </header>
    <div class="design-body"><div class="design-options">
    <nav class="design-tabs">${entries.map(([id,label])=>`<button type="button" data-section="${id}">${label}</button>`).join('')}</nav>
    <div id="inspector"></div>
    <div class="publish-help">
      <details><summary>${icon('CloudDownload',16)}导入与发布</summary>
        <p>导出 <code>settings.json</code> 后，用它替换仓库的 <code>.atlas/settings.json</code> 并提交。也可以复制配置，在 GitHub 编辑页粘贴。</p>
        <div class="small-tools"><label class="compact">导入配置<input hidden type="file" id="import-config" accept=".json,application/json"></label>
        <button type="button" class="compact" data-do="copy">复制配置</button>
        <a id="edit-remote" class="compact" rel="noreferrer" target="_blank">在 GitHub 编辑</a></div>
      </details>
      <button class="text-button" type="button" data-do="reset">${icon('RotateCcw',15)}恢复站点默认</button>
    </div></div>
    <section class="preview-wrap"><div class="preview-head"><strong>实时预览</strong>
      <div class="segmented"><button type="button" data-preview="home">首页</button><button type="button" data-preview="note">正文</button></div>
      <button class="bare" type="button" data-do="phone" title="模拟窄屏" aria-label="模拟窄屏" aria-pressed="false">${icon('Columns2',18)}</button></div>
      <iframe id="design-frame" title="网站实时预览"></iframe>
    </section></div>`;
  const inspector=$('#inspector');
  const frame=$('#design-frame');
  const show=(message)=>toast(message);
  function notifyPreview() {
    const a=$('#edit-remote');
    const repo=safeLink(draft.repository);
    a.hidden=!repo || !repo.startsWith('https://github.com/');
    if (!a.hidden) a.href=repo.replace(/\/+$/,'')+'/edit/'+encodeURIComponent(draft.branch)+'/.atlas/settings.json';
    if (previewReady) frame.contentWindow.postMessage({type:'atlas-design',settings:draft},'*');
  }
  function preview(mode) {
    previewMode=mode;
    const group=draft.chapters[current];
    const id=group?.order[selected] || draft.chapters[0]?.order[0];
    const route=mode==='note' && id?articleUrl(id):'#/';
    $$('[data-preview]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preview===mode));
    const src='./index.html?preview=1'+route;
    if (frame.getAttribute('src')!==src) {
      frame.src=src;
      // A fragment-only navigation reuses the same document and already has a message listener.
      if (previewReady) notifyPreview();
    } else notifyPreview();
  }
  function onReady(e) {
    if (e.source===frame.contentWindow && e.data?.type==='atlas-ready') {
      previewReady=true;
      notifyPreview();
    }
  }
  window.addEventListener('message',onReady);

  function renderPicks() {
    const available=[...articles.values()].filter(n=>!draft.picks.includes(n.id));
    const picks=draft.picks.map(id=>[id,displayName(articles.get(id),draft)]);
    const addable=available.map(n=>[n.id,displayName(n,draft)]);
    return `<h3>首页精选</h3>
      ${picks.length?`<div class="order-row"><select aria-label="精选笔记" id="current-pick">${choose(picks,draft.picks[picked])}</select>
      ${shift('pick',picked,picks.length)}<button type="button" class="bare" data-do="unpick" title="移出精选" aria-label="移出精选">${icon('Minus',15)}</button></div>`:''}
      ${available.length?`<div class="order-row"><select aria-label="添加精选笔记" id="new-pick">${choose(addable)}</select>
      <button type="button" class="compact" data-do="pick">加入精选</button></div>`:''}`;
  }
  function draw() {
    $$('[data-section]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.section===section));
    if (section==='cover') {
      inspector.innerHTML=field('brand','站名',draft.brand)+field('title','封面标题',draft.title)+
        `<label class="prop">简介<textarea data-prop="subtitle" rows="3">${esc(draft.subtitle)}</textarea></label>
        <h3>封面图片</h3><div class="small-tools"><label class="compact">${icon('Upload',15)}从电脑选择<input type="file" hidden id="cover-file" accept="image/jpeg,image/png,image/webp"></label>
        <button type="button" class="text-button" data-do="original-cover">使用默认图</button><button type="button" class="text-button" data-do="blank">纯色</button></div>
        ${draft.cover.startsWith('data:')?'<p class="helper">所选图片会随配置一起导出。</p>':field('cover','站内路径或图片网址',draft.cover)}
        ${renderPicks()}`;
    }
    if (section==='chapters') {
      const ch=draft.chapters[current];
      const names=draft.chapters.map(c=>[c.id,c.title]);
      const id=ch.order[selected];
      const notes=ch.order.map(key=>[key,displayName(articles.get(key),draft)]);
      const moveOptions=names.filter(([key])=>key!==ch.id);
      inspector.innerHTML=`<h3>专题顺序</h3>
        <div class="order-row"><select id="current-chapter" aria-label="选择专题">${choose(names,ch.id)}</select>${shift('chapter',current,names.length)}</div>
        ${field('chapterTitle','专题名称',ch.title)}
        <label class="prop">专题导读<textarea data-prop="description" rows="3">${esc(ch.description)}</textarea></label>
        <h3>篇目顺序</h3><div class="order-row"><select size="6" id="current-note" aria-label="选择篇目">${choose(notes,id)}</select>${shift('article',selected,notes.length)}</div>
        ${id?field('noteLabel','目录简称',displayName(articles.get(id),draft)):''}
        ${moveOptions.length && id?`<div class="order-row"><select aria-label="目标专题" id="destination">${choose(moveOptions)}</select><button class="compact" type="button" data-do="move-to">移入此专题</button></div>`:''}
        <button class="compact" type="button" data-do="new-section">${icon('Plus',15)}新建专题</button>
        ${ch.order.length?'':`<button class="text-button" type="button" data-do="remove-section">移除空专题</button>`}
        <p class="helper">只调整网页目录。笔记源文件使用原来的名称和路径。空专题会在加入笔记后显示。</p>`;
    }
    if (section==='style') {
      inspector.innerHTML=`<h3>默认阅读样式</h3>${themeControls(draft.appearance)}
        <p class="helper">可切换到正文预览，查看字体、行距和阅读宽度。</p>`;
      bindStyle($('.theme-prefs',inspector),draft.appearance,notifyPreview);
    }
    if (section==='features') {
      inspector.innerHTML=`<h3>显示内容</h3>${Object.entries(fields).map(([key,label])=>
        `<label class="feature"><span>${label}</span><input type="checkbox" data-feature="${key}" ${draft.features[key]?'checked':''}></label>`).join('')}
        ${field('repository','GitHub 仓库',draft.repository)}${field('branch','默认分支',draft.branch)}${field('vault','Obsidian 库名',draft.vault)}`;
    }
    notifyPreview();
  }
  function updateSection(change) {
    change();
    draw();
    if (previewMode==='note') preview('note');
  }
  const json=()=>JSON.stringify(draft,null,2)+'\n';
  const actions = {
    export() {
      downloadJSON('settings.json',draft);
      show('已导出 settings.json，提交到仓库的 .atlas 目录即可发布。');
    },
    copy:()=>copyText(json()),
    save() {
      if (!draft.title.trim() || !draft.brand.trim()) return show('请填写站名和封面标题。');
      if (draft.cover && !coverUrl(draft.cover)) return show('封面需选用站内 assets/ 图片或有效网址。');
      if (!save('design',draft)) return show('本机存储空间不足。可以先导出配置。');
      save('preferences',null);
      apply(draft);location.hash='#/';show('已在当前浏览器应用站点设计。');
    },
    reset() {
      if (!confirm('恢复仓库中的站点设计和默认阅读设置？收藏和整理状态将保留。')) return;
      save('design',null);save('preferences',null);
      draft=forEditing(defaults);current=selected=picked=0;apply(defaults);location.hash='#/';
    },
    phone() {
      const narrow=$('.preview-wrap').classList.toggle('narrow');
      $('[data-do="phone"]').setAttribute('aria-pressed',String(narrow));
    },
    'original-cover':()=>updateSection(()=>{draft.cover=defaults.cover;}),
    blank:()=>updateSection(()=>{draft.cover='';}),
    pick:()=>updateSection(()=>{draft.picks.push($('#new-pick').value);picked=draft.picks.length-1;}),
    unpick:()=>updateSection(()=>{draft.picks.splice(picked,1);picked=0;}),
    'move-to':()=>updateSection(()=>{
      const target=draft.chapters.find(c=>c.id===$('#destination').value);
      const [id]=draft.chapters[current].order.splice(selected,1);
      target.order.push(id);
      selected=0;
    }),
    'new-section':()=>updateSection(()=>{
      draft.chapters.push({id:'group-'+Date.now().toString(36),title:'新专题',description:'',folders:[],order:[]});
      current=draft.chapters.length-1;selected=0;
    }),
    'remove-section':()=>updateSection(()=>{
      draft.chapters.splice(current,1);
      current=selected=0;
    })
  };
  function click(e) {
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    const {section:tab, preview:mode, do:action, move, step}=b.dataset;
    if (tab) {
      section=tab; draw(); preview(tab==='style'?'note':'home');
    } else if (mode) preview(mode);
    else if (action) actions[action]?.();
    else if (move) updateSection(()=>{
      const list=move==='article'?draft.chapters[current].order:move==='pick'?draft.picks:draft.chapters;
      const from=move==='article'?selected:move==='pick'?picked:current;
      const to=from+Number(step);
      if (to<0 || to>=list.length) return;
      [list[from],list[to]]=[list[to],list[from]];
      if (move==='article') selected=to;
      else if (move==='pick') picked=to;
      else current=to;
    });
  }
  function input(e) {
    const key=e.target.dataset.prop;
    const feature=e.target.dataset.feature;
    const ch=draft.chapters[current];
    if (feature) draft.features[feature]=e.target.checked;
    else if (key==='chapterTitle') { ch.title=e.target.value; $('#current-chapter').selectedOptions[0].text=ch.title; }
    else if (key==='description') ch.description=e.target.value;
    else if (key==='noteLabel') {
      draft.labels[ch.order[selected]]=e.target.value;
      $('#current-note').selectedOptions[0].text=e.target.value;
    } else if (key) draft[key]=e.target.value;
    else return;
    clearTimeout(timer);timer=setTimeout(notifyPreview,100);
  }
  async function change(e) {
    const {id,selectedIndex,files}=e.target;
    if (id==='current-chapter') updateSection(()=>{current=selectedIndex;selected=0;});
    if (id==='current-note') updateSection(()=>{selected=selectedIndex;});
    if (id==='current-pick') updateSection(()=>{picked=selectedIndex;});
    if (!files?.[0]) return;
    try {
      if (id==='import-config') {
        const data=JSON.parse(await files[0].text());
        if (!usableSettings(data)) throw Error('文件格式错误');
        draft=forEditing(data);current=selected=picked=0;draw();
        show('配置已载入预览。');
      }
      if (id==='cover-file') {
        const picture=await createImageBitmap(files[0]);
        const ratio=Math.min(1,2200/picture.width,1200/picture.height);
        const canvas=document.createElement('canvas');
        canvas.width=Math.round(picture.width*ratio);
        canvas.height=Math.round(picture.height*ratio);
        canvas.getContext('2d').drawImage(picture,0,0,canvas.width,canvas.height);
        picture.close();
        draft.cover=canvas.toDataURL('image/webp',0.9);
        draw();
      }
    } catch { show(id==='import-config'?'请导入本书房导出的 settings.json。':'无法读取封面，请选择其他图片。'); }
  }
  main.addEventListener('click',click);
  main.addEventListener('input',input);
  main.addEventListener('change',change);
  draw();
  preview('home');
  return () => {
    clearTimeout(timer);
    main.removeEventListener('click',click);
    main.removeEventListener('change',change);
    main.removeEventListener('input',input);
    window.removeEventListener('message',onReady);
    frame.remove();
  };
}
