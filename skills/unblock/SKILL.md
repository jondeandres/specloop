---
name: unblock
description: Resolve blocked tasks and open questions with the user, record the decision, update spec/tasks as needed and get the loop ready to restart. Use when the loop stopped with BLOCKED or NEEDS_HUMAN, when the user asks what is blocked or why the loop stopped, or when they give a decision about a blocker.
---

# Unblock

## 1. Gather

From `tasks/progress.yaml`: `open_questions` with `status: open`, the latest `loop`
signal and `log` entries. From `tasks/`: every `blocked` task and its `notes`. If
useful, the last loop log in `files/logs/`.

## 2. Present, one question at a time

For each question give, briefly:
- what the task was trying to do (task id, title, requirement IDs),
- what happened and what was tried (from the notes, with the key error),
- the options, with your recommendation first and its trade-off.

Ask the user to choose (use AskUserQuestion when the options are clear). Discuss
until there is a decision; it may be a different option entirely.

## 3. Record

- `progress.yaml`: add a decision `D00N` (decision, rationale, `source: user`) and any
  conclusions as `learnings`; set the question `status: resolved` with its
  `resolution`.
- Task: add a `decision` note that references `D00N`.

## 4. Apply the consequences

Depending on the decision:
- **Requirements change** → follow `/specloop:spec-edit` (logs a change), then `/specloop:tasks-sync`.
- **Architecture change** → `/specloop:design-review`.
- **Task change** (approach, scope, validation) → edit the task directly if it is not
  `done`; split it into new tasks if it was too big.
- **Drop it** → `status: obsolete` with a note.
- **Retry** → `status: todo` (or `in_progress` if uncommitted work should be kept),
  `attempts: 0`.

A task's `validation` may only be weakened when the user explicitly decides so, and
that decision must be recorded.

## 5. Close

Commit the workspace (`git commit -m "unblock: Q00N → D00N"`), delete
`files/.loop-signal`, and tell the user the loop is ready: `/specloop:loop`
or "start implementing".
