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
If `docs/design.md` is missing and the work is size M or L (section 2), suggest
`/specloop:design-review` first: tasks should follow an agreed architecture. For
XS and S work, go ahead without one.

## 2. Estimate, then choose the cut

Every task has a fixed cost: a fresh session loads context, the validator re-runs
the regression suite, and a commit and log entry follow. Extra tasks pay for
themselves only when they lower risk: a smaller retry when something fails, a
review gate, an early end-to-end proof. Plan the **fewest tasks that keep each one
safely finishable and independently verifiable**. Do not split by habit.

**Estimate the work** (all of it for a first sync; only the unsynced changes
for an update) as the effort a senior engineer familiar with the stack would
need, in ideal days. Base it on:
- the requirements and acceptance criteria in scope,
- components and repos touched,
- greenfield vs. an existing repo with a working test setup,
- unknowns: new technology, external integrations, hardware, unclear performance.

Then pick the size tier. It sets the task budget and the scaffolding:

| Tier | Typical signals | Effort | Tasks | Harness | Checkpoints |
|---|---|---|---|---|---|
| **XS** | 1–3 criteria, one component, tests already run | < ½ day | 1 | extend existing tests inside the task | none |
| **S** | a few requirements, 1–2 components | ½–2 days | 1–3 | inside the first task | none |
| **M** | a feature set or a new subsystem | 3–10 days | ~1 per day of effort | own task only if greenfield | one, after the first e2e slice |
| **L** | several subsystems or repos | > 2 weeks | ~1 per 1–2 days of effort | own task | after the first e2e slice, before each major subsystem, before the end |

The count is a budget, not a target. If the plan lands well above it, merge.
State the tier and estimate when you present the plan (section 3).

**Task size:** each task is about ½–2 ideal days of human work, and up to ~8
acceptance criteria. Set its `size`: `S` (≤ ½ day), `M` (~1 day), `L` (~2 days).
Split anything larger.

**Merge** tasks that:
- touch the same component and are validated by the same tests,
- would come out smaller than ~2 hours of work on their own,
- cannot be validated without each other.

**Split** only when the parts:
- are larger than the size limit,
- touch different repos or components with independent validation,
- separate a risky unknown (spike it first, so a failure costs little),
- need a checkpoint between them.

## 2a. Generate (no tasks yet)

Plan the whole task list, then write one file per task, `tasks/NNN-slug.yaml`,
following `${CLAUDE_PLUGIN_ROOT}/templates/task.yaml`.

Ordering rules:
1. **Validation first, with no separate setup task.** `/specloop:run-next` clones
   the repos and creates the project branch, so no task does only that. The
   first task makes the spec's regression command run green. If the repo has no
   test setup, it creates the runner and one e2e smoke test. For XS/S that is
   part of the first feature task; for M/L greenfield work it is its own task.
2. **Vertical slices**: each task adds an observable, end-to-end-testable
   increment. Prefer "thin feature working end to end" over "layer by layer".
3. **Checkpoints** (`type: checkpoint`, `covers: []`): only where the tier asks
   for them. Their description says what the design review should look at.
4. **No final regression task.** `/specloop:finalize` runs the full suite and
   validates the project against the spec. Add a hardening task only for
   requirements that need one (performance, security, migration).

Every build task must have:
- `covers` with requirement IDs (a standalone harness task may use `[]`),
- `size`,
- acceptance criteria copied or derived from the spec, still testable,
- `validation` commands that prove them, e2e where possible, run from the workspace root,
- `origin` set to the change ID being synced,
- `depends_on` for anything it needs.

## 2b. Update (tasks exist)

Estimate the unsynced changes and apply the size rules (section 2). A small change
is usually one task. Group related additions and follow-ups into one task instead
of one task per requirement.

For each unsynced change, use `covers` to find affected tasks:

| Requirement change | Task status | Action |
|---|---|---|
| added | — | new task(s), or fold into a related `todo` task |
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

- **Generation**: write the files, then show the tier and estimate, and the task list
  (id, title, size, covers).
- **Update**: show the estimate and the plan first, as a table (create / edit /
  obsolete, with reasons)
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
