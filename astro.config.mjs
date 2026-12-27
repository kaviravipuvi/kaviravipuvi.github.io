import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  // Change this to your own domain once it is connected.
  site: 'https://kaviravipuvi.github.io',
  integrations: [mdx()],
  // Addresses from the first version of the site.
  redirects: {
    '/tough': '/tests/',
    '/topics/fitting-a-line': '/topics/linear-regression/',
    '/topics/ai': '/topics/',
    '/guides': '/topics/',
    '/notes': '/topics/',
    '/guides/reinforcement-learning': '/topics/reinforcement-learning/',
    '/guides/reinforcement-learning/learning-from-consequences': '/topics/q-learning/',
    '/notes/merit-order': '/topics/merit-order/',
    '/notes/leakage-in-time-series': '/topics/leakage/',
    '/notes/bond-duration': '/topics/bond-prices/',
  },
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: { theme: 'github-light' },
  },
});
