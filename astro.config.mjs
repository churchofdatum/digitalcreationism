import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://digitalcreationism.com',
  trailingSlash: 'always',
  markdown: {
    // 原稿の引用符や記号を、書かれたとおりに表示する。
    processor: satteri({ features: { smartPunctuation: false } }),
  },
});
