import type { APIRoute } from 'astro';
import { getStore } from '../lib/notes';

export const GET: APIRoute = async ({ site }) => {
  const store = await getStore();
  const base = site!.href.replace(/\/$/, '');
  const pages = ['/', '/notes/', '/labs/', '/resume/', '/now/'].map((p) => ({ loc: p, lastmod: '' }));
  const notes = store.notes.map((n) => ({
    loc: `/notes/${encodeURIComponent(n.id)}/`,
    lastmod: n.updated.toISOString().slice(0, 10),
  }));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages, ...notes]
  .map((u) => `  <url><loc>${base}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
