// oneliner-python-oneliner — entry for make.fun's "Best One Line of Python" bounty.
// A single line of Python that draws a Sierpinski triangle with nothing but
// bitwise logic: a cell is a star exactly when (x & y) == 0, so the classic
// fractal falls out of 32x32 nested comprehensions and one join.
// This program holds that line, validates it against the bounty gate
// (UTF-8 text, 1-500 chars, not only whitespace, a single line), and writes
// it to <output dir>/entry.txt (default /output, override with
// MAKEFUN_OUTPUT_DIR for local testing).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself: one line of Python, written by hand for this bounty.
// A star lands where the bitwise AND of the coordinates is zero — the
// Sierpinski triangle hides inside plain integer arithmetic.
const GRID_SIZE = 32;

// Build the line from its named parts so each piece is visible: the
// print wrapper, the row join and the cell rule. The assembled line is
// exactly the entry — no part is added or dropped by the builder.
function buildPythonLine(): string {
  const cellRule = "'*' if (x&y)==0 else ' '";
  const row = `''.join(${cellRule} for x in range(${GRID_SIZE}))`;
  const grid = `'\\n'.join(${row} for y in range(${GRID_SIZE}))`;
  return `print(${grid})`;
}

const PYTHON_ONE_LINER: string = buildPythonLine();

// Bounty gate limits from the kit's RULES.txt (gate: 1-500 chars, UTF-8,
// not only whitespace) — this build also keeps the line under 280 chars,
// the tighter bound the bounty brief asks for.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 500;
const BRIEF_MAX_CHARS = 280;

/** Resolve the output directory: env override for local runs, else /output. */
function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

/** Fail loudly when the line breaks any rule of the bounty gate. */
function validateLine(line: string): void {
  if (line.length < GATE_MIN_CHARS || line.length > GATE_MAX_CHARS) {
    throw new Error(
      `entry must be ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} chars, got ${line.length}`,
    );
  }
  if (line.length > BRIEF_MAX_CHARS) {
    throw new Error(
      `entry must fit the brief's ${BRIEF_MAX_CHARS}-char bound, got ${line.length}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line !== line.trim()) {
    // The scorer counts every character, so stray edge whitespace
    // would ship as part of the entry; reject it here instead.
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

/** Write the validated line to <dir>/entry.txt and report what was done. */
function writeEntry(dir: string, line: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, line, "utf8");
  return target;
}

function main(): void {
  const line = PYTHON_ONE_LINER;
  validateLine(line);
  const target = writeEntry(outputDir(), line);
  console.log(`wrote ${line.length}-char one-liner to ${target}`);
}

main();
