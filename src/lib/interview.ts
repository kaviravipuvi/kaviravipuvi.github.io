// Interview questions in five levels. Each subject is one file: src/data/interview/<id>.json.
export const levels = [
  { n: 1, title: 'Definitions', tests: 'Say what it is, and give the formula.', who: 'Student, internship' },
  { n: 2, title: 'Reasons', tests: 'Explain why it works, what it assumes and how it differs from similar ideas.', who: 'First job' },
  { n: 3, title: 'Solve', tests: 'Calculate by hand or write short code.', who: 'One to three years' },
  { n: 4, title: 'Diagnose', tests: 'Find out what went wrong in a real situation.', who: 'Senior' },
  { n: 5, title: 'Design', tests: 'Plan a complete solution and defend the trade-offs.', who: 'Lead' },
];

// file name, title, subject whose colour is used
const order: [string, string, string][] = [
  ['python', 'Python for data science', 'python'],
  ['sql', 'SQL', 'sql'],
  ['algorithms', 'Algorithms and data structures', 'algorithms'],
  ['maths', 'Maths foundations', 'maths'],
  ['numerical-methods', 'Numerical methods', 'maths'],
  ['probability', 'Probability', 'stats'],
  ['statistics', 'Statistics', 'stats'],
  ['signals', 'Signals and systems', 'signals-and-systems'],
  ['ml-core', 'Core ideas of machine learning', 'machine-learning'],
  ['supervised', 'Supervised learning', 'machine-learning'],
  ['unsupervised', 'Unsupervised learning', 'machine-learning'],
  ['reinforcement', 'Reinforcement learning', 'machine-learning'],
  ['deep-learning', 'Deep learning', 'deep-learning'],
  ['physics-ml', 'Machine learning for physics', 'physics-ml'],
  ['graphs', 'Machine learning with graphs', 'graph-learning'],
  ['llms', 'Large language models', 'llms'],
  ['mlops', 'MLOps', 'production'],
  ['system-design', 'System design', 'system-design'],
  ['control', 'Control engineering', 'control'],
  ['energy', 'Energy markets', 'energy'],
  ['finance', 'Banking and finance', 'finance'],
];

export interface Question { id: string; level: number; q: string; hints: string[]; a: string; strong: string[]; lesson: string }
const files = import.meta.glob<any[]>('../data/interview/*.json', { eager: true, import: 'default' });

export const interviews = order.flatMap(([id, title, subject]) => {
  const list = files[`../data/interview/${id}.json`];
  if (!list) return [];
  const count: Record<number, number> = {};
  const questions: Question[] = list.map((x) => ({ hints: [], strong: [], ...x, id: `${id}-${x.level}-${(count[x.level] = (count[x.level] ?? 0) + 1)}` }));
  return [{ id, title, subject, questions }];
});
