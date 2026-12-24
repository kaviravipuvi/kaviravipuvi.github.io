// The curriculum, in learning order. This is what the sidebar shows.
// An item is one of:
//   'linear-regression'     a lesson: the file name in src/content/topics
//   '~Naive Bayes'          a topic still to be written, shown in grey
//   { id, title, ... }      a subtopic that opens to show its own items
export interface Group { id: string; title: string; summary: string; items: (string | Group)[] }

export const tree: Group[] = [
  { id: 'python', title: 'Python for data science', summary: 'The language, and the packages for working with data.', items: ['python-basics', 'python-control-flow', 'python-collections', 'python-functions', 'python-classes', 'python-files', 'numpy-arrays', 'pandas-tables', 'plotting-data'] },
  {
    id: 'maths', title: 'Maths foundations', summary: 'The few ideas that everything else is built on.',
    items: [
      { id: 'algebra', title: 'Algebra basics', summary: 'Functions, powers and logs.', items: ['equations', 'logarithms'] },
      { id: 'linear-algebra', title: 'Linear algebra', summary: 'Moving, stretching and turning space.', items: ['vectors', 'matrices', 'linear-systems', 'determinants', 'projections', 'eigenvectors', 'svd'] },
      { id: 'calculus', title: 'Calculus', summary: 'How things change, and how change adds up.', items: ['derivatives', 'chain-rule', 'gradients', 'integrals', 'taylor-series', 'constrained-optimisation'] },
      { id: 'odes', title: 'Differential equations', summary: 'When you know how fast something changes, but not where it ends up.', items: ['differential-equations', 'order-and-linearity', 'first-order-odes', 'second-order-odes', 'coupled-odes', 'chaos', 'laplace-transform', 'partial-differential-equations'] },
      { id: 'numerical-methods', title: 'Numerical methods', summary: 'Getting good answers from a computer when there is no formula.', items: ['numerical-errors', 'root-finding', 'gaussian-elimination', 'matrix-factorisations', 'iterative-solvers', 'nonlinear-systems', 'interpolation', 'numerical-differentiation-integration', 'numerical-solvers', 'boundary-value-problems'] },
    ],
  },
  {
    id: 'stats', title: 'Statistics and probability', summary: 'Reasoning when you cannot be sure.',
    items: [
      { id: 'probability-basics', title: 'Probability', summary: 'How likely, and how to change your mind.', items: ['counting', 'probability', 'bayes', 'expected-value', 'distributions', 'normal-distribution', 'joint-distributions', 'markov-chains', 'monte-carlo'] },
      { id: 'statistics', title: 'Statistics', summary: 'Learning about everyone from a few.', items: ['describing-data', 'correlation', 'central-limit', 'confidence-intervals', 'p-values', 'choosing-a-test', 'statistical-power', 'ab-testing', 'anova', 'two-way-anova', 'causation', 'maximum-likelihood', 'bayesian-inference', 'bootstrap', 'design-of-experiments', 'time-series'] },
    ],
  },
  { id: 'signals-and-systems', title: 'Signals and systems', summary: 'How signals are described, measured and filtered.', items: ['signals', 'lti-systems', 'signal-convolution', 'fourier-series', 'fourier-transform', 'sampling', 'discrete-fourier-transform', 'z-transform', 'digital-filters', 'random-signals'] },
  {
    id: 'ai', title: 'Artificial intelligence', summary: 'Machines that make decisions we would call smart.',
    items: [
      {
        id: 'machine-learning', title: 'Machine learning', summary: 'Programs that find the rules from examples, instead of being told them.',
        items: [
          { id: 'core-ideas', title: 'Core ideas', summary: 'What to check for every model, whatever kind it is.', items: ['what-is-machine-learning', 'overfitting', 'confusion-matrix', 'precision-recall', 'roc-auc', 'regression-metrics', 'cross-validation', 'leakage', 'regularisation', 'feature-engineering', 'calibration-and-imbalance', 'hyperparameter-tuning', 'explainability'] },
          {
            id: 'supervised-learning', title: 'Supervised learning', summary: 'Every example comes with the right answer.',
            items: ['linear-regression', 'regression-inference', 'multiple-linear-regression', 'logistic-regression', 'linear-discriminant-analysis', 'k-nearest-neighbours', 'naive-bayes', 'support-vector-machines', 'gaussian-processes', 'decision-trees',
              { id: 'ensembles', title: 'Ensembles', summary: 'Many weak models that are strong together.', items: ['bagging', 'random-forests', 'boosting', 'xgboost', 'stacking'] }],
          },
          { id: 'unsupervised-learning', title: 'Unsupervised learning', summary: 'No answers given. Find the structure yourself.', items: ['k-means', 'hierarchical-clustering', 'dbscan', 'gaussian-mixtures', 'pca', 'tsne-and-umap', 'anomaly-detection'] },
          { id: 'reinforcement-learning', title: 'Reinforcement learning', summary: 'Learn by acting and seeing what happens.', items: ['bandits', 'markov-decision-processes', 'q-learning', 'deep-q-networks', 'policy-gradients', 'actor-critic'] },
        ],
      },
      { id: 'deep-learning', title: 'Deep learning', summary: 'Machine learning with many layers of simple units.', items: ['neural-networks', 'activation-functions', 'backpropagation', 'optimisers', 'normalisation', 'dropout', 'convolution', 'residual-networks', 'recurrent-networks', 'autoencoders', 'generative-adversarial-networks', 'diffusion-models'] },
      { id: 'physics-ml', title: 'Machine learning for physics', summary: 'Networks that stand in for a simulator.', items: ['physics-informed-networks', 'neural-operators', 'mesh-graph-nets', 'transolver'] },
      {
        id: 'graph-learning', title: 'Machine learning with graphs', summary: 'When the links between things matter as much as the things.',
        items: ['graphs', 'node-embeddings', 'graph-neural-networks', 'gnn-design', 'gnn-training', 'gnn-theory', 'graph-positions', 'graph-transformers', 'heterogeneous-graphs', 'knowledge-graphs', 'graph-recommenders', 'relational-deep-learning', 'relational-transformers', 'graph-in-context', 'kg-foundation-models', 'synthetic-graph-data', 'graph-rag', 'graph-generation'],
      },
      { id: 'llms', title: 'Large language models', summary: 'Deep networks that predict the next piece of text, over and over.', items: ['next-word', 'tokenisation', 'embeddings', 'attention', 'multi-head-attention', 'positional-encoding', 'transformers', 'efficient-attention', 'sparse-attention', 'linear-attention', 'mixture-of-experts', 'pretraining-and-scaling', 'fine-tuning', 'alignment', 'decoding', 'quantisation', 'rag', 'agents', 'llm-evaluation'] },
      { id: 'production', title: 'Machine learning in production', summary: 'From a notebook to something people rely on.', items: ['ml-system-design', 'drift-and-monitoring', 'distributed-training'] },
    ],
  },
  { id: 'control', title: 'Control engineering', summary: 'Keeping a real system where you want it, while the world pushes back.', items: ['pid', 'mpc', 'transfer-functions', 'state-space', 'kalman-filter', 'lqr'] },
  { id: 'energy', title: 'Energy markets', summary: 'How electricity is priced, traded and balanced.', items: ['merit-order', 'day-ahead-trading', 'balancing-the-grid'] },
  { id: 'finance', title: 'Banking and finance', summary: 'Money, risk and time.', items: [
    { id: 'markets', title: 'Markets and money', summary: 'Who trades, what they trade, and where money comes from.', items: ['financial-markets', 'bond-prices', 'yield-curve', 'forwards-and-futures', 'options', 'money-creation', 'bank-runs'] },
    { id: 'pricing', title: 'Pricing with mathematics', summary: 'What a contract is worth, without knowing the future.', items: ['risk-neutral-pricing', 'brownian-motion', 'ito-calculus', 'black-scholes', 'hedging-and-greeks', 'interest-rate-models'] },
    { id: 'risk', title: 'Risk and portfolios', summary: 'How much can go wrong, and how to spread it.', items: ['volatility-models', 'value-at-risk', 'portfolio-theory', 'factor-models', 'mean-reversion', 'counterparty-risk', 'optimal-execution', 'backtesting'] },
  ] },
];
