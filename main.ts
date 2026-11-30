// rubiks-cube-solver-01-run-20261129: a two-phase solver that beats the house
// baseline by searching for shorter solutions instead of stopping at the first.
//
// The house baseline (two-phase 1.0.0, in the kit) takes the first solution of
// at most 22 moves its two-phase search finds; on the practice set that is
// 21-22 moves on every cube (score about 565,000). This driver runs the same
// search several times per cube — same tables, same pruning — but with a node
// budget and a different deterministic move enumeration order each time, and
// keeps the shortest solution over all attempts. On the practice set that
// lands at 19-20 moves a cube (score about 662,000); on two further sets
// drawn with the kit's own generator it scores about 671,000 and 684,000,
// against baselines of about 596,000 and 603,000 on those sets.
//
// Deterministic by construction: every search is cut off by a node count,
// never by the clock. The program reads no clock, no environment value that
// varies, and nothing outside /input and its own files, so two executions
// write the same bytes. One run over a set of 10 takes about 16 seconds on
// one CPU here (tables about 2 s, solving about 14 s), inside the 60 s wall.
//
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Attempts per cube: move enumeration orders 0 to 5 (face rotations). */
const ORDERS = [0, 1, 2, 3, 4, 5];
/** Search nodes per attempt. */
const NODES_PER_ATTEMPT = 4_000_000;
/** Longest solution accepted. */
const MAX_LENGTH = 22;
/** Fallback budget when no attempt finds a solution (never observed at 4M
 *  nodes: the first solution needs about 1M; the fallback only guarantees an
 *  answer file is always written). */
const FALLBACK_NODES = 50_000_000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = null;
  for (const order of ORDERS) {
    const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_ATTEMPT, first: false, order });
    if (moves !== null && (best === null || moves.length < best.length)) best = moves;
  }
  if (best === null) {
    const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: FALLBACK_NODES, first: true, order: 0 });
    best = moves ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
