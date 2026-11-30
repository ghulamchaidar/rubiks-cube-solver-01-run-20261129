# rubiks-cube-solver-01-run-20261129

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/ghulamchaidar/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/ghulamchaidar/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A Rubik's Cube solver for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty ($175 USDC, 50 places paid).

## What it does

`main.ts` reads one scrambled 3x3x3 cube per instance from `/input/<id>/cube.txt`
(a 54-letter facelet string, Kociemba order, faces U,R,F,D,L,B) and writes the
shortest solution it can find to `/output/<id>/solution.txt` (moves separated by
white space, half-turn metric: `U`, `U2`, `U'` each count one move).

## Approach

Herbert Kociemba's two-phase algorithm, as cubejs 1.3.2 implements it
(`cube.mjs`, `twophase.mjs` — MIT, see `NOTICE`): phase 1 searches to the
subgroup `<U, D, R2, F2, L2, B2>` with the twist/flip/slice pruning tables,
phase 2 solves inside the subgroup with the corner/edge/slice/parity tables.

The house baseline (`two-phase 1.0.0`, in the kit) takes the **first** solution
of at most 22 moves that search finds — on the practice set that is 21–22
moves on every cube (score 564,967, verified with the kit's scorer). This
entry beats it by spending the run's budget on **finding shorter solutions
instead of stopping at the first**:

- Every cube is solved several times with the same two-phase search but a
  **node budget** (never the clock) and a **different deterministic move
  enumeration order**; the shortest solution over all attempts wins.
- The search keeps improving within each attempt (`first: false`) until its
  node budget is spent, so later attempts start from a better bound.
- The budget is fixed in nodes, so two executions write the same bytes:
  the program never reads the wall clock.

Measured on the practice set (see `transcript.md` for the full numbers,
verified with the kit's own scorer): the baseline scores 564,967; this entry
scores 662,198, with a mean solution length of 19.5 moves against par 14–16.
On two further sets drawn with the kit's own generator it scores 670,525 and
684,112, against baselines of 595,653 and 603,482 on those sets — it beats
the baseline on every cube of the practice set, not just on average.

## Files

- `main.ts` — the driver: reads `/input`, solves each cube, writes `/output`
- `cube.mjs` — the cubie model and the 18 moves (kit baseline, MIT)
- `twophase.mjs` — coordinates, move/pruning tables, two-phase search
  (kit baseline, MIT, plus a deterministic move-order option used for restarts)
- `NOTICE` — attribution for cubejs 1.3.2, which the solver derives from
- `LICENSE` — MIT

## Running it locally

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=path/to/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+ (type stripping is on by default); standard library only, nothing
to install. One run over the practice set takes about 16 s on one CPU, well
inside the 60 s wall budget for a set of 10.

## Honest limits

- This is a two-phase search, not an optimal solver: it cannot prove a
  solution optimal, and on 16–18-move scrambles (par 14–16, usually below the
  cube's optimal distance) it typically lands 3–5 moves over par.
- The search's cost is dominated by phase-1 enumeration (97–99% of nodes);
  longer node budgets improve the mean only slowly past ~5M nodes per attempt
  (19.5 moves at 30M nodes/cube vs 20.2 at 2M), so the budget is spent on
  diverse restarts instead of one long grind.
- A single depth-first search that tries phase 2 at every subgroup node was
  tried and dropped: it dives deep before reaching the subgroup and finds
  nothing within budget, while the baseline's phase-1-depth-increasing
  enumeration finds subgroup states fast.
