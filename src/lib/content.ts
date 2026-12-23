import { getCollection } from 'astro:content';
import { tree, type Group } from '../data/tree';

// Drafts show while you run `npm run dev`, and are left out of the published site.
const visible = ({ data }: any) => import.meta.env.DEV || !data.draft;

type Crumb = { id: string; title: string };
export type Item = { lesson: any } | { soon: string } | { group: Node };
export interface Node { id: string; title: string; summary: string; items: Item[]; lessons: any[]; groups: Node[]; trail: Crumb[] }

export const getEssays = async () =>
  (await getCollection('essays', visible)).sort((a: any, b: any) => b.data.date - a.data.date);

/** The curriculum with its lessons attached. */
export async function getTree(): Promise<Node[]> {
  const everything = await getCollection('topics');
  const unplaced = new Set(everything.map((l) => l.id));
  const build = (g: Group, trail: Crumb[]): Node => {
    const here = [...trail, { id: g.id, title: g.title }];
    const items = g.items.flatMap((i): Item[] => {
      if (typeof i !== 'string') return [{ group: build(i, here) }];
      if (i.startsWith('~')) return [{ soon: i.slice(1) }];
      const lesson = everything.find((l) => l.id === i);
      if (!lesson) throw new Error(`src/data/tree.ts lists "${i}", but src/content/topics has no file with that name`);
      unplaced.delete(i);
      return visible(lesson) ? [{ lesson }] : [];
    });
    return {
      id: g.id, title: g.title, summary: g.summary, trail, items,
      lessons: items.flatMap((i) => ('lesson' in i ? [i.lesson] : [])),
      groups: items.flatMap((i) => ('group' in i ? [i.group] : [])),
    };
  };
  const out = tree.map((g) => build(g, []));
  if (unplaced.size) throw new Error(`Add to src/data/tree.ts so these lessons can be found: ${[...unplaced].join(', ')}`);
  return out;
}

export const allGroups = (nodes: Node[]): Node[] => nodes.flatMap((n) => [n, ...allGroups(n.groups)]);
/** Every lesson in sidebar order, with the topics it sits inside. */
export const allLessons = (nodes: Node[]): { lesson: any; trail: Crumb[] }[] =>
  nodes.flatMap((n) => n.items.flatMap((i) =>
    'lesson' in i ? [{ lesson: i.lesson, trail: [...n.trail, { id: n.id, title: n.title }] }] : 'group' in i ? allLessons([i.group]) : []));

export async function getQuestions() {
  const lessons = allLessons(await getTree()).flatMap(({ lesson, trail }) =>
    lesson.data.questions.map((x: any) => ({ ...x, topics: trail.map((t) => t.title), source: lesson.data.title, url: `/topics/${lesson.id}/` })));
  const essays = (await getEssays()).flatMap((e: any) =>
    e.data.questions.map((x: any) => ({ ...x, topics: [e.data.topic], source: e.data.title, url: `/essays/${e.id}/` })));
  return [...lessons, ...essays];
}

/** Every tough question, in sidebar order. The id is what progress is saved under. */
export const getTough = async () => allLessons(await getTree()).flatMap(({ lesson, trail }) =>
  lesson.data.tough.map((t: any, i: number) => ({ ...t, id: `${lesson.id}-${i + 1}`, n: i + 1, lesson, trail })));

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
