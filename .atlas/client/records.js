import { articles, load, save, downloadJSON, toast } from './core.js';

const format = 'yuan-notes-reading-v1';

export function exportReading(ctx) {
  const marks = Object.fromEntries(Object.entries(ctx.marks)
    .filter(([id,mark])=>articles.has(id) && (mark.saved || mark.status)));
  downloadJSON('reading.json', {format, marks, history:ctx.history});
  toast('已导出收藏、整理状态和最近阅读位置。');
}

export async function importReading(file,ctx) {
  if (!file) return false;
  try {
    if (file.size > 2 * 1024 * 1024) throw Error();
    const data = JSON.parse(await file.text());
    if (data?.format !== format || !data.marks || typeof data.marks !== 'object' ||
        Array.isArray(data.marks) || !Array.isArray(data.history)) throw Error();
    const marks = structuredClone(load('marks',ctx.marks));
    const history = new Map();
    let count = 0;
    for (const [id,mark] of Object.entries(data.marks)) {
      if (!articles.has(id) || !mark) continue;
      const status = ['pending','done'].includes(mark.status) ? mark.status : '';
      if (!status && mark.saved!==true) continue;
      const current = marks[id] || {};
      marks[id] = { saved:current.saved || mark.saved===true, status:current.status || status };
      count++;
    }
    for (const item of [...data.history,...ctx.history]) {
      if (history.size>=20) break;
      if (item && articles.has(item.id) && !history.has(item.id)) {
        history.set(item.id,{id:item.id, h:typeof item.h==='string'?item.h:''});
      }
    }
    ctx.marks=marks;
    ctx.history=[...history.values()];
    const saved = save('marks',marks) && save('history',ctx.history);
    toast(saved?'已合并阅读记录，匹配到 '+count+' 篇已标记笔记。':'记录已合并，但浏览器无法保存到本机。');
    return true;
  } catch {
    toast('请选择从「我的收藏」导出的 reading.json。');
    return false;
  }
}
