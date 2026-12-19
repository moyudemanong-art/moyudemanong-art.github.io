// Obsidian 双链 / Callout 支持（构建期 remark 插件 + 页面共用的解析工具）
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const IMG_EXT = /\.(png|jpe?g|gif|svg|webp|avif|bmp)$/i;
const WIKI_RE = /(!?)\[\[([^\]\n]+?)\]\]/g;

/** 生成 URL 友好的 id：保留中文，空格转 -，去掉 URL 保留字符 */
export function slugify(input) {
  return String(input)
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[?#%&=+\\\/"'<>:|*`^{}[\]()（）【】《》,，.。!！;；、~$@]+/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** 与 Astro（github-slugger）标题锚点规则保持一致的近似实现 */
export function headingSlug(input) {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

export function noteIdFromPath(filePath, data) {
  if (data && typeof data.slug === 'string' && data.slug.trim()) return slugify(data.slug);
  return slugify(path.basename(filePath).replace(/\.md$/i, ''));
}

export function asArray(v) {
  if (v == null) return [];
  if (Array.isArray(v)) return v.filter((x) => x != null).map(String);
  return String(v)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseTarget(raw) {
  const [targetPart, ...aliasParts] = raw.split('|');
  const alias = aliasParts.join('|').trim();
  const [page, ...h] = targetPart.split('#');
  return { page: page.trim(), heading: h.join('#').replace(/^\^/, '').trim(), alias };
}

/** records: { id, title, aliases, publish, basename } */
export function buildIndex(records) {
  const map = new Map();
  const add = (k, r) => {
    if (!k) return;
    const key = String(k).trim().toLowerCase();
    if (!map.has(key)) map.set(key, r);
  };
  for (const r of records) {
    add(r.basename, r);
    add(r.title, r);
    add(r.id, r);
    for (const a of r.aliases || []) add(a, r);
  }
  return map;
}

export function resolve(index, page) {
  const key = String(page).trim().toLowerCase().replace(/\.md$/, '');
  return index.get(key) || index.get(key.split('/').pop()) || null;
}

export function stripCode(md) {
  return md.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '').replace(/`[^`\n]*`/g, '');
}

/** 提取正文中的双链目标（忽略代码块与图片嵌入） */
export function extractLinks(md) {
  const out = [];
  for (const m of stripCode(md).matchAll(WIKI_RE)) {
    const t = parseTarget(m[2]);
    if (m[1] && IMG_EXT.test(t.page)) continue;
    if (t.page) out.push(t.page);
  }
  return out;
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  try {
    return yaml.load(m[1]) || {};
  } catch {
    return {};
  }
}

export function toRecord(filePath, data) {
  const basename = path.basename(filePath).replace(/\.md$/i, '');
  return {
    id: noteIdFromPath(filePath, data),
    title: (data && data.title) || basename,
    aliases: asArray(data && data.aliases),
    publish: !!data && data.publish === true,
    basename,
  };
}

function walkDir(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walkDir(p));
    else if (/\.md$/i.test(e.name)) out.push(p);
  }
  return out;
}

let fsCache = { at: 0, dir: '', index: null };
export function loadFsIndex(dir) {
  const now = Date.now();
  if (fsCache.index && fsCache.dir === dir && now - fsCache.at < 2000) return fsCache.index;
  const records = [];
  if (dir && fs.existsSync(dir)) {
    for (const f of walkDir(dir)) records.push(toRecord(f, parseFrontmatter(fs.readFileSync(f, 'utf8'))));
  }
  fsCache = { at: now, dir, index: buildIndex(records) };
  return fsCache.index;
}

/* ---------------- remark: [[双链]] ---------------- */

function linkNode(url, label) {
  return {
    type: 'link',
    url,
    title: null,
    data: { hProperties: { className: ['wikilink'] } },
    children: [{ type: 'text', value: label }],
  };
}

function makeNode(embed, raw, index, base) {
  const t = parseTarget(raw);
  if (embed && IMG_EXT.test(t.page)) {
    const width = /^\d+$/.test(t.alias) ? t.alias : null;
    return {
      type: 'image',
      url: `${base}attachments/${encodeURI(t.page.split('/').pop())}`,
      alt: width ? t.page : t.alias || t.page,
      data: width ? { hProperties: { width } } : undefined,
    };
  }
  const label = t.alias || (t.page ? t.page + (t.heading ? ` › ${t.heading}` : '') : t.heading);
  if (!t.page && t.heading) return linkNode(`#${headingSlug(t.heading)}`, label);
  const rec = resolve(index, t.page);
  if (rec && rec.publish) {
    return linkNode(`${base}notes/${rec.id}/${t.heading ? '#' + headingSlug(t.heading) : ''}`, label);
  }
  return {
    type: 'wikiMissing',
    data: { hName: 'span', hProperties: { className: ['wikilink', 'is-missing'], title: '这篇笔记还没有公开' } },
    children: [{ type: 'text', value: label }],
  };
}

function splitText(value, index, base) {
  const re = new RegExp(WIKI_RE.source, 'g');
  const out = [];
  let last = 0;
  let m;
  while ((m = re.exec(value))) {
    if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
    out.push(makeNode(m[1] === '!', m[2], index, base));
    last = re.lastIndex;
  }
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function transformWiki(node, index, base) {
  if (!node.children || node.type === 'link' || node.type === 'linkReference') return;
  let changed = false;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text' && child.value.includes('[[')) {
      next.push(...splitText(child.value, index, base));
      changed = true;
    } else {
      transformWiki(child, index, base);
      next.push(child);
    }
  }
  if (changed) node.children = next;
}

export function remarkWikiLinks(options = {}) {
  const { notesDir, base = '/' } = options;
  return (tree) => transformWiki(tree, loadFsIndex(notesDir), base);
}

/* ---------------- remark: > [!tip] Callout ---------------- */

const CALLOUT_TITLES = {
  note: '笔记', tip: '提示', hint: '提示', info: '信息', todo: '待办', abstract: '摘要', summary: '摘要',
  important: '重点', success: '完成', check: '完成', question: '问题', faq: '问题', warning: '注意',
  caution: '注意', attention: '注意', failure: '失败', danger: '危险', error: '错误', bug: 'Bug',
  example: '示例', quote: '引用',
};

function convertCallout(bq) {
  const p = bq.children[0];
  if (!p || p.type !== 'paragraph') return;
  const first = p.children[0];
  if (!first || first.type !== 'text') return;
  const m = first.value.match(/^\[!([\w-]+)\][+-]?[ \t]*([^\n]*)\n?/);
  if (!m) return;
  const kind = m[1].toLowerCase();
  const title = m[2].trim() || CALLOUT_TITLES[kind] || kind.toUpperCase();
  first.value = first.value.slice(m[0].length);
  if (!first.value) p.children.shift();
  if (p.children[0] && p.children[0].type === 'break') p.children.shift();
  if (p.children.length === 0) bq.children.shift();
  bq.children.unshift({
    type: 'paragraph',
    data: { hProperties: { className: ['callout-title'] } },
    children: [{ type: 'text', value: title }],
  });
  bq.data = { ...(bq.data || {}), hProperties: { className: ['callout', `callout-${kind}`] } };
}

function visitCallouts(node) {
  if (!node.children) return;
  for (const child of node.children) {
    if (child.type === 'blockquote') convertCallout(child);
    visitCallouts(child);
  }
}

export function remarkCallouts() {
  return (tree) => visitCallouts(tree);
}
