---
name: run-next
description: Run one Specloop iteration — pick the next task in tasks/, implement it in repos/, validate it with the specloop:validator subagent, and record the result. Used by the loop runner for each iteration; use it directly when the user asks to implement or continue with the next task once.
---

# One iteration: implement → validate → record

Do exactly one task, then **always** finish by writing the loop signal (step 8),
even when something goes wrong.

**Workspace root:** the folder this session started in. Run `pwd` first and keep that
absolute path. Your shell's working directory persists between Bash calls, so after
working in `repos/<name>` a relative path like `files/` or `tasks/` points into the
repo. Address workspace files by their absolute path in Bash.

## 1. Pick

Run `specloop-next` from the workspace root. It applies the selection rules and
prints one line:

- `TASK <id>` → implement (or resume) this task.
- `CHECKPOINT <id>` → set `current_task`, add a `checkpoint` log entry
  (`specloop-log <id> checkpoint "..."`), `specloop-signal CHECKPOINT
  "checkpoint <id>: run /specloop:design-review"`, and stop. Do not mark it done;
  `/specloop:design-review` does that.
- `SIGNAL DONE ...` → run `/specloop:finalize` and stop (it writes the signal).
- `SIGNAL <WORD> <reason>` (BLOCKED / NEEDS_HUMAN) → `specloop-signal <WORD>
  "<reason>"` with the reason it printed, and stop.

Then read the picked task's `tasks/NNN-*.yaml` and `tasks/progress.yaml` for context.

## 2. Prepare

- `specloop-status <id> in_progress` (sets the task status and `current_task`).
- Make sure `repos/<repo>` exists and is on the project branch (from `docs/spec.md`):
  - missing → `git clone <url> repos/<name>`;
  - branch exists locally → `git checkout <branch>`; on the remote only →
    `git checkout -t origin/<branch>`; nowhere → `git checkout -b <branch> origin/<base>`.
- Note the current commit (`git rev-parse HEAD`) as the task's base for review.

## 3. Load context

The task file (especially `notes` from earlier attempts: they are written for you),
the requirements it `covers` in `docs/spec.md`, the relevant parts of
`docs/design.md`, and `decisions` and `learnings` in `progress.yaml`. If you are
resuming, look at `git status` and `git diff` in the repo: previous work may be there.

## 4. Implement, tests first

1. Write or extend the automated tests that encode the acceptance criteria,
   **end to end where possible**, and make sure they are part of the spec's
   regression suite.
2. Implement until they pass. Stay inside the task's scope; anything else becomes a
   learning or an open question, not extra code.
3. Temporary files go in `files/`.

**Stop and ask instead of guessing** when you hit something only a human can decide:
the spec is ambiguous or contradicts itself, the design doesn't fit, a credential or
piece of hardware is missing, or a decision is irreversible. Record an open question
(`kind: blocker | spec | architecture`, with context, options and your recommendation),
set the task `blocked`, and go to step 7 with outcome `blocked`.

## 5. Self-check

Run every `validation` command of the task **except the spec's regression suite**
(and any step that only re-runs it): the validator runs the full suite in step 6,
so running it here too doubles the slowest part of the iteration. If you changed
shared code and suspect wider breakage, run the affected tests directly. Fix and
re-run until they pass, or until you are going in circles: then go to step 7 as a
failed attempt with honest notes.

## 6. Independent validation

Launch the `specloop:validator` subagent and **wait for its verdict** before going on. Give
it only: the task file path, the repo path, and the base commit from step 2. Do not
pass your reasoning or opinions about the code.

- `VERDICT: PASS` → step 7, outcome `done`.
- `VERDICT: FAIL` → you may fix the issues and validate once more in this iteration.
  If it still fails, step 7, outcome `failed`.

## 7. Record

The scripts do the YAML surgery; you supply the judgment (outcome, notes,
learnings). `specloop-status` and `specloop-log` edit `progress.yaml`; anything
they don't cover (notes, `learnings`, `decisions`, `summary`, open questions) you
still write by hand.

**done**
- Commit in the repo: `git add -A && git commit -m "[T<id>] <title>"`.
- `specloop-status <id> done`.
- `specloop-log <id> done "<one-line summary>"`.
- Add to `progress.yaml` by hand any new `learnings`/`decisions` and refresh
  `summary` if needed. Add a task `learning` note if there is something worth keeping.
  Keep the last ~30 `learnings`; fold older or stale ones into `summary` or drop them.

**failed**
- Leave the work uncommitted in the repo for the next attempt.
- Task: `attempts += 1`; add an `attempt` note: what failed (with the key error
  lines), what you tried, and what to try next. The next session reads this cold.
- `attempts >= 3` → `specloop-status <id> blocked` + open question (`kind: blocker`)
  summarizing attempts and options → go to step 8 with `BLOCKED`.
  Otherwise go to step 8 with `CONTINUE`.
- `specloop-log <id> failed "<one-line summary>"`.

**blocked** (from step 4) → `specloop-status <id> blocked`,
`specloop-log <id> blocked "<summary>"`, go to step 8 with `BLOCKED`.

Then commit the workspace:
`cd <workspace root> && git add docs tasks && git commit -m "task <id>: <outcome>"`.

## 8. Signal

Run `specloop-signal <WORD> "<one-line reason>"` from the workspace root (pass
`--ws=<workspace root>` if your shell cwd is inside a repo). It writes and verifies
`files/.loop-signal` and records the signal in `progress.yaml` → `loop`.
End with a 2–3 line summary of what happened.
