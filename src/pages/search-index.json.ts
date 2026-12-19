import type { APIRoute } from 'astro';
import { getStore } from '../lib/notes';

export const GET: APIRoute = async () => {
  const store = await getStore();
  const payload = store.notes.map((n) => ({
    id: n.id,
    title: n.title,
    description: n.description,
    group: n.group,
    tags: n.tags,
    text: (n.entry.body ?? '').slice(0, 600),
  }));
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
