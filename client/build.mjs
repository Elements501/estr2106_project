/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Bundles client/src (React + TypeScript) into ../public/app with esbuild.
 * Code splitting is on: every view is a separate chunk that is lazy-loaded on first visit.
 *   cd client && npm install && npm run build
 */
import * as esbuild from 'esbuild';
import { rmSync } from 'fs';

const OUT = '../public/app';
const banner = `/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK (built bundle, source in client/src)
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 */`;

const options = {
  entryPoints: { main: 'src/main.tsx' },
  outdir: OUT,
  bundle: true,
  splitting: true,
  format: 'esm',
  chunkNames: 'chunks/[name]-[hash]',
  target: ['chrome110'],
  minify: true,
  sourcemap: false,
  jsx: 'automatic',
  legalComments: 'none',
  banner: { js: banner },
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
  nodePaths: process.env.NODE_PATH ? process.env.NODE_PATH.split(':') : [],
};

if (process.argv.includes('--watch')) {
  const ctx = await esbuild.context({ ...options, minify: false });
  await ctx.watch();
} else {
  rmSync(OUT, { recursive: true, force: true });
  await esbuild.build(options);
}
