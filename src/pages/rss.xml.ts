import type { APIRoute } from 'astro';
import { getStore } from '../lib/notes';
import { profile } from '../data/profile';

const esc = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export const GET: APIRoute = async ({ site }) => {
  const store = await getStore();
  const base = site!.href.replace(/\/$/, '');
  const items = store.notes
    .slice(0, 30)
    .map((n) => {
      const url = `${base}/notes/${encodeURIComponent(n.id)}/`;
      return `    <item>
      <title>${esc(n.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${n.updated.toUTCString()}</pubDate>
      <category>${esc(n.group)}</category>
      <description>${esc(n.description || n.title)}</description>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(profile.brand)} · 知识库</title>
    <link>${base}/</link>
    <description>${esc(profile.tagline)}</description>
    <language>zh-CN</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
