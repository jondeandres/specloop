---
name: project-status
description: Report Specloop project status from tasks/ and tasks/progress.yaml — task counts, current and next task, blockers, open questions, pending spec changes, PRs. Use when the user asks for status, progress, "where are we" or "what's left". Read-only.
---

# Project status

Read only, change nothing. Report in this order, briefly:

1. **Summary**: the `summary` from `tasks/progress.yaml`.
2. **Tasks**: counts by status (done / todo / in_progress / blocked / obsolete), and a
   progress bar such as `███████░░░ 14/20`.
3. **Now**: `current_task`, the last loop signal and reason, and the next runnable task.
4. **Needs you**: blocked tasks, open questions (id + one line), a pending checkpoint,
   and unsynced changes in `docs/spec-changes.yaml`. For each, name the skill that
   resolves it (`/specloop:unblock`, `/specloop:design-review`, `/specloop:tasks-sync`).
5. **Recent**: the last 5 `log` entries.
6. **PRs**: `pull_requests`, if any.

If the files don't exist yet, explain the first step: `/specloop:init` when there is no
`docs/` folder, otherwise `/specloop:spec-edit`.
