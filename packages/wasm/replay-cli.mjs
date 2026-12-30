#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { runReplay, assertReplay } from './replay.js';

const args = process.argv.slice(2);
const write = args.includes('--write-expected');
const files = args.filter(a => a !== '--write-expected');
if (files.length === 0) {
  console.error('Usage: node packages/wasm/replay-cli.mjs [--write-expected] <fixture.json> [...]');
  process.exit(2);
}

let failed = 0;
for (const file of files) {
  const full = path.resolve(file);
  const raw = JSON.parse(await fs.readFile(full, 'utf8'));
  const result = await runReplay(raw);
  if (write) {
    raw.expected = { steps: result.steps, overlaps: result.overlaps, checksum: result.checksum, positions: result.positions };
    await fs.writeFile(full, JSON.stringify(raw, null, 2) + '\n');
    console.log(`wrote ${file} checksum=${result.checksum} overlaps=${result.overlaps} steps=${result.steps}`);
    continue;
  }
  try {
    if (raw.expected) assertReplay(result, raw.expected);
    console.log(`ok ${file} checksum=${result.checksum} overlaps=${result.overlaps} steps=${result.steps}`);
  } catch (err) {
    failed++;
    console.error(`FAIL ${file}: ${err.message}`);
    if (err.result) console.error(JSON.stringify(err.result));
  }
}
process.exit(failed ? 1 : 0);
