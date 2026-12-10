/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Bundles client/src (React + TypeScript) into ../public/app with esbuild.
 * Code splitting is on: every view is a separate chunk that is lazy-loaded on first visit,
 * and the WebGL effects (three.js login scene, PixiJS lucky draw) load only when used.
 *   cd client && npm install && npm run build
 */
import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, rmSync } from 'fs';

// self-host the two type families (Barlow, Barlow Condensed) so the demo needs no font CDN
const FONTS = [
  ['barlow', 'barlow-latin-400-normal.woff2'],
  ['barlow', 'barlow-latin-500-normal.woff2'],
  ['barlow', 'barlow-latin-600-normal.woff2'],
  ['barlow', 'barlow-latin-700-normal.woff2'],
  ['barlow-condensed', 'barlow-condensed-latin-600-normal.woff2'],
  ['barlow-condensed', 'barlow-condensed-latin-700-normal.woff2'],
  ['barlow-condensed', 'barlow-condensed-latin-800-normal.woff2'],
];
mkdirSync('../public/fonts', { recursive: true });
for (const [pkg, file] of FONTS) copyFileSync(`node_modules/@fontsource/${pkg}/files/${file}`, `../public/fonts/${file}`);

const OUT = '../public/app';
const banner = `/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK (built bundle, source in client/src)
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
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
