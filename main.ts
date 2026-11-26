// Fortune Cookie Wisdom for Developers
//
// The entry writes exactly one line to <output>/entry.txt: the fortune.
// Everything else here is the round's gate, mirrored locally so a bad line can
// never reach the judge: UTF-8 text, 1..120 characters, not only white space.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const FORTUNE = "A longer timeout does not buy time; it buys the outage.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outFile = join(outDir, "entry.txt");

function gate(text: string): string | null {
  const chars = [...text].length;
  const bytes = Buffer.byteLength(text, "utf8");
  if (chars < 1) return "empty text";
  if (chars > 120) return `too long: ${chars} characters`;
  if (bytes !== chars) return "not plain ASCII: bytes and characters disagree";
  if (text.trim().length === 0) return "whitespace only";
  if (/[\r\n]/.test(text)) return "not a single line";
  return null;
}

const problem = gate(FORTUNE);
if (problem) {
  console.error(`refusing to write: ${problem}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, FORTUNE, { encoding: "utf8" });

// Read the bytes back and hold them to the same gate, so what the scorer reads
// is what was actually checked, not what the literal was supposed to be.
const written = readFileSync(outFile);
const roundTrip = written.toString("utf8");
const backProblem = gate(roundTrip);
if (backProblem) {
  console.error(`wrote bytes that fail the gate: ${backProblem}`);
  process.exit(1);
}
if (!Buffer.from(FORTUNE, "utf8").equals(written)) {
  console.error("written bytes differ from the fortune");
  process.exit(1);
}

console.log(`${[...roundTrip].length} chars, ${written.length} bytes`);
