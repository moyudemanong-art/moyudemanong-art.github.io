import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { remarkWikiLinks, remarkCallouts } from './src/lib/wikilinks.mjs';

const notesDir = fileURLToPath(new URL('./vault/notes', import.meta.url));

// 以后接自定义域名：把 site 改成 https://你的域名，并在 public/ 下放一个 CNAME 文件
export default defineConfig({
  site: 'https://moyudemanong-art.github.io',
  markdown: {
    remarkPlugins: [[remarkWikiLinks, { notesDir }], remarkCallouts],
    shikiConfig: { theme: 'github-dark-default', wrap: false },
  },
  devToolbar: { enabled: false },
});
