// The map of subjects. A group can hold other groups, as deep as you like.
// Lessons are files in src/content/topics and say which group they belong to with `in:`.
// `next` lists topics still to be learned. They show on the map as plain text.
export interface Group { id: string; title: string; summary: string; next?: string[]; groups?: Group[] }

export const tree: Group[] = [
  {
    id: 'ai',
    title: 'Artificial intelligence',
    summary: 'Machines that make decisions we would call smart.',
    next: ['Search and planning', 'Knowledge graphs'],
    groups: [
      {
        id: 'machine-learning',
        title: 'Machine learning',
        summary: 'Programs that find the rules from examples, instead of being told them.',
        next: ['Cross-validation', 'Regularisation'],
        groups: [
          {
            id: 'supervised-learning',
            title: 'Supervised learning',
            summary: 'Every example comes with the right answer.',
            next: ['Logistic regression', 'Support vector machines'],
            groups: [
              {
                id: 'ensembles',
                title: 'Ensembles',
                summary: 'Many weak models that are strong together.',
                next: ['Random forests', 'XGBoost', 'Stacking'],
              },
            ],
          },
          {
            id: 'unsupervised-learning',
            title: 'Unsupervised learning',
            summary: 'No answers given. Find the structure yourself.',
            next: ['PCA', 'Hierarchical clustering', 'Anomaly detection'],
          },
          {
            id: 'reinforcement-learning',
            title: 'Reinforcement learning',
            summary: 'Learn by acting and seeing what happens.',
            next: ['Policy gradients', 'Actor-critic and SAC'],
          },
          {
            id: 'deep-learning',
            title: 'Deep learning',
            summary: 'Layers of simple units that learn their own features.',
            next: ['Backpropagation', 'Convolutional networks'],
            groups: [
              {
                id: 'llms',
                title: 'Large language models',
                summary: 'Networks that predict the next piece of text, over and over.',
                next: ['Embeddings', 'Fine-tuning', 'Retrieval (RAG)', 'Agents'],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'control',
    title: 'Control engineering',
    summary: 'Keeping a real system where you want it, while the world pushes back.',
    next: ['State space', 'Kalman filter', 'LQR'],
  },
  {
    id: 'energy',
    title: 'Energy markets',
    summary: 'How electricity is priced, traded and balanced.',
    next: ['Day-ahead and intraday trading', 'Balancing the grid'],
  },
  {
    id: 'finance',
    title: 'Banking and finance',
    summary: 'Money, risk and time.',
    next: ['The yield curve', 'How banks create money', 'Bank runs'],
  },
];
