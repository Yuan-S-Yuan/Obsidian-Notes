import { copyFile, cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const project = path.dirname(fileURLToPath(import.meta.url));
const katex = path.join(project, 'node_modules', 'katex');
const vendor = path.join(project, 'site', 'vendor', 'katex');

await mkdir(vendor, { recursive: true });
await Promise.all([
  cp(path.join(katex, 'dist', 'fonts'), path.join(vendor, 'fonts'), { recursive: true }),
  copyFile(path.join(katex, 'dist', 'katex.min.css'), path.join(vendor, 'katex.min.css')),
  copyFile(path.join(katex, 'LICENSE'), path.join(vendor, 'LICENSE')),
]);
await import('./build.mjs');
