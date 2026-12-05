---
name: design-review
description: Iterate on the architecture in docs/design.md together with the user. Use for the initial design after the spec is written, when the loop stops at a CHECKPOINT task, when an open question has kind architecture, when a spec change has architecture impact, or when the user wants to revisit the architecture.
---

# Design review

The human decides the architecture; you prepare the decision.

## 1. Gather evidence

- `docs/spec.md` and `docs/design.md` (create it from
  `${CLAUDE_PLUGIN_ROOT}/templates/design.md` if missing).
- `tasks/progress.yaml`: decisions, learnings and log since the last review;
  `open_questions` with `kind: architecture`.
- The checkpoint task's description, if this review comes from one.
- `done` tasks since the last checkpoint and their notes.
- The actual code structure in `repos/` (a quick look, or an Explore subagent for a large codebase).

## 2. Assess

- **Initial design**: propose the architecture: components, key flows, the
  validation architecture (how e2e tests will run locally), and the 2–4 decisions
  that matter most, with alternatives.
- **Later reviews**: does the design still hold? Where has the implementation
  drifted from it? Which learnings contradict it? What does the next milestone need
  that the design doesn't support? What are the risks ahead?

## 3. Discuss

Present your findings in a short list, then the proposed changes, each with its
trade-off. Ask about the decisions one at a time; recommend, don't just list. Stop
when the user is satisfied; "no change" is a valid result.

## 4. Record

- `docs/design.md`: update the sections, add an `ADR-00N` for each decision
  (supersede old ones, don't delete them), and update *Revisit triggers*.
- `progress.yaml`: add a `decisions` entry per ADR (`source: design-review`) and
  resolve the related architecture questions.
- Requirements changed → `/specloop:spec-edit`. Work changed (refactors, new components,
  reordering) → `/specloop:tasks-sync`; the change log entry, or the review itself, is the
  reason to add tasks.
- Checkpoint task → `status: done`, with a note summarizing the review.

Commit the workspace: `git commit -m "design: <summary>"`. Delete
`files/.loop-signal` and tell the user the loop can restart.
