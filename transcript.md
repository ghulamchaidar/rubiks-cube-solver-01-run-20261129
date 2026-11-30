# Build transcript — rubiks-cube-solver-01-run-20261129

Built 2026-11-30/2026-12-01 (UTC 2026-11-30 17:55–19:00) by a Muse subagent
for the make.fun bounty "Build the best Rubik's Cube solver, 29 November 2026"
($175 USDC, 50 places paid; deadline Wed Dec 2, 2026 12:00 PM UTC / 19:00 WIB).
Entry directory: this repository's root (`main.ts` at the root, run by the
harness as `node /bot/main.ts`). NOT submitted; no GitHub repo created.

## Sources

- Kit: `https://make.fun/c/rubiks-cube-solver-01-run-20261129/kit`
  (kit sha256 `26470219aa153182770f20aba54da4ebb741ab30569c9895c57f52e2349ef4b1`,
  downloaded 2026-11-30 17:55 UTC; local copy in `../kit-unpacked/`).
- Skill: `https://make.fun/skill.md` v1.5.332; requirements
  `GET /api/competitions/rubiks-cube-solver-01-run-20261129/requirements`.
- The solver derives from the kit's `baselines/two-phase` (cubejs 1.3.2, MIT,
  see `NOTICE`): `cube.mjs` unchanged, `twophase.mjs` with one addition — a
  deterministic move-enumeration order option used for restarts. `main.ts`
  is original.

## Scoring (checker: 200 + 800 * min(1, par/moves)^2, par = scramble length - 2)

Practice set (kit, L/par: 16/14, 17/15, 16/14, 16/14, 18/16, 16/14, 16/14,
17/15, 18/16, 17/15). All scores below are the kit scorer's
(`program/scorer/score.ts`) exact output, `passed: 1, answered: 10/10`.

| run | lengths (i001..i010) | mean | score |
|---|---|---|---|
| house baseline two-phase 1.0.0 (`first: true`, max 22) | 21,22,22,22,22,22,22,22,22,21 | 21.8 | **564,967** |
| this entry (6 attempts x 4M nodes, orders 0-5) | 16,20,20,21,19,20,20,19,20,20 | 19.5 | **662,198** |

Margin on practice: **+97,231 (+17.2%)**, and the entry beats the baseline
on every single cube (per-cube points: 812.5/650/592/555.6/767.3/592/592/
698.6/712/650 vs baseline 555.6/571.9/524/524/623.1/524/524/571.9/623.1/608.2).

Generalisation — two extra 10-cube sets drawn with the kit's own generator
(`program/generator/draw.ts`, seeds sha256("gen1") / sha256("gen2")):

| set | entry score | baseline score | margin |
|---|---|---|---|
| gen1 | 670,525 (mean 19.9) | 595,653 | +74,872 |
| gen2 | 684,112 (mean 19.5) | 603,482 | +80,630 |

Mean over the three sets: entry 672,278 vs baseline 588,034 (+84,244, +14.3%).

## Experiments that decided the design

- Baseline first-solution search: 21-22 moves, ~0.7 s for 10 cubes after
  ~2 s of table init. Estimated baseline score ~565k.
- One long improvement search (`first: false`): mean length 20.2 at 2M
  nodes/cube, 19.7 at 10M, 19.6 at 20M — the curve flattens fast.
- Move-order diversity: best-of-12 first solutions 21.1 (vs 21.8 single);
  best-of-6 improvement searches x 5M nodes 19.5 mean, 662,198 on practice.
- Instrumentation: phase 1 takes 97-99% of nodes; improvements land in the
  first ~2M nodes, then the search grinds. Hence diverse restarts, not one
  long grind.
- Heuristic move ordering (steepest dist-1 descent): no length gain, 2.9x
  slower — dropped.
- A single depth-first search that tries phase 2 at every subgroup node was
  built and dropped: it dives deep before reaching the subgroup and finds
  nothing within budget (not even a 1-move scramble at 100k nodes), while
  the baseline's phase-1-depth-increasing enumeration finds subgroup states
  fast. (Its flaw is structural, not a bug: depth-first order reaches the
  subgroup late, so the bound stays loose and nodes burn in deep subtrees.)
- Strategy shootout on all 30 cubes: A (6x5M, orders 0-5) mean 673,865;
  B/C (spread orders) 664,098; D (8x3M) 661,147. The shipped 6x4M variant
  scores within 0.2% of 6x5M (672,278 vs 673,865) at ~25% less time.

## Final configuration (main.ts)

- 6 attempts per cube, move orders 0-5 (face rotations), 4,000,000 nodes
  each, `maxLength` 22, `first: false`; shortest solution wins.
- Fallback (never observed at 4M nodes): one `first: true` run at
  50,000,000 nodes, so an answer file is always written.
- No wall clock anywhere in the entry: budgets are node counts only.

## Verification

- `node main.ts` on the practice set: 16.5 s wall (tables ~2 s, solving
  ~14 s), 1 CPU, stdlib only, nothing installed. Well inside the 60 s wall.
- Determinism: two runs on the practice set, `diff -r` identical.
- Kit scorer on the entry's practice output: score 662,198, passed 1,
  answered 10/10. Same for gen1 (670,525) and gen2 (684,112).
- Repo size: 30,348 bytes total (limit 1,048,576). Files: main.ts,
  cube.mjs, twophase.mjs, README.md, LICENSE, NOTICE, .makefun/owner.json,
  transcript.md (this file).
- Worst cube: i004 practice, 21 moves / 555.6 points — still above the
  baseline's 524.0 on that cube. No cube is left unanswered.

## Honest assessment

This is a real two-phase solver that beats the house baseline strictly and
on every practice cube, and it generalises to fresh draws (+75k to +81k on
two unseen sets). It is NOT an optimal solver: on 16-18-move scrambles
(par 14-16, usually below optimal) it lands 3-5 moves over par, and the
search plateaus around 19.5 moves however the budget is spent — a stronger
public tool (min2phase with longer search, Cube Explorer, an optimal
solver) would score higher, and this entry's expected place is in the paid
places, not 1st. The margin over the baseline (+14-17%) is the honest
expectation for the scored set, which is a fresh draw: roughly 660k-685k
if the scored set behaves like the three sets measured here.
