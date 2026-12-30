#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { runReplay, assertReplay } from './replay.js';

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node packages/wasm/replay-cli.mjs <fixture.json> [...]');
  process.exit(2);
}

let failed = 0;
for (const file of args) {
  const raw = JSON.parse(await fs.readFile(path.resolve(file), 'utf8'));
  const result = await runReplay(raw);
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
