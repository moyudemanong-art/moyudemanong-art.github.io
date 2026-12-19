// 把 Obsidian 附件（vault/attachments）同步到 public/attachments，供网站引用
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'vault', 'attachments');
const dest = path.join(root, 'public', 'attachments');

fs.rmSync(dest, { recursive: true, force: true });
if (fs.existsSync(src)) {
  fs.cpSync(src, dest, { recursive: true, filter: (p) => !path.basename(p).startsWith('.') });
  console.log('[sync] attachments copied');
} else {
  console.log('[sync] no vault/attachments, skipped');
}
