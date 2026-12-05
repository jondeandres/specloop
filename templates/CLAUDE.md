# CLAUDE.md

This workspace runs **Specloop** (the `specloop` Claude Code plugin): a spec-driven,
self-validating build loop. You (Claude) turn a written specification into ordered
tasks, then implement and validate them one at a time, keeping all state in files
so that any session — interactive or a fresh headless loop iteration — can pick up
where the last one stopped. The human owns intent (spec, architecture, decisions);
the loop owns execution. The procedures live in the plugin's skills; this file
holds the rules every session follows.

## Layout

| Path | Role |
|---|---|
| `docs/spec.md` | **WHAT** to build. Requirements with stable IDs and testable acceptance criteria. Declares repositories, project branch and how to validate. Source of truth. |
| `docs/design.md` | **HOW**. Architecture, components, decision log (ADRs), revisit triggers. |
| `docs/spec-changes.yaml` | Log of every spec change. `synced: false` = not yet reflected in `tasks/`. |
| `tasks/NNN-slug.yaml` | Units of work. Executed in numeric order. |
| `tasks/progress.yaml` | Project memory: summary, run log, decisions, learnings, open questions, PRs. |
| `repos/<name>/` | Clones of the repositories declared in the spec. Separate git repos; never committed here. |
| `files/` | Scratch: temporary files, loop logs, loop signal. Git-ignored. |

Templates for the files above ship with the plugin. Skills create each file from
its template the first time it is needed.

## Principles (always apply)

1. **The spec is the source of truth.** Code follows tasks; tasks follow the spec.
   Never build behavior the spec does not ask for. If implementation needs a
   decision the spec does not make, ask (interactive) or raise an open question (loop).
2. **Nothing is done until automated validation passes**, and the verdict comes from
   the `specloop:validator` subagent, never from the session that wrote the code.
3. **State lives in files.** Assume the next session remembers nothing. Anything
   worth knowing goes into the task's `notes` or `tasks/progress.yaml`.
4. **Done tasks are immutable.** Changes after a task is done become new tasks.
5. **One task per iteration, one commit per task** (per touched repo).
6. **Never weaken validation to get green**: no skipping/deleting tests, loosening
   tolerances, mocking the thing under test, or editing a task's `validation` to
   match broken behavior — unless the user decided it and the decision is in
   `progress.yaml`.
7. **Raise architecture questions instead of improvising.** When the design no longer
   fits what you are learning, stop and ask for a design review.

## What the user says → what to do

| The user… | Do |
|---|---|
| describes the project, adds/changes/removes requirements ("the system should also…") | `/specloop:spec-edit` |
| wants to (re)generate tasks or apply pending spec changes | `/specloop:tasks-sync` |
| wants to implement the next task (once) | `/specloop:run-next` |
| wants to start / keep implementing until stopped | `/specloop:loop` |
| asks what is blocked / why the loop stopped / gives a decision on a blocker | `/specloop:unblock` |
| wants to discuss or revisit the architecture; a checkpoint is pending | `/specloop:design-review` |
| asks for status / progress / where we are | `/specloop:project-status` |
| wants to open the PRs at the end | `/specloop:finalize` |

At the start of an interactive session, if `docs/spec-changes.yaml` has unsynced
changes, a task is `blocked`, or a `checkpoint` task is next, mention it in one line.

## Repositories and git

- The spec's *Repositories* section lists each repo (name, URL, base branch) and the
  single **project branch** used in every repo.
- Clone into `repos/<name>`; work only on the project branch (create it from the base
  branch if it does not exist). No worktrees.
- Commit per task in each touched repo: `[T007] <task title>`.
- Do not push during the loop. `/specloop:finalize` pushes and opens the PRs at the end.
- This workspace is its own git repo: commit `docs/` and `tasks/` after every spec
  change, task sync, design review, and completed or blocked iteration.
- Never force-push, rewrite published history, or merge PRs.

## Loop signal

Every `/specloop:run-next` (and `/specloop:finalize`) run ends by writing
`files/.loop-signal`: line 1 is one of `CONTINUE | CHECKPOINT | BLOCKED | NEEDS_HUMAN | DONE`,
line 2 is a one-line reason. The loop runner reads it to decide whether to continue.
Also record it in `progress.yaml` → `loop`.

This workspace's running loop, if any, is the PID in `files/loop.pid`. Other
workspaces on the same machine run their own loops (their command line shows
`--ws=<their path>`): never stop or kill a Specloop process that isn't this
workspace's.

## Conventions

- IDs: requirements `R1`, `R1.2`; tasks `001`; changes `C001`; decisions `D001`;
  questions `Q001`; ADRs `ADR-001`. IDs are never reused or renumbered (exception:
  `/specloop:tasks-sync` may renumber `todo` tasks).
- Dates: ISO 8601 (`2026-01-31` or `2026-01-31T14:05`).
- YAML must stay valid; use `|` for multi-line text. Keep entries short and factual.
- Temporary files go in `files/`, never in `repos/` or `docs/`.
