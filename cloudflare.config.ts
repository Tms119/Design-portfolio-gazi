import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from './worker/index.ts' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'gazi-al-sahab-portfolio',
    entrypoint,
    compatibilityDate: '2026-12-21',
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    env: {
      DB: bindings.d1({ name: 'gazi-portfolio-db' }),
      MEDIA: bindings.r2({ name: 'gazi-portfolio-media' }),
      ADMIN_PASSWORD: bindings.secret(),
      SESSION_SECRET: bindings.secret(),
    },
  },
});
