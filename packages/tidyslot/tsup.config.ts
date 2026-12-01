import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { server: 'src/entries/server.ts' },
    format: ['esm'],
    dts: true,
    clean: true,
    target: 'es2022',
    platform: 'neutral',
    external: ['zod'],
  },
  {
    entry: { react: 'src/entries/react.ts' },
    format: ['esm'],
    dts: true,
    target: 'es2022',
    platform: 'browser',
    external: ['react', 'react/jsx-runtime', 'lucide-react'],
    // Next.js and other RSC frameworks need the client boundary marked on the bundle itself.
    banner: { js: "'use client';" },
  },
  {
    entry: { cli: 'src/cli/google-auth.ts' },
    format: ['esm'],
    target: 'node20',
    platform: 'node',
    banner: { js: '#!/usr/bin/env node' },
  },
]);
