// The curriculum, in learning order. This is what the sidebar shows.
// An item is one of:
//   'linear-regression'     a lesson: the file name in src/content/topics
//   '~Naive Bayes'          a topic still to be written, shown in grey
//   { id, title, ... }      a subtopic that opens to show its own items
export interface Group { id: string; title: string; summary: string; items: (string | Group)[] }

export const tree: Group[] = [
  {
    id: 'maths', title: 'Maths foundations', summary: 'The few ideas that everything else is built on.',
    items: [
      { id: 'algebra', title: 'Algebra basics', summary: 'Functions, powers and logs.', items: ['equations', 'logarithms'] },
      { id: 'linear-algebra', title: 'Linear algebra', summary: 'Moving, stretching and turning space.', items: ['vectors', 'matrices', 'linear-systems', 'determinants', 'projections', 'eigenvectors', 'svd'] },
      { id: 'calculus', title: 'Calculus', summary: 'How things change, and how change adds up.', items: ['derivatives', 'chain-rule', 'gradients', 'integrals', 'taylor-series', 'constrained-optimisation'] },
      { id: 'odes', title: 'Differential equations', summary: 'When you know how fast something changes, but not where it ends up.', items: ['differential-equations', 'order-and-linearity', 'first-order-odes', 'second-order-odes', 'coupled-odes', 'chaos', 'laplace-transform', 'numerical-solvers', 'partial-differential-equations'] },
    ],
  },
  {
    id: 'stats', title: 'Statistics and probability', summary: 'Reasoning when you cannot be sure.',
    items: [
      { id: 'probability-basics', title: 'Probability', summary: 'How likely, and how to change your mind.', items: ['probability', 'bayes', 'distributions', '~Expected value and variance', 'markov-chains'] },
      { id: 'statistics', title: 'Statistics', summary: 'Learning about everyone from a few.', items: ['central-limit', 'confidence-intervals', 'p-values', 'correlation', '~A/B testing', '~ANOVA', '~Maximum likelihood'] },
    ],
  },
  {
    id: 'ai', title: 'Artificial intelligence', summary: 'Machines that make decisions we would call smart.',
    items: [
      {
        id: 'machine-learning', title: 'Machine learning', summary: 'Programs that find the rules from examples, instead of being told them.',
        items: [
          { id: 'core-ideas', title: 'Core ideas', summary: 'What to check for every model, whatever kind it is.', items: ['overfitting', 'precision-recall', 'leakage', '~Cross-validation', 'regularisation', '~Feature engineering'] },
          {
            id: 'supervised-learning', title: 'Supervised learning', summary: 'Every example comes with the right answer.',
            items: ['linear-regression', 'logistic-regression', 'decision-trees', '~k-nearest neighbours', '~Naive Bayes', '~Support vector machines',
              { id: 'ensembles', title: 'Ensembles', summary: 'Many weak models that are strong together.', items: ['bagging', '~Random forests', 'boosting', '~XGBoost'] }],
          },
          { id: 'unsupervised-learning', title: 'Unsupervised learning', summary: 'No answers given. Find the structure yourself.', items: ['k-means', 'pca', '~Hierarchical clustering', '~DBSCAN', '~Anomaly detection'] },
          { id: 'reinforcement-learning', title: 'Reinforcement learning', summary: 'Learn by acting and seeing what happens.', items: ['q-learning', '~Policy gradients', '~Actor-critic and SAC'] },
        ],
      },
      { id: 'deep-learning', title: 'Deep learning', summary: 'Machine learning with many layers of simple units.', items: ['neural-networks', 'backpropagation', 'convolution', '~Recurrent networks', '~Transformers'] },
      {
        id: 'graph-learning', title: 'Machine learning with graphs', summary: 'When the links between things matter as much as the things.',
        items: ['graphs', 'node-embeddings', 'graph-neural-networks', 'gnn-design', 'gnn-training', 'gnn-theory', 'graph-positions', 'graph-transformers', 'heterogeneous-graphs', 'knowledge-graphs', 'graph-recommenders', 'relational-deep-learning', 'relational-transformers', 'graph-in-context', 'kg-foundation-models', 'synthetic-graph-data', 'graph-rag', 'graph-generation'],
      },
      { id: 'llms', title: 'Large language models', summary: 'Deep networks that predict the next piece of text, over and over.', items: ['next-word', 'attention', 'rag', '~Embeddings', '~Fine-tuning', '~Agents'] },
    ],
  },
  { id: 'control', title: 'Control engineering', summary: 'Keeping a real system where you want it, while the world pushes back.', items: ['pid', 'mpc', '~Transfer functions', '~State space', '~Kalman filter', '~LQR'] },
  { id: 'energy', title: 'Energy markets', summary: 'How electricity is priced, traded and balanced.', items: ['merit-order', '~Day-ahead and intraday trading', '~Balancing the grid'] },
  { id: 'finance', title: 'Banking and finance', summary: 'Money, risk and time.', items: [
    { id: 'markets', title: 'Markets and money', summary: 'Who trades, what they trade, and where money comes from.', items: ['financial-markets', 'bond-prices', 'yield-curve', 'forwards-and-futures', 'options', 'money-creation', 'bank-runs'] },
    { id: 'pricing', title: 'Pricing with mathematics', summary: 'What a contract is worth, without knowing the future.', items: ['risk-neutral-pricing', 'brownian-motion', 'ito-calculus', 'black-scholes', 'hedging-and-greeks', 'interest-rate-models'] },
    { id: 'risk', title: 'Risk and portfolios', summary: 'How much can go wrong, and how to spread it.', items: ['volatility-models', 'value-at-risk', 'portfolio-theory', 'factor-models', 'mean-reversion', 'counterparty-risk', 'optimal-execution', 'backtesting'] },
  ] },
];
