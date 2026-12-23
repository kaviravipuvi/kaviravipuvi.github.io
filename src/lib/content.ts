import { getCollection } from 'astro:content';
import { tree, type Group } from '../data/tree';

// Drafts show while you run `npm run dev`, and are left out of the published site.
const visible = ({ data }: any) => import.meta.env.DEV || !data.draft;

export interface Node extends Group { lessons: any[]; groups: Node[]; trail: { id: string; title: string }[] }

export const getEssays = async () =>
  (await getCollection('essays', visible)).sort((a: any, b: any) => b.data.date - a.data.date);

/** The topic tree with its lessons attached. */
export async function getTree(): Promise<Node[]> {
  const lessons = await getCollection('topics', visible);
  const known = new Set<string>();
  const build = (g: Group, trail: Node['trail']): Node => {
    known.add(g.id);
    const here = [...trail, { id: g.id, title: g.title }];
    return {
      ...g,
      trail,
      lessons: lessons.filter((l) => l.data.in === g.id).sort((a, b) => a.data.order - b.data.order),
      groups: (g.groups ?? []).map((c) => build(c, here)),
    };
  };
  const out = tree.map((g) => build(g, []));
  for (const l of lessons) if (!known.has(l.data.in)) throw new Error(`${l.id}: "in: ${l.data.in}" is not a group in src/data/tree.ts`);
  return out;
}

export const allGroups = (nodes: Node[]): Node[] => nodes.flatMap((n) => [n, ...allGroups(n.groups)]);
/** Every lesson in map order, with the groups it sits inside. */
export const allLessons = (nodes: Node[]) =>
  allGroups(nodes).flatMap((g) => g.lessons.map((lesson) => ({ lesson, trail: [...g.trail, { id: g.id, title: g.title }] })));

export async function getQuestions() {
  const lessons = allLessons(await getTree()).flatMap(({ lesson, trail }) =>
    lesson.data.questions.map((x: any) => ({ ...x, topics: trail.map((t) => t.title), source: lesson.data.title, url: `/topics/${lesson.id}/` })));
  const essays = (await getEssays()).flatMap((e: any) =>
    e.data.questions.map((x: any) => ({ ...x, topics: [e.data.topic], source: e.data.title, url: `/essays/${e.id}/` })));
  return [...lessons, ...essays];
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
