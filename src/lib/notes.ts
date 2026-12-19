import { getCollection, type CollectionEntry } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import { buildIndex, extractLinks, resolve } from './wikilinks.mjs';

export interface Note {
  id: string;
  title: string;
  description: string;
  type: 'note' | 'lab';
  tags: string[];
  group: string;
  created: Date;
  updated: Date;
  words: number;
  outLinks: string[];
  backlinks: string[];
  entry: CollectionEntry<'notes'>;
}

export interface GraphData {
  nodes: { id: string; title: string; group: string; type: string; degree: number; color: string }[];
  links: { source: string; target: string }[];
}

export interface Store {
  notes: Note[];
  byId: Map<string, Note>;
  tags: Map<string, Note[]>;
  groups: Map<string, Note[]>;
  graph: GraphData;
  totalLinks: number;
  totalWords: number;
  findByTitle: (title: string) => Note | undefined;
}

export const GROUP_ORDER = ['索引', '数通', '服务器', '超融合', '信创', '认证', '实验'];
const GROUP_COLORS: Record<string, string> = {
  索引: '#e6e8ee',
  数通: '#8b93ff',
  服务器: '#4cd6a0',
  超融合: '#c586ff',
  信创: '#ff9466',
  认证: '#f2c94c',
  实验: '#5ec2ff',
};
const FALLBACK = ['#ff7eb6', '#7ee0ff', '#b4f07a', '#ffd479', '#a5a8ff'];

export function groupColor(group: string): string {
  if (GROUP_COLORS[group]) return GROUP_COLORS[group];
  let h = 0;
  for (const ch of group) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK[h % FALLBACK.length];
}

export function fmtDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function groupOf(filePath = ''): string {
  const rel = filePath.replace(/\\/g, '/').split('vault/notes/')[1] ?? '';
  const parts = rel.split('/');
  return parts.length > 1 ? parts[0] : '索引';
}

function countWords(s: string): number {
  const cjk = (s.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (s.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return cjk + latin;
}

function safeStat(p?: string) {
  if (!p) return null;
  try {
    return fs.statSync(path.resolve(p));
  } catch {
    return null;
  }
}

async function build(): Promise<Store> {
  const entries = (await getCollection('notes')).filter((e) => e.data.publish);

  const records = entries.map((e) => {
    const basename = path.basename(e.filePath ?? e.id).replace(/\.md$/i, '');
    return { id: e.id, title: e.data.title ?? basename, aliases: e.data.aliases, publish: true, basename };
  });
  const index = buildIndex(records);

  const notes: Note[] = entries.map((e, i) => {
    const stat = safeStat(e.filePath);
    const created = e.data.created ?? stat?.birthtime ?? new Date();
    const updated = e.data.updated ?? stat?.mtime ?? created;
    const body = e.body ?? '';
    const outLinks = [
      ...new Set(
        extractLinks(body)
          .map((p: string) => resolve(index, p)?.id as string | undefined)
          .filter((id): id is string => !!id && id !== e.id),
      ),
    ];
    return {
      id: e.id,
      title: records[i].title,
      description: e.data.description,
      type: e.data.type,
      tags: e.data.tags,
      group: groupOf(e.filePath),
      created,
      updated,
      words: countWords(body),
      outLinks,
      backlinks: [],
      entry: e,
    };
  });

  const byId = new Map(notes.map((n) => [n.id, n]));
  for (const n of notes) for (const t of n.outLinks) byId.get(t)?.backlinks.push(n.id);

  notes.sort((a, b) => b.updated.getTime() - a.updated.getTime() || a.title.localeCompare(b.title, 'zh-CN'));

  const tags = new Map<string, Note[]>();
  const groups = new Map<string, Note[]>();
  for (const n of notes) {
    for (const t of n.tags) tags.set(t, [...(tags.get(t) ?? []), n]);
    groups.set(n.group, [...(groups.get(n.group) ?? []), n]);
  }

  const seen = new Set<string>();
  const links: GraphData['links'] = [];
  for (const n of notes) {
    for (const t of n.outLinks) {
      const key = [n.id, t].sort().join('\u0000');
      if (seen.has(key)) continue;
      seen.add(key);
      links.push({ source: n.id, target: t });
    }
  }
  const degree = new Map<string, number>();
  for (const l of links) {
    degree.set(l.source, (degree.get(l.source) ?? 0) + 1);
    degree.set(l.target, (degree.get(l.target) ?? 0) + 1);
  }
  const graph: GraphData = {
    nodes: notes.map((n) => ({
      id: n.id,
      title: n.title,
      group: n.group,
      type: n.type,
      degree: degree.get(n.id) ?? 0,
      color: groupColor(n.group),
    })),
    links,
  };

  return {
    notes,
    byId,
    tags,
    groups,
    graph,
    totalLinks: notes.reduce((s, n) => s + n.outLinks.length, 0),
    totalWords: notes.reduce((s, n) => s + n.words, 0),
    findByTitle: (title: string) => {
      const r = resolve(index, title);
      return r ? byId.get(r.id) : undefined;
    },
  };
}

let cached: Promise<Store> | null = null;
export function getStore(): Promise<Store> {
  if (import.meta.env.DEV || !cached) cached = build();
  return cached;
}

export function sortedGroups(store: Store): [string, Note[]][] {
  return [...store.groups.entries()].sort((a, b) => {
    const ia = GROUP_ORDER.indexOf(a[0]);
    const ib = GROUP_ORDER.indexOf(b[0]);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}
