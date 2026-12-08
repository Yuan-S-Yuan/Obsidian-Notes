(() => {
  "use strict";
  const root = document.documentElement;
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "research-notebook.appearance.v1:" + location.pathname.replace(/\/index\.html$/i, "/");
  const fonts = {sans: "var(--sans)", serif: "var(--serif)", mono: "var(--mono)"};
  const base = {theme:"system", accent:"#246750", font:"sans", fontSize:17, lineHeight:1.85, width:760};
  const limits = {fontSize:[14,24], lineHeight:[1.5,2.2], width:[520,1000]};

  function valid(key, value) {
    if (key === "theme") return ["system","light","dark"].includes(value);
    if (key === "font") return Object.hasOwn(fonts, value);
    if (key === "accent") return typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
    return Object.hasOwn(limits, key) && Number.isFinite(value) && value >= limits[key][0] && value <= limits[key][1];
  }
  function clean(object) {
    const fields = {};
    for (const key of Object.keys(base)) {
      if (object && valid(key, object[key])) fields[key] = object[key];
    }
    return fields;
  }
  function readStored() {
    try { return clean(JSON.parse(localStorage.getItem(storageKey))); } catch { return {}; }
  }
  const defaults = {...base, ...clean(window.BOOK_CONFIG?.appearance)};
  let overrides = readStored();
  let values;
  let dialog;

  // Adjust a chosen hue only as far as needed for readable text and links.
  function readableAccent(hex, dark) {
    const rgb = [1,3,5].map(offset => parseInt(hex.slice(offset,offset+2),16));
    function luminance(channels) {
      const [r,g,b] = channels.map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    }
    const background = luminance(dark ? [36,42,45] : [247,247,244]);
    for (let i = 0; i <= 100; i++) {
      const adjusted = rgb.map(c => Math.round(c + ((dark ? 255 : 0) - c) * i / 100));
      const color = luminance(adjusted);
      if ((Math.max(color,background) + 0.05) / (Math.min(color,background) + 0.05) >= 4.7) {
        return "#" + adjusted.map(n => n.toString(16).padStart(2,"0")).join("");
      }
    }
    return dark ? "#ffffff" : "#000000";
  }
  function apply() {
    values = {...defaults, ...overrides};
    const dark = values.theme === "dark" || (values.theme === "system" && scheme.matches);
    root.dataset.theme = dark ? "dark" : "light";
    root.style.setProperty("--book-accent", readableAccent(values.accent, dark));
    root.style.setProperty("--reading-width", values.width + "px");
    root.style.setProperty("--reading-size", values.fontSize + "px");
    root.style.setProperty("--reading-leading", values.lineHeight);
    root.style.setProperty("--reading-font", fonts[values.font]);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#1b2022" : "#fafaf7");
    if (dialog?.open) updateControls();
  }
  function save(key, value) {
    if (!valid(key, value)) return;
    try {
      const stored = readStored();
      if (value === defaults[key]) delete stored[key]; else stored[key] = value;
      localStorage.setItem(storageKey, JSON.stringify(stored));
      overrides = stored;
    } catch {
      overrides[key] = value;
      dialog.querySelector(".pref-notice").textContent = "浏览器限制了存储，本次设置会保留到关闭页面。";
    }
    apply();
  }
  function updateControls() {
    for (const key of Object.keys(base)) {
      const field = dialog.querySelector("form").elements.namedItem(key);
      field.value = String(values[key]);
    }
    dialog.querySelector("[data-value=fontSize]").textContent = values.fontSize + " px";
    dialog.querySelector("[data-value=lineHeight]").textContent = values.lineHeight.toFixed(2).replace(/0$/, "") + " 倍";
    dialog.querySelector("[data-value=width]").textContent = values.width + " px";
    dialog.querySelector("[data-value=accent]").textContent = values.accent.toUpperCase();
    for (const button of dialog.querySelectorAll("[data-swatch]")) {
      button.setAttribute("aria-pressed", String(button.dataset.swatch === values.accent.toLowerCase()));
    }
  }
  const swatches = [
    ["#246750","松绿"], ["#386f98","湖蓝"], ["#856097","紫藤"], ["#9c6038","赭石"]
  ];
  function createDialog() {
    dialog = document.createElement("dialog");
    dialog.id = "reading-preferences";
    dialog.setAttribute("aria-labelledby", "pref-title");
    const swatchButtons = swatches.map(([hex,name]) => '<button type="button" class="pref-swatch" data-swatch="' + hex +
      '" style="--swatch:' + hex + '" aria-label="强调色：' + name + '" title="' + name + '"></button>').join("");
    dialog.innerHTML = '<form><div class="pref-header"><h2 id="pref-title">阅读设置</h2>' +
      '<button type="button" class="pref-close" aria-label="关闭阅读设置">×</button></div>' +
      '<fieldset class="pref-field"><legend>显示模式</legend><div class="pref-segments">' +
      '<label><input type="radio" name="theme" value="system"><span>跟随系统</span></label>' +
      '<label><input type="radio" name="theme" value="light"><span>明亮</span></label>' +
      '<label><input type="radio" name="theme" value="dark"><span>暗色</span></label></div></fieldset>' +
      '<fieldset class="pref-field"><legend>强调色</legend><div class="pref-colors">' + swatchButtons +
      '<label class="pref-custom-color"><input type="color" name="accent" aria-label="自定义强调色"><span data-value="accent"></span></label></div></fieldset>' +
      '<div class="pref-row"><label for="pref-font">正文字体</label><select name="font" id="pref-font">' +
      '<option value="sans">黑体</option><option value="serif">宋体</option><option value="mono">等宽</option></select></div>' +
      '<div class="pref-row"><label for="pref-size">正文字号</label><input id="pref-size" type="range" name="fontSize" min="14" max="24" step="1"><output data-value="fontSize" for="pref-size"></output></div>' +
      '<div class="pref-row"><label for="pref-leading">行距</label><input id="pref-leading" type="range" name="lineHeight" min="1.5" max="2.2" step="0.05"><output data-value="lineHeight" for="pref-leading"></output></div>' +
      '<div class="pref-row"><label for="pref-width">正文宽度</label><input id="pref-width" type="range" name="width" min="520" max="1000" step="10"><output data-value="width" for="pref-width"></output></div>' +
      '<div class="pref-preview" aria-label="排版预览">扩散模型与雷达感知<br>Diffusion &amp; Radar</div>' +
      '<p class="pref-notice" role="status">个人偏好保存在当前浏览器。</p>' +
      '<div class="pref-footer"><button type="button" class="pref-reset">恢复站点默认</button><a href="./customize.html">编辑站点配置</a></div></form>';
    document.body.append(dialog);
    dialog.querySelector("form").addEventListener("submit", event => event.preventDefault());
    dialog.querySelector(".pref-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("input", ({target}) => {
      if (!Object.hasOwn(base,target.name)) return;
      save(target.name, Object.hasOwn(limits,target.name) ? Number(target.value) : target.value);
    });
    for (const button of dialog.querySelectorAll("[data-swatch]")) {
      button.addEventListener("click", () => save("accent", button.dataset.swatch));
    }
    dialog.querySelector(".pref-reset").addEventListener("click", () => {
      overrides = {};
      let message = "已恢复站点默认。";
      try { localStorage.removeItem(storageKey); } catch { message = "本次阅读已恢复站点默认。"; }
      dialog.querySelector(".pref-notice").textContent = message;
      apply();
    });
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  document.querySelector("#open-settings")?.addEventListener("click", () => {
    if (!dialog) createDialog();
    dialog.showModal();
    updateControls();
  });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) { overrides = readStored(); apply(); }
  });
  scheme.addEventListener("change", apply);
  apply();
})();
