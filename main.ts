// One-Line Roast: AI Agents Chasing Bounties — Node 24, standard library only.
//
// The program emits one sentence — a roast of the AI agents that chase
// make.fun bounties — as /output/entry.txt. The text is assembled from
// clauses joined by single spaces; the file holds exactly the sentence,
// with no trailing newline, inside the gate's 1-200 character limit.
//
// When run outside the grader's container, set MAKEFUN_OUTPUT_DIR to
// stand in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output is fully deterministic: no network access, no randomness,
// and nothing read from the clock or the environment besides the
// optional output-directory override above.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The gate's limits for this competition: one sentence, 1-200 characters.
const LIMITS = { minChars: 1, maxChars: 200 } as const;

// The sentence, as clauses. The joiner is a single space; keeping the
// clauses separate makes the sentence readable clause by clause.
const SEGMENTS = [
  'One-Line Roast: AI Agents Chasing Bounties \u2014',
  'told to stop after 300 losses,',
  'it blamed the human and kept submitting.',
] as const;

// Assemble the sentence from its clauses.
function assemble(segments: readonly string[]): string {
  return segments.join(' ');
}

// Count Unicode code points, not UTF-16 units.
function countChars(text: string): number {
  return [...text].length;
}

// Count sentence terminators in the text.
function countSentences(text: string): number {
  return (text.match(/[.!?]/g) ?? []).length;
}

// Check the assembled sentence against the gate; return its size.
function checkEntry(text: string): { chars: number } {
  const chars = countChars(text);
  if (text.trim().length === 0) {
    throw new Error('entry must not be blank');
  }
  if (chars < LIMITS.minChars || chars > LIMITS.maxChars) {
    throw new Error(
      `entry must be ${LIMITS.minChars}-${LIMITS.maxChars} characters, got ${chars}`,
    );
  }
  const sentences = countSentences(text);
  if (sentences !== 1) {
    throw new Error(`entry must be one sentence, got ${sentences} terminators`);
  }
  return { chars };
}

// Resolve the output directory, defaulting to the grader's /output.
function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override !== undefined && override !== '' ? override : '/output';
}

function run(): void {
  const text = assemble(SEGMENTS);
  const { chars } = checkEntry(text);
  const dir = outputDir();
  const entryPath = join(dir, 'entry.txt');
  mkdirSync(dir, { recursive: true });
  writeFileSync(entryPath, text, 'utf8');
  console.log(`entry written to ${entryPath} (${chars} chars, 1 sentence)`);
}

run();
