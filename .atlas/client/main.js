import {
  $, icon, button, articles, defaults, library, isPreview, load, save, watchStorage,
  toast, book, chunk, href, locationInfo, coverUrl, displayName, esc
} from './core.js';
import { sidePanel, home, listing, searchPage, saveControl } from './catalogue.js';
import { paint, showPreferences, effective, switchTheme } from './preferences.js';
import { readPage, jumpTo, enhanceArticle, showImage, trackReading, mathStyles, copyText } from './reader.js';
import { studio, usableSettings } from './studio.js';
import { exportReading, importReading } from './records.js';

const main = $('#contents');
const panel = $('#rail');
const query = $('#query');
const mobile = matchMedia('(max-width:940px)');
const previousMarks = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('research-notebook.marks.v1') || '{}');
    return Object.fromEntries([...articles.keys()].filter(id=>stored[id]).map(id=>[id,stored[id]]));
  } catch { return {}; }
};
const localConfig = load('design',null);
const ctx = {
  marks: isPreview ? {} : load('marks',previousMarks()),
  tree:load('tree','book'), expanded:new Map(), sort:'order', route:{view:''},
  history:isPreview ? [] : load('history',[]).filter(h=>articles.has(h.id)),
  homeTab:'picks', collapsed:!isPreview && load('collapsed',false)
};
let renderId=0;
let disposeView;
let stopSearch;
let historyTimer;
let searchReturn='#/';

function applyConfig(next) {
  ctx.config=next;
  ctx.book=book(next);
  ctx.cover=coverUrl(next.cover);
  $('#brand').textContent=next.brand;
  $('#tools').innerHTML=button('search','搜索','Search','bare reveal-search') +
    button('theme','切换主题','Moon') +
    `<button data-action="preferences" class="compact preferences-trigger" type="button" aria-label="阅读设置" title="阅读设置">${icon('Settings2',17)}<span>阅读设置</span></button>`;
  paint(effective(next));
}
applyConfig(!isPreview && usableSettings(localConfig)?localConfig:defaults);
$('#search-symbol').innerHTML=icon('Search',18);
$('.end-search').innerHTML=icon('X');
if (/mac/i.test(navigator.platform)) $('kbd').textContent='⌘ K';
document.documentElement.classList.toggle('preview',isPreview);

function updateMenu() {
  document.body.classList.toggle('collapsed',ctx.collapsed && !mobile.matches);
  const trigger=$('.mobile-menu');
  const open=mobile.matches ? document.body.classList.contains('menu-open') : !ctx.collapsed;
  trigger.innerHTML=icon(mobile.matches ? (open?'X':'Menu') : (open?'PanelLeftClose':'PanelLeftOpen'),19);
  trigger.setAttribute('aria-expanded',String(open));
  trigger.setAttribute('aria-label',open?'收起目录':'打开目录');
  panel.inert=!open;
  main.inert=mobile.matches && open;
}
function dismiss() {
  document.body.classList.remove('menu-open');
  $('#shade').hidden=true;
  updateMenu();
}
function toggleMenu() {
  if (mobile.matches) {
    const open=document.body.classList.toggle('menu-open');
    $('#shade').hidden=!open;
    if (open) query.blur();
  } else {
    ctx.collapsed=!ctx.collapsed;
    if (!isPreview) save('collapsed',ctx.collapsed);
  }
  updateMenu();
}
mobile.addEventListener('change',dismiss);
updateMenu();

function refreshRail() {
  const oldTop=$('#chapters')?.scrollTop || 0;
  panel.innerHTML=sidePanel(ctx);
  const nav=$('#chapters');
  if (nav) {
    nav.scrollTop=oldTop;
    const here=$('[aria-current="page"]',nav);
    if (here) {
      const rect=here.getBoundingClientRect(), area=nav.getBoundingClientRect();
      if (rect.top < area.top || rect.bottom > area.bottom) nav.scrollTop += rect.top-area.top-40;
    }
  }
}

function remember(id, h) {
  if (isPreview) return;
  ctx.history=[{id,h},...ctx.history.filter(item=>item.id!==id)].slice(0,20);
  clearTimeout(historyTimer);
  historyTimer=setTimeout(()=>save('history',ctx.history),160);
}
window.addEventListener('pagehide',()=>{
  if (historyTimer) save('history',ctx.history);
});
function mark(id,change) {
  const marks=isPreview ? ctx.marks : load('marks',ctx.marks);
  marks[id]={...marks[id],...change};
  ctx.marks=marks;
  const saved=isPreview || save('marks',marks);
  if (!saved) toast('浏览器限制了存储，本次标记只在当前页面生效。');
  return saved;
}

async function render({preserve=false,force=false}={}) {
  const current=++renderId;
  const old=ctx.route;
  const route=locationInfo();
  ctx.route=route;
  if (!force && old.view==='note' && route.view==='note' && old.value===route.value && $('.prose')) {
    jumpTo(route.h);
    return;
  }
  if (route.view==='search' && old.view!=='search') searchReturn=old.view==='note'?href('note',old.value):'#/all';
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  disposeView?.();
  disposeView=null;
  dismiss();
  document.body.classList.toggle('designer',route.view==='studio' && !isPreview);
  if (route.view==='studio' && !isPreview) {
    document.title='站点设计 · '+ctx.config.brand;
    disposeView=studio(ctx,applyConfig);
    return;
  }
  if (route.view!=='search') {
    query.value='';
    document.body.classList.remove('searching');
    if (document.activeElement===query) query.blur();
  } else if (document.activeElement!==query) query.value=route.value;
  document.body.classList.toggle('has-query',Boolean(query.value));
  if (route.view==='folder') ctx.tree='folders';
  if (route.view==='chapter') ctx.tree='book';
  main.dataset.view=route.view;
  refreshRail();
  if (!preserve) window.scrollTo(0,0);
  const article=route.view==='note' && articles.get(route.value);
  let page;
  try {
    if (route.view==='home') {
      page=home(ctx);
    } else if (article) {
      main.innerHTML=`<p class="waiting" role="status">正在打开《${esc(displayName(article,ctx.config))}》…</p>`;
      const [data]=await Promise.all([chunk(article.payload),mathStyles()]);
      if (current!==renderId) return;
      page=readPage(ctx,article,data);
    } else if (route.view==='search' && route.value) {
      main.innerHTML='<p role="status" class="waiting">正在检索笔记…</p>';
      const search=await chunk(library.searchId);
      if (current!==renderId) return;
      page=searchPage(ctx,search);
    } else if (route.view==='note') {
      page='<h1>找不到这篇笔记</h1><p>笔记可能已改名或移到其他目录。</p><a href="#/all" class="compact">浏览全部笔记</a>';
    } else page=listing(ctx);
  } catch (error) {
    if (current!==renderId) return;
    page=`<h1>加载失败</h1><p>${esc(error.message)}</p><button type="button" class="compact" data-action="retry">重新加载</button>`;
  }
  main.innerHTML=page;
  document.title=($('h1',main)?.textContent || ctx.config.title)+' · '+ctx.config.brand;
  if (article && $('.prose')) {
    enhanceArticle(article);
    disposeView=trackReading(h=>remember(article.id,h),ctx.config.features.progress);
    if (!preserve) jumpTo(route.h);
    if (route.h) document.fonts.ready.then(()=>{
      if (current===renderId && !preserve) jumpTo(route.h);
    });
  }
  if (!preserve && route.view!=='search' && document.activeElement!==query) main.focus({preventScroll:true});
  window.dispatchEvent(new CustomEvent('atlas:page',{detail:{note:article?.id || null,main,view:route.view}}));
}

function find() {
  const value=query.value.trim();
  const target=value ? href('search',value) : searchReturn;
  if (ctx.route.view==='search' && value) {
    try {
      history.replaceState(null,'',target);
      render();
    } catch { location.hash=target; }
  } else if (value || ctx.route.view==='search') location.hash=target;
}
function focusQuery() {
  dismiss();
  document.body.classList.add('searching');
  query.focus();
  query.select();
}
function endQuery() {
  clearTimeout(stopSearch);
  query.value='';
  query.blur();
  document.body.classList.remove('searching','has-query');
  if (ctx.route.view==='search') location.hash=searchReturn;
}
$('#find').onsubmit=e=>{e.preventDefault();clearTimeout(stopSearch);find();};
query.addEventListener('input',e=>{
  clearTimeout(stopSearch);
  document.body.classList.toggle('has-query',Boolean(query.value));
  if (!e.isComposing) stopSearch=setTimeout(find,180);
});
query.addEventListener('compositionend',()=>{clearTimeout(stopSearch);stopSearch=setTimeout(find,180);});
query.addEventListener('compositionstart',()=>clearTimeout(stopSearch));

panel.addEventListener('toggle',e=>{
  if (e.target.dataset.chapter) ctx.expanded.set(e.target.dataset.chapter,e.target.open);
},true);
const actions = {
  menu:toggleMenu, dismiss, search:focusQuery, 'end-search':endQuery, theme:()=>switchTheme(ctx.config),
  preferences:()=>showPreferences(ctx.config), close:b=>b.closest('dialog')?.close(),
  copy:b=>copyText($('code',b.closest('pre')).textContent),
  'export-reading':()=>exportReading(ctx),
  'import-reading':()=>$('#reading-file')?.click(),
  retry:()=>location.reload(), top:()=>{ window.scrollTo(0,0); }
};
document.addEventListener('click',e=>{
  if (document.body.classList.contains('designer')) return;
  const target=e.target;
  const action=target.closest('[data-action]');
  if (action) { actions[action.dataset.action]?.(action); return; }
  if (target.matches('dialog') && e.target===$('#preferences')) {
    const box=target.getBoundingClientRect();
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) target.close();
  }
  const saveButton=target.closest('[data-save]');
  if (saveButton) {
    const id=saveButton.dataset.save;
    const saved=!ctx.marks[id]?.saved;
    if (mark(id,{saved})) toast(saved?'已加入收藏':'已取消收藏');
    if (ctx.route.view==='saved' && !saved) render({preserve:true});
    else {
      saveButton.outerHTML=saveControl(articles.get(id),ctx.marks,saveButton.classList.contains('compact'));
      refreshRail();
    }
    return;
  }
  if (target.closest('[data-tree]')) {
    ctx.tree=target.closest('[data-tree]').dataset.tree;
    if (!isPreview) save('tree',ctx.tree);
    refreshRail();
    return;
  }
  if (target.closest('[data-tab]')) {
    ctx.homeTab=target.closest('[data-tab]').dataset.tab;
    render({preserve:true});
    return;
  }
  if (target.matches('.prose img') && !target.closest('a')) { showImage(target); return; }
  const anchor=target.closest('a');
  if (anchor && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
    clearTimeout(stopSearch);
    if (anchor.classList.contains('skip')) { e.preventDefault(); main.focus(); return; }
    const ref=anchor.getAttribute('href');
    if (ref?.startsWith('#fn') && $('.prose')) {
      e.preventDefault();
      document.getElementById(ref.slice(1))?.scrollIntoView();
      return;
    }
    if (ref?.startsWith('#/')) {
      dismiss();
      if (ref===location.hash) {
        e.preventDefault();
        if (ctx.route.view==='note') jumpTo(ctx.route.h); else window.scrollTo(0,0);
      }
    }
  }
});
main.addEventListener('change',async e=>{
  if (e.target.id==='reading-file') {
    const file=e.target.files?.[0];
    e.target.value='';
    if (await importReading(file,ctx)) {
      clearTimeout(historyTimer);
      render({preserve:true});
    }
  }
  if (e.target.id==='sort') {
    ctx.sort=e.target.value;
    render({preserve:true});
    $('#sort')?.focus({preventScroll:true});
  }
  if (e.target.id==='status') {
    if (mark(ctx.route.value,{status:e.target.value})) toast('整理状态已保存');
    refreshRail();
  }
});
document.addEventListener('keydown',e=>{
  if (e.isComposing || document.body.classList.contains('designer') || $('dialog[open]')) return;
  const editing=e.target.matches('input,select,textarea,[contenteditable]');
  if (e.key==='Escape') {
    if (document.body.classList.contains('menu-open')) dismiss();
    else if (document.activeElement===query || ctx.route.view==='search') endQuery();
  }
  if ((!editing && e.key==='/' && !e.altKey) || (e.key.toLowerCase()==='k' && (e.ctrlKey||e.metaKey))) {
    e.preventDefault();
    focusQuery();
  }
  if (e.target.matches('.prose img') && ['Enter',' '].includes(e.key)) {
    e.preventDefault();showImage(e.target);
  }
});
watchStorage(key=>{
  if (isPreview || ctx.route.view==='studio') return;
  if (key==='marks') {
    ctx.marks=load('marks',{});
    refreshRail();
    if (ctx.route.view==='note') {
      const note=articles.get(ctx.route.value);
      if (!note || !$('#status')) return;
      $('#status').value=ctx.marks[note.id]?.status || '';
      $('.actions .bookmark').outerHTML=saveControl(note,ctx.marks,true);
    } else render({preserve:true});
  }
  if (key==='preferences') paint(effective(ctx.config));
  if (key==='design') {
    const next=load('design',null);
    applyConfig(usableSettings(next)?next:defaults);
    render({preserve:true,force:true});
  }
});
window.addEventListener('hashchange',()=>render());
if ('scrollRestoration' in history) history.scrollRestoration='manual';
if (isPreview) {
  window.addEventListener('message',e=>{
    if (e.source!==parent || e.data?.type!=='atlas-design' || !usableSettings(e.data.settings)) return;
    applyConfig(e.data.settings);
    render({preserve:true,force:true});
  });
  parent.postMessage({type:'atlas-ready'},'*');
}
render();
