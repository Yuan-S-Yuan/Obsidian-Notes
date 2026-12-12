import { $, $$, button, icon, themes, fonts, fontFields, lightChoices, appearance, save, load, toast, isPreview } from './core.js';

const dark = matchMedia('(prefers-color-scheme:dark)');
let active;
export function paint(style) {
  active = appearance(style);
  const root = document.documentElement;
  const night = active.theme === 'dark' || (active.theme === 'system' && dark.matches);
  root.dataset.theme = night ? 'dark' : 'light';
  root.dataset.font = active.font;
  root.style.setProperty('--pick',active.accent);
  root.style.setProperty('--measure',active.width + 'px');
  root.style.setProperty('--body-size',active.size + 'px');
  root.style.setProperty('--body-leading',active.leading);
  const mode = $('[data-action="theme"]');
  if (mode) {
    mode.innerHTML = icon(night ? 'Sun':'Moon',19);
    mode.title = night ? '切换浅色模式':'切换深色模式';
    mode.setAttribute('aria-label',mode.title);
  }
}
dark.addEventListener('change',() => { if (active?.theme === 'system') paint(active); });

export function themeControls(style) {
  const options = Object.entries(themes).map(([id, name]) =>
    `<button type="button" data-mode="${id}" aria-pressed="${style.theme===id}">${icon({dark:'Moon',light:'Sun',system:'Monitor'}[id],16)}${name}</button>`).join('');
  const colors = lightChoices.map((color,i) =>
    `<button type="button" aria-pressed="${style.accent===color}" data-color="${color}" style="--swatch:${color}" aria-label="${['海蓝','松绿','紫罗兰','陶土','石墨'][i]}">${icon('Check',15)}</button>`).join('');
  const fontList = Object.entries(fonts).map(([id, label]) =>
    `<option value="${id}" ${id===style.font?'selected':''}>${label}</option>`).join('');
  const scales = fontFields.map(([key,label,min,max,step,unit]) =>
    `<label class="scale"><span>${label}<output>${style[key]}${unit}</output></span><input type="range" data-style="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${style[key]}"></label>`).join('');
  return `<div class="theme-prefs"><div class="segmented" aria-label="颜色模式">${options}</div>
    <div class="color-field"><span>强调色</span><div class="swatches">${colors}<input type="color" data-style="accent" value="${style.accent}" title="自选颜色" aria-label="自选强调色"></div></div>
    <label class="face-field">正文字体<select data-style="font">${fontList}</select></label>${scales}</div>`;
}
export function bindStyle(container, style, update) {
  function apply(key, value) {
    style[key] = value;
    $$('[data-mode]',container).forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===style.theme));
    $$('[data-color]',container).forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===style.accent));
    $('[data-style="accent"]',container).value = style.accent;
    update(key,value);
  }
  container.onclick = e => {
    const opt = e.target.closest('[data-mode],[data-color]');
    if (opt?.dataset.mode) apply('theme',opt.dataset.mode);
    if (opt?.dataset.color) apply('accent',opt.dataset.color);
  };
  container.oninput = e=>{
    const control = e.target;
    if (!control.dataset.style) return;
    const range = control.type==='range';
    const value = range ? control.valueAsNumber : control.value;
    if (range) $('output',control.closest('label')).textContent = value + control.dataset.unit;
    apply(control.dataset.style,value);
  };
}
export function effective(config) {
  return appearance({ ...config.appearance, ...(isPreview ? {} : load('preferences',{})) });
}
export function setPreference(config,key,value) {
  const prefs = { ...load('preferences',{}), [key]:value };
  if (!isPreview && !save('preferences',prefs)) toast('浏览器限制了存储，当前页面仍可使用。');
  paint({ ...config.appearance,...prefs });
}
export function switchTheme(config) {
  setPreference(config,'theme',document.documentElement.dataset.theme==='dark'?'light':'dark');
}
export function showPreferences(config) {
  const dialog = $('#preferences');
  const style = effective(config);
  dialog.innerHTML = `<div class="dialog-head"><h2>阅读设置</h2>${button('close','关闭','X')}</div>
    <p class="helper">设置保存在当前浏览器。</p>${themeControls(style)}
    <div class="dialog-foot"><button type="button" class="text-button" data-reset>恢复默认</button>
      ${isPreview?'':'<a class="compact" href="#/studio">站点设计</a>'}</div>`;
  bindStyle($('.theme-prefs',dialog),style,(key,value)=>setPreference(config,key,value));
  $('[data-reset]',dialog).onclick = () => {
    save('preferences',null);
    paint(config.appearance);
    showPreferences(config);
  };
  if (!dialog.open) dialog.showModal();
}
