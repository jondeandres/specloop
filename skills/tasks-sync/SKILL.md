---
name: tasks-sync
description: Generate or update the tasks/ YAML files from docs/spec.md and the unsynced entries in docs/spec-changes.yaml. Use when the user asks to generate the tasks, sync or update tasks after spec changes, or apply pending spec changes.
---

# Sync tasks with the spec

## 1. Load

`docs/spec.md`, `docs/design.md`, `docs/spec-changes.yaml` (entries with
`synced: false`), every `tasks/*.yaml`, and `tasks/progress.yaml` (create it from
`${CLAUDE_PLUGIN_ROOT}/templates/progress.yaml` if missing).

If there are no unsynced changes and every requirement is covered, say so and stop.
If `docs/design.md` is missing, suggest `/specloop:design-review` first: tasks should follow
an agreed architecture.

## 2a. Generate (no tasks yet)

Plan the whole task list, then write one file per task, `tasks/NNN-slug.yaml`,
following `${CLAUDE_PLUGIN_ROOT}/templates/task.yaml`.

Ordering rules:
1. **Bootstrap first**: clone repos and create the project branch, then the
   **validation harness**: test runner, the spec's regression command, and one
   e2e smoke test that runs green. No feature task comes before it.
2. **Vertical slices**: each task adds a small, observable, end-to-end-testable
   increment. Prefer "thin feature working end to end" over "layer by layer".
3. **Checkpoints** (`type: checkpoint`, `covers: []`): put one after the first
   working e2e slice, one before each major new subsystem or milestone, and one
   before the end. Their description says what the design review should look at.
4. **Last task**: full regression and hardening across all requirements.

Sizing: one task = one iteration a fresh session can finish, about one focused
change. Split anything with more than ~5 acceptance criteria or touching several
components.

Every build task must have:
- `covers` with requirement IDs (harness tasks may use `[]`),
- acceptance criteria copied or derived from the spec, still testable,
- `validation` commands that prove them, e2e where possible, run from the workspace root,
- `origin` set to the change ID being synced,
- `depends_on` for anything it needs.

## 2b. Update (tasks exist)

For each unsynced change, use `covers` to find affected tasks:

| Requirement change | Task status | Action |
|---|---|---|
| added | — | new task(s) |
| modified | `todo` | edit in place, add a `change` note |
| modified | `in_progress` / `blocked` | edit in place, add a `change` note; reset `attempts` to 0 |
| modified | `done` | **never edit**; add a follow-up task for the delta |
| removed | `todo` / `in_progress` / `blocked` | `status: obsolete` with a note |
| removed | `done` | add a task to remove the behavior, if any code must go |

Numbering: new tasks take the next free number. If a new task must run before
existing `todo` tasks, you may renumber **only `todo` tasks** (rename the files and
update every `depends_on`). Never renumber other statuses.

Add a checkpoint task if the change has architecture impact.

## 3. Confirm, then write

- **Generation**: write the files, then show the task list (id, title, covers).
- **Update**: show the plan first as a table (create / edit / obsolete, with reasons)
  and write only after the user agrees, unless they already said to just do it.

## 4. Check coverage

- Every non-removed requirement is covered by at least one non-obsolete task.
- Every `depends_on` points to an existing task with a lower number.
- Every file parses as YAML.

Report any gap and fix it.

## 5. Close

- Mark each applied change `synced: true`, `synced_at: <today>`, `tasks: [ids]`.
- Commit the workspace: `git add docs tasks && git commit -m "tasks: sync C00N[, C00M]"`.
- Tell the user the next task and that `/specloop:loop` (or "start implementing") runs the loop.
