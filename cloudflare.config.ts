import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'digitalcreationism',
    compatibilityDate: '2026-12-17',
    domains: ['digitalcreationism.com'],
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
  },
});
