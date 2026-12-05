# Specloop

**A spec-driven, self-validating build loop for Claude Code.**

Specloop turns a written specification into ordered, testable tasks, implements
them one per fresh Claude session, has an independent agent verify each task, and
opens the pull requests. When it needs a human decision, it stops and asks.

**Documentation:** [jondeandres.github.io/specloop](https://jondeandres.github.io/specloop/) ·
[Skills & agents reference](https://jondeandres.github.io/specloop/reference.html)

![Specloop overview](assets/overview.png)

## Highlights

- **Spec as source of truth.** Requirements have stable IDs, and every change is logged until the tasks reflect it.
- **Independent verification.** A separate validator subagent decides whether a task passes and audits the tests for integrity.
- **Stateless iterations.** All project state lives in files, so every iteration starts a clean session and none of it is lost.
- **Human gates.** The loop stops at blockers, architecture checkpoints and before publishing, and points you to the skill that resolves each stop.
- **Works with any stack.** The spec declares the repositories, the project branch and the validation commands.

## Requirements

- [Claude Code](https://code.claude.com) with plugin support
- Read access to `jondeandres/specloop`, and git credentials that work without a prompt (`gh auth setup-git` or an SSH key)
- `gh` CLI, used by `/specloop:finalize` to open pull requests

## Installation

```bash
claude plugin marketplace add jondeandres/specloop
claude plugin install specloop@jondeandres
```

To update, run `/specloop:update` in Claude Code, then `/reload-plugins`. Every push to `main` is a release.

## Quick start

```text
$ mkdir my-project && cd my-project && claude
> /specloop:init              # scaffold the workspace
> /specloop:spec-edit         # define requirements (or describe the project)
> /specloop:design-review     # agree on the architecture
> /specloop:tasks-sync        # generate tasks
> /specloop:loop              # build until done or a human is needed
```

When the loop stops, `/specloop:project-status` explains why and names the next step.

## Components

| Component | Purpose |
|---|---|
| `/specloop:init` | Scaffold a workspace |
| `/specloop:spec-edit` · `/specloop:design-review` | Define requirements and architecture |
| `/specloop:tasks-sync` | Generate or update tasks from the spec |
| `/specloop:run-next` · `/specloop:loop` | Run one iteration, or loop until done |
| `/specloop:unblock` · `/specloop:project-status` | Resolve stops, report progress |
| `/specloop:finalize` | Full validation, push, open PRs |
| `/specloop:update` | Update the plugin |
| `specloop:validator` | Independent PASS/FAIL verifier (subagent) |

Each component is described in the [reference](https://jondeandres.github.io/specloop/reference.html). The skill definitions in [`skills/`](skills/) are authoritative.

## Repository layout

```
.claude-plugin/   plugin and marketplace manifests
skills/           skill definitions
agents/           validator subagent
bin/              specloop-init, specloop-loop
templates/        workspace templates (spec, design, tasks, CLAUDE.md, settings)
docs/             documentation site (GitHub Pages)
```

## Contributing

1. Edit skills, agents or templates; keep skill instructions short and imperative.
2. Run `claude plugin validate .`
3. Test locally with `claude --plugin-dir .` in a scratch workspace.
4. Push to `main`. Users receive the change on their next update.
