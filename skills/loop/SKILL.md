---
name: loop
description: Start the Specloop build loop, which runs /specloop:run-next in a fresh headless session per iteration until it is stopped or a human is needed. Use when the user says "start implementing", "run the loop", "keep going until done".
argument-hint: "[KEY=VALUE options, e.g. MAX_ITERATIONS=10 MODEL=opus]"
---

# Start the loop

1. Check that this is a Specloop workspace (`docs/spec.md` and `tasks/` exist) and
   that there are tasks. If not, point to `/specloop:init`, `/specloop:spec-edit`
   or `/specloop:tasks-sync`.
2. A loop already running for **this** workspace is the one in `files/loop.pid`
   (`kill -0 $(cat files/loop.pid)`). Never look for loops machine-wide (`pgrep`,
   `ps | grep`) and never kill a `specloop-loop` or `claude -p /specloop:run-next`
   process you did not start from this workspace: other workspaces run their own
   loops. A loop's command line shows its workspace as `--ws=<path>`.
3. If `docs/spec-changes.yaml` has `synced: false` entries, a task is `blocked`, or the
   next task is a `checkpoint`, say so in one line and ask whether to start anyway.
4. Start it detached, from the workspace root, as a normal (foreground) Bash call,
   prefixed by any options the user gave: `$ARGUMENTS specloop-loop --detach`.
   Options: `MAX_ITERATIONS` (50), `MAX_HOURS` (8), `MAX_BUDGET_USD` (per
   iteration), `PERMISSION_MODE` (auto), `MODEL`, `MAX_RETRIES` (2, network/API
   errors only). A usage limit is not an error: the loop waits for its reset time. It returns at once with the loop's
   PID and output file (`files/logs/loop-*.out`). The loop runs in its own session,
   so it survives this session's background tasks being stopped, and the IDE or
   terminal closing. Never run it with `run_in_background` without `--detach`:
   the loop would die with that task.
   Exit 3 → a loop is already running (`files/loop.pid`); say so and stop.
5. Watch it: start a waiter **in the background** (Bash, `run_in_background`) so you
   are told when it ends:
   `while kill -0 <PID> 2>/dev/null; do sleep 30; done; echo "exit $(cat files/loop.exit)"; tail -n 5 <output file>`.
   If the waiter is stopped, the loop keeps running; check it with
   `kill -0 $(cat files/loop.pid)`.
6. Tell the user it is running, that its output and iteration logs go to
   `files/logs/`, and that `touch files/STOP` stops it after the current iteration
   (`kill $(cat files/loop.pid)` stops it now; the task in progress resumes on the
   next run).

When it ends, read `files/loop.exit` and `files/.loop-signal` and point to the next step:

| Exit | Meaning | Next |
|---|---|---|
| 0 | done (PRs opened) or stopped | — |
| 2 | not a workspace | `/specloop:init` |
| 3 | a loop is already running | wait, or stop it |
| 10 | blocked / needs a human | `/specloop:unblock` |
| 11 | architecture checkpoint | `/specloop:design-review` |
| 12, 13 | no signal / claude error | read the newest log in `files/logs/` |
| 14 | iteration or time limit (also: usage limit resets after `MAX_HOURS`) | restart when ready |
| 15 | interrupted by a signal | restart: the task in progress resumes |
