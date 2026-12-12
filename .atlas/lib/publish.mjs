import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { build } from 'esbuild';
import { fingerprint } from './archive.mjs';
import { escape } from './markdown.mjs';

export async function packageMedia(root, output, attachments) {
  const sizes = new Map();
  fs.mkdirSync(path.join(output, 'media'));
  const files = [...new Map([...attachments].map(([id, url]) => [url,id])).entries()];
  // Limit the number of large compressed paper figures decoded at the same time.
  async function worker() {
    while (files.length) {
      const [url, id] = files.pop();
      const file = path.join(root, id);
      const target = path.join(output, url);
      fs.copyFileSync(file, target);
      if (!/\.(?:png|jpe?g|webp)$/i.test(url)) continue;
      try {
        const image = sharp(file);
        const { width, height, pages } = await image.metadata();
        let preview = url;
        if (pages <= 1 || !pages) {
          if (fs.statSync(file).size > 150 * 1024) {
            const out = await image.resize({width: 1680, withoutEnlargement: true})
              .webp({quality: 90, smartSubsample: true}).toBuffer();
            if (out.length < fs.statSync(file).size * 0.85) {
              preview = url + '.preview.webp';
              fs.writeFileSync(path.join(output, preview), out);
            }
          }
        }
        sizes.set(url, { width, height, preview });
      } catch (error) {
        console.warn('使用原图：' + id, error.message);
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return html => html.replace(/<img loading="lazy" decoding="async" src="(media\/[\w.-]+)"/g, (tag, url) => {
    const size = sizes.get(url);
    if (!size) return tag;
    return `<img loading="lazy" decoding="async" width="${size.width}" height="${size.height}" src="${size.preview}" data-original="${url}"`;
  });
}

export function emitData(output, data) {
  const json = JSON.stringify(data);
  const name = fingerprint(json);
  fs.writeFileSync(path.join(output,'data',name + '.js'), `globalThis.atlasChunks.set("${name}",${json});\n`);
  return name;
}

export async function emitApp(source, output, library, settings) {
  const dest = path.join(output, 'assets');
  fs.cpSync(path.join(source, 'assets'), dest, { recursive: true, filter: file => !fs.lstatSync(file).isSymbolicLink() });
  const node = path.dirname(path.dirname(fileURLToPath(import.meta.resolve('katex/package.json'))));
  const dist = path.join(node, 'katex', 'dist');
  fs.mkdirSync(path.join(dest,'fonts'));
  const css = fs.readFileSync(path.join(dist, 'katex.min.css'), 'utf8')
    .replace(/,url\([^)]*?\.(?:woff|ttf)\)\s*format\([^)]*\)/g, '');
  fs.writeFileSync(path.join(dest, 'math.css'), css);
  for (const font of fs.readdirSync(path.join(dist, 'fonts')).filter(f=>f.endsWith('.woff2'))) {
    fs.copyFileSync(path.join(dist, 'fonts', font), path.join(dest, 'fonts', font));
  }
  for (const name of ['katex','lucide','beautiful-mermaid']) {
    const dir = path.join(node, name);
    const license = fs.readdirSync(dir).find(file=>/^license(?:\.md|\.txt)?$/i.test(file));
    if (license) fs.copyFileSync(path.join(dir,license), path.join(dest,name+'-license.txt'));
  }
  const result = await build({
    absWorkingDir: source, entryPoints: ['client/main.js','client/layout.css'], bundle: true,
    write: false, outdir: dest, target: ['es2022'], format: 'iife', minify: true, legalComments: 'inline'
  });
  const links = {};
  for (const item of result.outputFiles) {
    const ext = path.extname(item.path);
    const url = 'assets/atlas-' + fingerprint(item.contents) + ext;
    fs.writeFileSync(path.join(output, url), item.contents);
    links[ext] = url;
  }
  const boot = JSON.stringify({ library, settings }).replaceAll('<','\\u003c');
  const page = fs.readFileSync(path.join(source, 'client', 'index.html'), 'utf8')
    .replaceAll('%SITE_TITLE%', () => escape(settings.title))
    .replaceAll('%SUMMARY%', () => escape(settings.subtitle))
    .replace('%STYLE%', links['.css']).replace('%SCRIPT%', links['.js'])
    .replace('%DATA%', () => boot);
  fs.writeFileSync(path.join(output, 'index.html'), page);
  fs.writeFileSync(path.join(output, 'customize.html'),
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>站点设计</title><meta http-equiv="refresh" content="0;url=./index.html#/studio"><a href="./index.html#/studio">打开站点设计</a></html>');
}
