---
name: finalize
description: Finish a Specloop project once every task is done or obsolete - run the full validation, push the project branch and open one pull request per repo. Called by /specloop:run-next when no tasks remain; use directly when the user asks to finalize or open the PRs.
---

# Finalize

Run `pwd` first and keep the workspace root's absolute path: after working in
`repos/<name>` your shell stays there, so write workspace files (`tasks/`,
`files/.loop-signal`) by absolute path.

## 1. Preconditions

Every task is `done` or `obsolete`, and `docs/spec-changes.yaml` has no unsynced
changes. Otherwise signal `NEEDS_HUMAN` with what is missing and stop.

## 2. Final validation

- Run the spec's environment setup and regression suite from a clean state in every repo.
- Check coverage: every non-removed requirement in `docs/spec.md` is covered by at
  least one `done` task.
- Launch the `specloop:validator` subagent in **project mode** (give it `docs/spec.md` instead
  of a task file) and wait for its verdict.

On any failure: add an open question (`kind: blocker`) with the evidence, signal
`NEEDS_HUMAN`, and stop. Do not open PRs.

## 3. Push and open PRs

For each repo in the spec:
1. `git push -u origin <project-branch>` (never force).
2. If a PR from that branch already exists (`gh pr list --head <branch>`), update its
   description; otherwise `gh pr create --base <base> --head <branch>`.
   - **Title**: the project name from the spec.
   - **Body**: goal (from the spec), the requirements delivered, the tasks in this
     repo (`[T007] title`), validation evidence (commands and results), and the
     notable decisions (`D00N` / `ADR-00N`).
3. Record the URL in `progress.yaml` → `pull_requests`.

Never merge.

## 4. Close

Log a `finalized` entry, update `summary`, commit the workspace
(`git commit -m "finalize: PRs opened"`), write the signal `DONE` "PRs opened", and
list the PR URLs.
