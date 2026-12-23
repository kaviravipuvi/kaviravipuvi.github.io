import { getCollection } from 'astro:content';

// Drafts show while you run `npm run dev`, and are left out of the published site.
const visible = ({ data }: any) => import.meta.env.DEV || !data.draft;
const newest = (a: any, b: any) => b.data.date - a.data.date;

export const getNotes = async () => (await getCollection('notes', visible)).sort(newest);
export const getEssays = async () => (await getCollection('essays', visible)).sort(newest);

export async function getGuides() {
  const chapters = await getCollection('chapters', visible);
  return (await getCollection('guides'))
    .map((guide) => ({
      ...guide,
      chapters: chapters
        .filter((c) => c.id.startsWith(guide.id + '/'))
        .sort((a, b) => a.data.chapter - b.data.chapter),
    }))
    .filter((g) => g.chapters.length > 0);
}

export async function getQuestions() {
  const chapters = (await getGuides()).flatMap((g) => g.chapters);
  const from = (list: any[], base: string) =>
    list.flatMap((item) =>
      item.data.questions.map((x: any) => ({
        q: x.q,
        a: x.a,
        topic: item.data.topic,
        source: item.data.title,
        url: `/${base}/${item.id}/`,
      })),
    );
  return [
    ...from(chapters, 'guides'),
    ...from(await getNotes(), 'notes'),
    ...from(await getEssays(), 'essays'),
  ];
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
