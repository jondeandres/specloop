---
name: spec-edit
description: Create or modify docs/spec.md, the project specification, and log the change in docs/spec-changes.yaml. Use when the user describes the project, adds, changes or removes requirements, or says things like "modify the spec", "add a requirement", "the system should also…", "drop the X requirement".
argument-hint: "[what to add or change]"
---

# Edit the spec

The spec says **what** to build. Every edit is logged so `tasks/` can be synced later.

## 1. Load

- No `docs/` or `tasks/` folder here → this is not a Specloop workspace yet: run
  `/specloop:init` first.
- Read `docs/spec.md` and `docs/spec-changes.yaml`. If either is missing, create it
  from `${CLAUDE_PLUGIN_ROOT}/templates/`.
- Skim `tasks/progress.yaml` decisions so the edit does not contradict them.

## 2. New spec (no requirements yet)

Interview the user, a few questions at a time, until you can fill every section:
overview, repositories and project branch, requirements, validation (environment
setup, regression command, e2e approach, local hardware), constraints, out of scope.
Propose sensible defaults; don't block on details the user doesn't care about.

## 3. Turn the request into concrete edits

- **Added** requirements take the next free ID (`R7`, or `R2.3` for a sub-requirement).
- **Modified** requirements keep their ID; edit the text and acceptance criteria.
- **Removed** requirements stay in place, struck through:
  `### ~~R3 — Title~~ (removed in C00N)`.
- Every requirement needs **testable** acceptance criteria. If the request is vague,
  propose criteria and confirm them with the user rather than inventing intent.
- Keep the spec about *what*, not *how*. Architecture goes in `docs/design.md`.
- If the change conflicts with a recorded decision or a `done` task, say so and ask.

## 4. Log the change

Append to `docs/spec-changes.yaml`:

```yaml
- id: C00N              # next free ID; the very first spec is C001 "Initial specification"
  date: <today>
  summary: <one line>
  requirements: {added: [...], modified: [...], removed: [...]}
  synced: false
  synced_at: null
  tasks: []
```

Commit the workspace: `git add docs && git commit -m "spec: C00N <summary>"`.

## 5. Hand off

Summarize the change in 2–4 lines (IDs touched), then:

- **Architecture impact?** If the change adds a component, changes an interface,
  or touches a "revisit trigger" in `docs/design.md`, say so and offer `/specloop:design-review`.
  For a brand-new spec, always run `/specloop:design-review` before generating tasks.
- **Ask: "Update tasks/ now?"**
  - yes → run `/specloop:tasks-sync`.
  - no → leave the change `synced: false`. Tell the user it stays pending and can be
    applied any time ("sync the tasks").
