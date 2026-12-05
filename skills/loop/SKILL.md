---
name: loop
description: Start the Specloop build loop, which runs /specloop:run-next in a fresh headless session per iteration until it is stopped or a human is needed. Use when the user says "start implementing", "run the loop", "keep going until done".
argument-hint: "[KEY=VALUE options, e.g. MAX_ITERATIONS=10 MODEL=opus]"
---

# Start the loop

1. Check that this is a Specloop workspace (`docs/spec.md` and `tasks/` exist) and
   that there are tasks. If not, point to `/specloop:init`, `/specloop:spec-edit`
   or `/specloop:tasks-sync`.
2. If `docs/spec-changes.yaml` has `synced: false` entries, a task is `blocked`, or the
   next task is a `checkpoint`, say so in one line and ask whether to start anyway.
3. Run `specloop-loop` from the workspace root **in the background** (Bash,
   `run_in_background`), prefixed by any options the user gave: $ARGUMENTS.
   Options: `MAX_ITERATIONS` (50), `MAX_HOURS` (8), `MAX_BUDGET_USD` (per
   iteration), `PERMISSION_MODE` (auto), `MODEL`.
4. Tell the user it is running, that iteration logs go to `files/logs/`, and that
   `touch files/STOP` stops it after the current iteration.

When it exits, read `files/.loop-signal` and point to the next step:

| Exit | Meaning | Next |
|---|---|---|
| 0 | done (PRs opened) or stopped | — |
| 2 | not a workspace | `/specloop:init` |
| 10 | blocked / needs a human | `/specloop:unblock` |
| 11 | architecture checkpoint | `/specloop:design-review` |
| 12, 13 | no signal / claude error | read the newest log in `files/logs/` |
| 14 | iteration or time limit | restart when ready |
