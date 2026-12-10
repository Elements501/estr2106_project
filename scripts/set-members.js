#!/usr/bin/env node
/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Writes the group number and member names/IDs into the header comment of EVERY code
 * file (including the pre-built bundle in public/app), as the submission rules require.
 *
 *   node scripts/set-members.js 12 "CHAN Tai Man (1155xxxxxx)" "WONG Siu Ming (1155yyyyyy)"
 */
const fs = require('fs');
const path = require('path');

const [group, ...members] = process.argv.slice(2);
if (!group || !members.length) {
  console.log('Usage: node scripts/set-members.js <group no> "<Full Name (SID)>" ["<Full Name (SID)>" ...]');
  process.exit(1);
}

const ROOT = path.join(__dirname, '..');
const SKIP = new Set(['node_modules', '.git']);
const EXT = /\.(js|mjs|cjs|ts|tsx|css|html|txt)$/;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (EXT.test(entry.name)) out.push(full);
  }
  return out;
}

let changed = 0;
for (const file of walk(ROOT)) {
  const src = fs.readFileSync(file, 'utf8');
  const next = src
    .replace(/(@group\s+)Group [^\n*]*/g, `$1Group ${group}`)
    .replace(/^(Signed:\s+)\[FULL NAME.*$/gm, `$1${members.join(', ')}`)
    .replace(/(@members\s+)[^\n]*?(\s*(\*\/|-->)?)$/gm, (m, pre, post) => `${pre}${members.join(', ')}${post}`);
  if (next !== src) {
    fs.writeFileSync(file, next);
    changed += 1;
  }
}
console.log(`Updated the header in ${changed} files.`);
