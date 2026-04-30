import * as esbuild from 'esbuild';

esbuild.build({
  entryPoints: ['server.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: 'dist/server.cjs',
  format: 'cjs',
  external: [
    'express', 
    'fsevents', 
    'dotenv',
    '@prisma/client',
    'better-sqlite3',
    '@prisma/adapter-better-sqlite3',
    'cors'
  ],
}).catch(() => process.exit(1));
