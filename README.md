# Specloop

**A spec-driven, self-validating build loop for Claude Code.**

You write down *what* you want. Specloop turns it into ordered, testable tasks,
implements them one at a time in your repositories, has an independent agent
verify each one, and keeps going until it's done or it needs you. Then it opens
the pull requests.

![Specloop overview](assets/overview.png)

---

## Why

Coding agents are good at short tasks and bad at long projects. In long runs, three
things usually go wrong:

1. **Intent drifts.** Requirements live in a chat history that gets summarized away.
2. **"Done" is self-reported.** The agent that wrote the code also decides whether it works.
3. **State is lost.** When the context fills up, the agent forgets what it learned,
   what it tried, and what was decided.

Specloop addresses each of them with files, not more prompting:

| Problem | Specloop's answer |
|---|---|
| Intent drifts | `docs/spec.md` is the single source of truth, with stable requirement IDs. Every change is logged in `docs/spec-changes.yaml` until it is reflected in the tasks. |
| Self-reported "done" | Every task carries executable validation, end to end where possible. A separate `validator` subagent, which never sees the implementer's reasoning, gives the verdict. |
| Lost state | Each loop iteration is a **fresh session**. Everything worth remembering lives in `tasks/*.yaml` notes and `tasks/progress.yaml`, so iteration 40 is as sharp as iteration 1. |

## Core ideas

- **Spec → design → tasks → code.** Each layer is derived from the one before it, and
  every task names the requirements it `covers`.
- **Validation first.** The first tasks of every project build the test harness.
  Each later task adds tests to a regression suite that every iteration re-runs.
- **The Ralph loop.** A dumb outer script runs a smart inner step over and over:
  one task per fresh Claude session, with state on disk.
- **Humans own intent, the loop owns execution.** The loop never guesses on spec
  ambiguity, architecture or irreversible choices. It stops and asks.
- **Append-only history.** Done tasks are never edited; changes become new tasks.
  Decisions, learnings and ADRs accumulate instead of being overwritten.

## The iteration

Each run of `/specloop:run-next` does exactly one task.

![One iteration](assets/iteration.png)

1. **Pick**: resume the `in_progress` task, or take the lowest-numbered `todo` task
   whose dependencies are done.
2. **Load context**: the task, the requirements it covers, the design, and the notes
   that earlier attempts left behind.
3. **Tests first**: encode the acceptance criteria as automated tests (e2e when
   possible), then implement.
4. **Self-check**: the task's validation commands plus the full regression suite.
5. **Validator**: an independent subagent re-runs everything, maps each acceptance
   criterion to evidence, and audits test integrity: skipped tests, weakened
   assertions, the unit under test mocked away, checks that can't fail.
6. **Record**: on PASS, commit in the repo (`[T007] title`), mark the task done, write
   learnings, and commit the workspace. On FAIL, write notes *for the next session*
   and retry. After 3 failed attempts the task is **blocked** with an open question
   for you.

The loop also stops on a **checkpoint** task, a planned pause for an architecture
review, and when nothing is left, after `/specloop:finalize` has opened the PRs.

## Changing requirements

![Spec changes](assets/spec-changes.png)

Say what you want in plain language ("the system should also export to CSV"). The
spec is updated with new or modified requirement IDs, the change is logged as
`C00N` with `synced: false`, and you're asked whether to update the tasks now. If
you say no, the change stays pending. `/specloop:project-status` shows it, and "sync
the tasks" applies it later.

Syncing follows fixed rules: new requirements get new tasks, `todo` tasks are edited
in place, `done` tasks are **never** edited (you get a follow-up task instead), and
tasks for removed requirements become `obsolete`.

## Install

The plugin is published from this private repository, so you need read access to
`jondeandres/specloop` and git credentials for GitHub that work without a prompt: run
`gh auth setup-git`, or use an SSH key loaded in `ssh-agent`. A `GITHUB_TOKEN` on its
own isn't enough for background updates.

```bash
claude plugin marketplace add jondeandres/specloop
claude plugin install specloop@jondeandres
```

Every push to `main` is a release: the plugin has no `version` field, so the
commit SHA is the version. To update, run `/specloop:update` in Claude (or
`claude plugin update specloop@jondeandres` in a shell), then `/reload-plugins`. Loop
iterations are fresh sessions and pick up the new version on their own.

Plugin updates don't touch `CLAUDE.md` and `.claude/settings.json`, which `init`
copied into each workspace. Rerun `/specloop:init` there: it compares them with the
new templates and offers to merge the differences.

## Quick start

Each project gets its own workspace folder. The process (skills, validator, loop
runner, templates) stays in the plugin; the workspace holds only project state.

```bash
mkdir my-project && cd my-project && claude

> /specloop:init              # scaffold docs/, tasks/, repos/, files/, CLAUDE.md, settings, git
> I want to build …           # or /specloop:spec-edit
> /specloop:design-review     # agree on the architecture (offered after a new spec)
> /specloop:tasks-sync        # generate the tasks
> /specloop:loop              # run until done or until it needs you ("start implementing")

# When it stops
> /specloop:project-status    # what happened
> /specloop:unblock           # BLOCKED: decide, then restart the loop
> /specloop:design-review     # CHECKPOINT: review the architecture, then restart
```

### Loop runner options

`/specloop:loop` starts `specloop-loop` (the plugin's `bin/`) in the background from
the workspace root. Pass options as arguments:

```bash
> /specloop:loop MAX_ITERATIONS=20 MAX_HOURS=4 MAX_BUDGET_USD=5 MODEL=opus
touch files/STOP      # stop gracefully after the current iteration
```

| Exit code | Meaning | Next step |
|---|---|---|
| `0` | Done (PRs opened) or stopped | — |
| `2` | Not a Specloop workspace | `/specloop:init` |
| `10` | Blocked / needs a human | `/specloop:unblock` |
| `11` | Architecture checkpoint | `/specloop:design-review` |
| `12` | Iteration ended without a signal | read the log in `files/logs/` |
| `13` | `claude` exited with an error | read the log in `files/logs/` |
| `14` | Iteration or time limit reached | restart when ready |

Each iteration runs `claude -p "/specloop:run-next"` with `--permission-mode auto` by
default. Set `PERMISSION_MODE` to change it. Iteration logs go to `files/logs/`.

The workspace's `.claude/settings.json` allowlist only applies once the folder is
trusted, which happens when you first open `claude` there interactively (as you do
for `/specloop:init`). Until then, headless iterations ignore it.

## Workspace layout

Created by `/specloop:init`:

```
my-project/
├── CLAUDE.md                 # the rules every session follows
├── .claude/settings.json     # permission allow/deny list for the loop
├── docs/
│   ├── spec.md               # WHAT: requirements, repos, validation strategy
│   ├── design.md             # HOW: architecture + decision log (ADRs)
│   └── spec-changes.yaml     # change log; synced: false = pending for tasks/
├── tasks/
│   ├── 001-bootstrap.yaml    # one file per task, executed in numeric order
│   ├── …
│   └── progress.yaml         # memory: log, decisions, learnings, open questions, PRs
├── repos/<name>/             # cloned project repos (one project branch each, git-ignored)
└── files/                    # scratch, loop logs, loop signal (git-ignored)
```

## Plugin layout

```
specloop/
├── .claude-plugin/           # plugin.json + marketplace.json (this repo is its own marketplace)
├── skills/                   # init, spec-edit, design-review, tasks-sync, run-next,
│                             # loop, unblock, project-status, finalize, update
├── agents/validator.md       # independent verifier (specloop:validator)
├── bin/
│   ├── specloop-init         # workspace scaffolding, used by /specloop:init
│   └── specloop-loop         # the Ralph-style runner, used by /specloop:loop
└── templates/                # spec, design, change log, progress, task, CLAUDE.md, settings, .gitignore
```

### A task

```yaml
id: "007"
title: Column-parallel linear layer
type: build                 # build | checkpoint
status: todo                # todo | in_progress | done | blocked | obsolete
covers: [R2, R2.1]
repo: core
depends_on: ["005"]
origin: C001
description: |
  …
acceptance_criteria:
  - Output matches the single-device layer within 1e-5 for 2 and 4 ranks.
validation:
  - name: e2e — sharded forward pass equals reference
    run: cd repos/core && pytest tests/e2e/test_column_parallel.py -q
attempts: 0
notes: []
```

## Skills and agents

| Component | Kind | Role |
|---|---|---|
| `/specloop:init` | skill | Scaffold a workspace in the current folder |
| `/specloop:spec-edit` | skill | Create or change the spec, log the change, offer to sync tasks |
| `/specloop:design-review` | skill | Initial architecture and checkpoint reviews; records ADRs |
| `/specloop:tasks-sync` | skill | Generate or update tasks from the spec and pending changes |
| `/specloop:run-next` | skill | One iteration: pick → implement → validate → record |
| `/specloop:loop` | skill | Run `run-next` in fresh sessions until done or a human is needed |
| `/specloop:unblock` | skill | Walk through blockers with you, record decisions, reset tasks |
| `/specloop:project-status` | skill | Read-only status report |
| `/specloop:finalize` | skill | Final validation, push, open one PR per repo |
| `/specloop:update` | skill | Update the plugin from the marketplace |
| `specloop:validator` | subagent | Independent PASS/FAIL with evidence and a test-integrity audit |

**Why mostly skills?** Skills hold procedure and run in the main thread, where you
can watch and steer. A subagent is used only where isolation is the point: the
validator must not inherit the implementer's reasoning. Each loop iteration is
already a fresh session, so the implementer doesn't need to be a subagent.

## Human gates

The loop never decides these alone:

- **Spec ambiguity or contradictions** → open question → `BLOCKED`
- **Repeated failure** (3 attempts) → open question with what was tried → `BLOCKED`
- **Architecture** → planned `checkpoint` tasks, plus questions raised mid-task → `/specloop:design-review`
- **Weakening validation** → only with an explicit, recorded user decision
- **Publishing** → PRs are opened only at the end, by `/specloop:finalize`. Nothing is ever
  force-pushed or merged.

## Roadmap

- Parallel execution of independent tasks with worktrees.
- Unsynced spec changes that pause the loop when they affect the next task.
- Cost and token reporting per task in `progress.yaml`.
