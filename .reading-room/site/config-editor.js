(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const status = el("editor-status");
  if (!window.BOOK_CONFIG || !Array.isArray(window.VAULT?.notes)) {
    status.textContent = "请先更新知识库，再打开配置页。";
    document.querySelector(".export-btn").disabled = true;
    return;
  }
  const cfg = structuredClone(window.BOOK_CONFIG);
  const notes = window.VAULT.notes;
  const byId = new Map(notes.map(note => [note.id, note]));
  const topics = cfg.topics ||= [];
  const originalFeatures = cfg.features ||= {};
  const appearance = cfg.appearance ||= {};
  cfg.featured ||= [];
  const featureKeys = ["outline", "backlinks", "repository", "editLink"];
  const siteFields = ["brand", "title", "subtitle", "coverImage", "repoUrl"];
  const defaultStyle = {theme:"system", accent:"#246750", font:"sans", fontSize:17, lineHeight:1.85, width:760};
  for (const note of notes) {
    if (!topics.some(topic => topic.folder === note.topic)) {
      topics.push({folder:note.topic, title:note.topic, label:"", description:"", order:[]});
    }
  }
  function options(select, values, label, selected) {
    select.replaceChildren(...values.map(value => new Option(label(value), value)));
    if (values.length) select.value = values.includes(selected) ? selected : values[0];
  }
  const noteName = id => byId.get(id)?.title || id;
  function selectableOrder(topic) {
    const visible = notes.filter(note => note.topic === topic.folder)
      .sort((a,b) => a.title.localeCompare(b.title,"zh-CN")).map(note => note.id);
    return [...new Set([...(topic.order || []), ...visible])];
  }
  function canMove(select, up, down) {
    const i = select.selectedIndex;
    el(up).disabled = i < 1;
    el(down).disabled = i < 0 || i >= select.length-1;
  }
  const topicSelect = el("topic-picker");
  const noteSelect = el("note-order");
  const featuredSelect = el("featured-list");
  function currentTopic() { return topics.find(t => t.folder === topicSelect.value); }
  function drawTopics(folder, note) {
    options(topicSelect, topics.map(t=>t.folder), f=>topics.find(t=>t.folder===f).title || f, folder);
    const topic = currentTopic();
    for (const field of ["title","label","description"]) {
      const input = el("topic-"+field);
      input.value = topic?.[field] || "";
      input.disabled = !topic;
    }
    options(noteSelect, topic ? selectableOrder(topic) : [], noteName, note);
    canMove(topicSelect,"topic-up","topic-down");
    canMove(noteSelect,"note-up","note-down");
    updatePreview();
  }
  function drawFeatured(id) {
    options(featuredSelect, cfg.featured, noteName, id);
    options(el("featured-candidates"), notes.map(n=>n.id).filter(key=>!cfg.featured.includes(key)), noteName);
    el("featured-add").disabled = !el("featured-candidates").length;
    el("featured-remove").disabled = !featuredSelect.length;
    canMove(featuredSelect,"featured-up","featured-down");
  }
  function move(array, index, step) {
    const dest = index+step;
    if (index < 0 || dest < 0 || dest >= array.length) return;
    [array[index], array[dest]] = [array[dest], array[index]];
  }
  for (const [suffix,step] of [["up",-1],["down",1]]) {
    el("topic-"+suffix).onclick = () => {
      const topic = currentTopic();
      move(topics, topicSelect.selectedIndex, step);
      drawTopics(topic.folder);
    };
    el("note-"+suffix).onclick = () => {
      const topic = currentTopic(), note = noteSelect.value;
      topic.order = selectableOrder(topic);
      move(topic.order, noteSelect.selectedIndex, step);
      drawTopics(topic.folder,note);
    };
    el("featured-"+suffix).onclick = () => {
      const note = featuredSelect.value;
      move(cfg.featured, featuredSelect.selectedIndex, step);
      drawFeatured(note);
    };
  }
  topicSelect.onchange = () => drawTopics(topicSelect.value);
  noteSelect.onchange = () => canMove(noteSelect,"note-up","note-down");
  featuredSelect.onchange = () => canMove(featuredSelect,"featured-up","featured-down");
  el("featured-add").onclick = () => {
    const note = el("featured-candidates").value;
    if (note && !cfg.featured.includes(note)) cfg.featured.push(note);
    drawFeatured(note);
  };
  el("featured-remove").onclick = () => {
    cfg.featured = cfg.featured.filter(id => id !== featuredSelect.value);
    drawFeatured();
  };
  for (const key of ["title","label","description"]) {
    const input = el("topic-"+key);
    input.oninput = () => {
      const topic = currentTopic();
      topic[key] = input.value;
      if (key === "title") topicSelect.selectedOptions[0].text = input.value || topic.folder;
      updatePreview();
    };
  }
  function updatePreview() {
    for (const key of ["brand","title","subtitle"]) el("preview-"+key).textContent = cfg[key] || "";
    const pic = el("preview-image");
    const src = (cfg.coverImage || "").trim();
    // A preview may load ordinary site artwork or a selected raster file.
    const allowed = /^(?:https?:\/\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(src) ||
      (!/^[\w+.-]+:/.test(src) && !src.startsWith("//"));
    if (src && allowed) {
      if (pic.getAttribute("src") !== src) {
        pic.hidden = true;
        pic.src = src;
      }
    } else { pic.hidden = true; pic.removeAttribute("src"); }
    document.querySelector(".cover-sample").style.backgroundColor = appearance.accent || defaultStyle.accent;
    el("preview-topics").replaceChildren(...topics.map(t => {
      const item = document.createElement("li");
      item.textContent = t.title || t.folder;
      return item;
    }));
  }
  el("preview-image").onload = () => { el("preview-image").hidden = false; };
  el("preview-image").onerror = () => { el("preview-image").hidden = true; };
  for (const key of siteFields) {
    const input = el(key);
    // Embedded covers can be several MB. Keep their data out of the text box.
    const embedded = key === "coverImage" && cfg[key]?.startsWith("data:image/");
    input.value = embedded ? "" : cfg[key] || "";
    if (embedded) input.placeholder = "当前使用嵌入图片；填写路径即可替换";
    input.oninput = () => { cfg[key] = input.value; updatePreview(); };
  }
  el("cover-file").onchange = () => {
    const file = el("cover-file").files[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      status.textContent = "请选择 JPG、PNG 或 WebP 图片。";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      cfg.coverImage = reader.result;
      el("coverImage").value = "";
      el("coverImage").placeholder = file.name;
      status.textContent = "已将封面图片加入当前配置。";
      updatePreview();
    };
    reader.readAsDataURL(file);
  };
  for (const [key,value] of Object.entries(defaultStyle)) {
    const input = el(key);
    input.value = appearance[key] ?? value;
    input.oninput = () => {
      appearance[key] = typeof value === "number" ? input.valueAsNumber : input.value;
      updatePreview();
    };
  }
  for (const key of featureKeys) {
    const checkbox = el(key);
    checkbox.checked = originalFeatures[key] !== false;
    checkbox.onchange = () => { originalFeatures[key] = checkbox.checked; };
  }
  el("config-form").onsubmit = event => {
    event.preventDefault();
    const content = "// 站点配置，可在 customize.html 中编辑并重新导出。\nwindow.BOOK_CONFIG = " +
      JSON.stringify(cfg, null, 2) + ";\n";
    const url = URL.createObjectURL(new Blob([content], {type:"text/javascript;charset=utf-8"}));
    const link = Object.assign(document.createElement("a"), {href:url, download:"config.js"});
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = "已导出。用下载的文件替换 site/config.js，再刷新阅读页。";
  };
  drawTopics(topics[0]?.folder);
  drawFeatured();
  el("config-form").inert = false;
  el("config-form").removeAttribute("aria-busy");
  document.querySelector(".export-btn").disabled = false;
  status.textContent = "";
})();
